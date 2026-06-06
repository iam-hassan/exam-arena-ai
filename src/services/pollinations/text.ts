import { ENV } from "@/config/env";
import type {
  PollinationsMessage,
  TextGenerationOptions,
  MCQQuestion,
  Flashcard,
  StudySummary,
  VivaQuestion,
  ExamPaper,
} from "./types";

const BASE_URL = ENV.POLLINATIONS_BASE;
const DEFAULT_MODEL = ENV.POLLINATIONS_TEXT_MODEL;
const FALLBACK_MODEL = ENV.POLLINATIONS_FALLBACK_MODEL;

let requestCount = 0;
const RATE_LIMIT_WINDOW = 60000;
const MAX_REQUESTS_PER_MINUTE = 30;

function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (ENV.POLLINATIONS_API_KEY) {
    headers["Authorization"] = `Bearer ${ENV.POLLINATIONS_API_KEY}`;
  }
  return headers;
}

function checkRateLimit(): boolean {
  const now = Date.now();
  if (now - (globalThis as any).__lastRateCheck > RATE_LIMIT_WINDOW) {
    requestCount = 0;
    (globalThis as any).__lastRateCheck = now;
  }
  return requestCount < MAX_REQUESTS_PER_MINUTE;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function generateText(
  prompt: string,
  options: TextGenerationOptions = {}
): Promise<string> {
  if (!checkRateLimit()) {
    await sleep(2000);
  }

  const messages: PollinationsMessage[] = [];
  if (options.systemPrompt) {
    messages.push({ role: "system", content: options.systemPrompt });
  }
  messages.push({ role: "user", content: prompt });

  const body = {
    model: options.model || DEFAULT_MODEL,
    messages,
    temperature: options.temperature ?? 0.7,
    max_tokens: options.maxTokens ?? 16384,
  };

  requestCount++;

  try {
    const res = await fetch(`${BASE_URL}/v1/chat/completions`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      if (body.model !== FALLBACK_MODEL) {
        console.warn(`Primary model failed (${res.status}), trying fallback...`);
        return generateText(prompt, { ...options, model: FALLBACK_MODEL });
      }
      throw new Error(`Pollinations API error: ${res.status} ${res.statusText}`);
    }

    const data = await res.json();
    return data.choices?.[0]?.message?.content || "";
  } catch (error) {
    if (body.model !== FALLBACK_MODEL) {
      console.warn("Primary model failed, trying fallback...");
      return generateText(prompt, { ...options, model: FALLBACK_MODEL });
    }
    throw error;
  }
}

function extractBalancedJSON(text: string, open: string, close: string): string | null {
  let depth = 0;
  let start = -1;
  let inString = false;
  let escape = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (escape) {
      escape = false;
      continue;
    }

    if (ch === '\\' && inString) {
      escape = true;
      continue;
    }

    if (ch === '"') {
      inString = !inString;
      continue;
    }

    if (inString) continue;

    if (ch === open) {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === close) {
      depth--;
      if (depth === 0 && start !== -1) {
        return text.slice(start, i + 1);
      }
    }
  }

  return null;
}

/** Best-effort repair of common AI-generated JSON issues */
function repairJSON(raw: string): string {
  let s = raw;

  // 1. Strip // and /* */ comments
  s = s.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

  // 2. Remove trailing commas before } or ]
  s = s.replace(/,\s*([}\]])/g, "$1");

  // 3. Fix unescaped control characters inside JSON string values
  //    Walk through and rebuild with proper escaping
  let result = "";
  let inStr = false;
  let escaped = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];

    if (escaped) {
      result += ch;
      escaped = false;
      continue;
    }
    if (ch === '\\' && inStr) {
      result += ch;
      escaped = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      result += ch;
      continue;
    }

    if (inStr) {
      // Inside a JSON string — must escape control chars
      const code = ch.charCodeAt(0);
      if (code === 9) { result += "\\t"; continue; }          // tab
      if (code === 10) { result += "\\n"; continue; }          // newline
      if (code === 13) { result += "\\r"; continue; }          // carriage return
      if (code < 0x20) { result += `\\u${code.toString(16).padStart(4, "0")}`; continue; } // other control
    }

    result += ch;
  }

  return result;
}

export async function generateJSON<T>(prompt: string, options: TextGenerationOptions = {}): Promise<T> {
  const result = await generateText(prompt, {
    ...options,
    temperature: options.temperature ?? 0.3,
  });

  // 1. Try code fence first
  const fenceMatch = result.match(/```json\s*([\s\S]*?)```/);
  if (fenceMatch) {
    try { return JSON.parse(fenceMatch[1].trim()) as T; } catch {}
    try { return JSON.parse(repairJSON(fenceMatch[1].trim())) as T; } catch {}
  }

  // 2. Try balanced extraction — find first complete {…} or […]
  const objectStr = extractBalancedJSON(result, '{', '}');
  const arrayStr = extractBalancedJSON(result, '[', ']');

  // Pick whichever appears first (by position in result)
  let jsonStr: string | null = null;
  if (objectStr && arrayStr) {
    jsonStr = result.indexOf(objectStr) < result.indexOf(arrayStr) ? objectStr : arrayStr;
  } else {
    jsonStr = objectStr || arrayStr;
  }

  if (!jsonStr) {
    jsonStr = result;
  }

  // 3. Try parsing raw
  try {
    return JSON.parse(jsonStr.trim()) as T;
  } catch {}

  // 4. Try with repair
  try {
    return JSON.parse(repairJSON(jsonStr.trim())) as T;
  } catch {}

  // 5. Aggressive repair: fix ALL escaped quotes inside strings, then re-escape properly
  try {
    let aggressive = jsonStr.trim();
    aggressive = aggressive.replace(/(?<!")\n(?!")/g, "\\n");
    aggressive = aggressive.replace(/(?<!")\t(?!")/g, "\\t");
    return JSON.parse(repairJSON(aggressive)) as T;
  } catch {}

  // 6. Truncation recovery — JSON was cut off by token limit, close all open brackets
  try {
    let truncated = repairJSON(jsonStr.trim());
    // Remove any trailing incomplete value (e.g. "...text" or "...text without closing quote)
    // Find last complete value boundary
    const lastCompleteComma = truncated.lastIndexOf(',');
    const lastOpenBrace = truncated.lastIndexOf('{');
    const lastOpenBracket = truncated.lastIndexOf('[');

    // If truncated mid-value, chop back to last comma or bracket
    if (lastCompleteComma > lastOpenBrace && lastCompleteComma > lastOpenBracket) {
      truncated = truncated.slice(0, lastCompleteComma);
    } else if (lastOpenBrace > lastOpenBracket) {
      truncated = truncated.slice(0, lastOpenBrace);
    } else if (lastOpenBracket > 0) {
      truncated = truncated.slice(0, lastOpenBracket);
    }

    // Count unclosed brackets and close them
    let braces = 0, brackets = 0;
    let inStr = false, esc = false;
    for (let i = 0; i < truncated.length; i++) {
      const ch = truncated[i];
      if (esc) { esc = false; continue; }
      if (ch === '\\' && inStr) { esc = true; continue; }
      if (ch === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (ch === '{') braces++;
      if (ch === '}') braces--;
      if (ch === '[') brackets++;
      if (ch === ']') brackets--;
    }

    const closed = truncated + ']'.repeat(brackets) + '}'.repeat(braces);
    const parsed = JSON.parse(closed);
    console.warn("Used truncation recovery to parse JSON — some data may be missing");
    return parsed as T;
  } catch {}

  throw new Error(`Failed to parse JSON from AI response: ${jsonStr.slice(0, 200)}...`);
}

export async function generateSummary(content: string): Promise<StudySummary> {
  const prompt = `Summarize this content. Return ONLY a JSON object (no text before/after):
{"overview":"2-3 paragraph overview","keyPoints":["point1","point2"],"examTips":["tip1","tip2"]}

Content: ${content.slice(0, 4000)}`;

  return generateJSON<StudySummary>(prompt, {
    systemPrompt: "Expert exam prep assistant. Return only valid JSON, nothing else.",
  });
}

export async function generateMCQs(
  content: string,
  count: number,
  difficulty: "EASY" | "MEDIUM" | "HARD" | "EXPERT" = "MEDIUM"
): Promise<MCQQuestion[]> {
  const prompt = `Generate ${count} MCQs. Difficulty: ${difficulty}. Return ONLY a JSON array (no text before/after):
[{"question":"...","options":["A)...","B)...","C)...","D)..."],"answer":"A)...","explanation":"...","difficulty":"${difficulty}"}]

Content: ${content.slice(0, 4000)}`;

  return generateJSON<MCQQuestion[]>(prompt, {
    systemPrompt: "Expert exam writer. Return only valid JSON array, nothing else.",
  });
}

export async function generateFlashcards(
  content: string,
  count: number
): Promise<Flashcard[]> {
  const prompt = `Generate ${count} flashcards. Return ONLY a JSON array (no text before/after):
[{"question":"...","answer":"...","difficulty":"MEDIUM","tags":["tag"]}]

Content: ${content.slice(0, 4000)}`;

  return generateJSON<Flashcard[]>(prompt, {
    systemPrompt: "Expert flashcard creator. Return only valid JSON array, nothing else.",
  });
}

export async function generateShortQuestions(
  content: string,
  count: number
): Promise<Array<{ question: string; modelAnswer: string; marks: number; difficulty: string }>> {
  const prompt = `Generate ${count} short answer questions (5 marks each). Return ONLY a JSON array:
[{"question":"...","modelAnswer":"...","marks":5,"difficulty":"MEDIUM"}]

Content: ${content.slice(0, 4000)}`;

  return generateJSON(prompt, {
    systemPrompt: "University professor. Return only valid JSON array, nothing else.",
  });
}

export async function generateLongQuestions(
  content: string,
  count: number,
  markType: 5 | 10 | 20 = 10
): Promise<Array<{ question: string; modelAnswer: string; markingScheme: Record<string, string>; marks: number; difficulty: string }>> {
  const prompt = `Generate ${count} long questions (${markType} marks each). Return ONLY a JSON array:
[{"question":"...","modelAnswer":"...","markingScheme":{"point":"marks"},"marks":${markType},"difficulty":"HARD"}]

Content: ${content.slice(0, 4000)}`;

  return generateJSON(prompt, {
    systemPrompt: "University professor. Return only valid JSON array, nothing else.",
  });
}

export async function generateVivaQuestions(
  content: string,
  count: number
): Promise<VivaQuestion[]> {
  const prompt = `Generate ${count} viva/oral questions. Return ONLY a JSON array:
[{"question":"...","expectedPoints":["point1","point2"],"difficulty":"MEDIUM","followUp":"..."}]

Content: ${content.slice(0, 4000)}`;

  return generateJSON<VivaQuestion[]>(prompt, {
    systemPrompt: "Viva examiner. Return only valid JSON array, nothing else.",
  });
}

export async function evaluateVivaAnswer(
  question: string,
  answer: string,
  expectedPoints: string[]
): Promise<{
  score: number;
  accuracy: number;
  confidence: number;
  technicalCorrect: number;
  completeness: number;
  feedback: string;
  missingPoints: string[];
}> {
  const prompt = `Evaluate this viva answer. Return ONLY a JSON object:
Question: ${question}
Answer: ${answer}
Expected points: ${expectedPoints.join(", ")}

Return: {"score":0-100,"accuracy":0-100,"confidence":0-100,"technicalCorrect":0-100,"completeness":0-100,"feedback":"...","missingPoints":["..."]}`;

  return generateJSON(prompt, {
    systemPrompt: "Fair viva examiner. Return only valid JSON, nothing else.",
  });
}

export async function evaluateShortAnswer(
  question: string,
  answer: string,
  modelAnswer: string,
  marks: number
): Promise<{
  score: number;
  maxScore: number;
  accuracy: number;
  completeness: number;
  feedback: string;
  suggestions: string[];
  modelAnswer: string;
}> {
  const prompt = `Evaluate this short answer. Return ONLY a JSON object:
Question: ${question}
Student: ${answer}
Model: ${modelAnswer}
Marks: ${marks}

Return: {"score":0,"maxScore":${marks},"accuracy":0-100,"completeness":0-100,"feedback":"...","suggestions":["..."],"modelAnswer":"..."}`;

  return generateJSON(prompt, {
    systemPrompt: "Fair examiner. Return only valid JSON, nothing else.",
  });
}

export async function generateMockExam(
  content: string,
  difficulty: "EASY" | "MEDIUM" | "HARD"
): Promise<ExamPaper> {
  const prompt = `Generate a mock exam. Difficulty: ${difficulty}. Return ONLY a JSON object:
{"title":"...","duration":120,"totalMarks":100,"sections":[{"name":"Section A: MCQs","marks":20,"questions":[{"question":"...","options":["A)...","B)...","C)...","D)..."],"answer":"A)...","marks":1}]},{"name":"Section B: Short","marks":30,"questions":[{"question":"...","modelAnswer":"...","marks":5}]},{"name":"Section C: Long","marks":50,"questions":[{"question":"...","modelAnswer":"...","markingScheme":{"...":"..."},"marks":10}]}]}

Content: ${content.slice(0, 3000)}`;

  return generateJSON<ExamPaper>(prompt, {
    systemPrompt: "Expert exam setter. Return only valid JSON, nothing else.",
  });
}

export async function generateWeaknessAnalysis(
  wrongAnswers: Array<{ question: string; userAnswer: string; correctAnswer: string }>,
  completedExams: Array<{ subject: string; score: number; date: string }>
): Promise<{
  weakTopics: Array<{ topic: string; score: number; priority: number }>;
  recommendations: Array<{ action: string; reason: string; priority: number }>;
  studyPlan: string[];
}> {
  const prompt = `Analyze this student's performance. Return ONLY a JSON object:
Wrong answers: ${JSON.stringify(wrongAnswers.slice(0, 10))}
Exams: ${JSON.stringify(completedExams.slice(0, 5))}

Return: {"weakTopics":[{"topic":"...","score":0,"priority":1}],"recommendations":[{"action":"...","reason":"...","priority":1}],"studyPlan":["step 1","step 2"]}`;

  return generateJSON(prompt, {
    systemPrompt: "AI learning advisor. Return only valid JSON, nothing else.",
  });
}

export async function generateCompanionAdvice(
  context: {
    recentPerformance: Array<{ subject: string; score: number; date: string }>;
    weakTopics: string[];
    strongTopics: string[];
    goals: string[];
    examUpcoming?: { subject: string; date: string };
  }
): Promise<{
  message: string;
  actionItems: string[];
  encouragement: string;
  focusAreas: string[];
}> {
  const prompt = `AI study companion. Return ONLY a JSON object:
Performance: ${JSON.stringify(context.recentPerformance.slice(0, 5))}
Weak: ${context.weakTopics.slice(0, 5).join(", ")}
Strong: ${context.strongTopics.slice(0, 5).join(", ")}
Goals: ${context.goals.slice(0, 3).join(", ")}
${context.examUpcoming ? `Exam: ${context.examUpcoming.subject} on ${context.examUpcoming.date}` : ""}

Return: {"message":"motivating message","actionItems":["action 1","action 2"],"encouragement":"note","focusAreas":["area 1"]}`;

  return generateJSON(prompt, {
    systemPrompt: "Warm AI study companion. Return only valid JSON, nothing else.",
  });
}

export async function generateTopicMindMap(
  topic: string,
  subtopics: string[]
): Promise<string> {
  const prompt = `Create a text-based mind map for the topic "${topic}" with subtopics: ${subtopics.join(", ")}.
Return a structured text representation showing the central topic with branches to each subtopic and their key points.
Use ASCII art style with clear hierarchy.`;

  return generateText(prompt, {
    systemPrompt: "You are a visual learning expert. Create clear, hierarchical mind maps in text format.",
  });
}
