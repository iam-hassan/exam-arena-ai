export interface PollinationsMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface PollinationsChatRequest {
  model?: string;
  messages: PollinationsMessage[];
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
}

export interface PollinationsChatResponse {
  id: string;
  choices: Array<{
    message: { role: string; content: string };
    finish_reason: string;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface TextGenerationOptions {
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  model?: string;
}

export interface AudioGenerationOptions {
  voice?: "nova" | "sage" | "verse" | "alloy" | "echo" | "fable" | "onyx" | "shimmer" | "ash" | "ballad" | "coral" | "rachel" | "adam" | "antoni" | "josh" | "sam" | "daniel" | "charlie" | "george" | "brian";
  format?: "mp3" | "wav" | "opus" | "flac";
  speed?: number;
}

export interface ImageGenerationOptions {
  model?: string;
  width?: number;
  height?: number;
  seed?: number;
  enhance?: boolean;
}

export interface MCQQuestion {
  question: string;
  options: string[];
  answer: string;
  explanation: string;
  difficulty: "EASY" | "MEDIUM" | "HARD" | "EXPERT";
}

export interface Flashcard {
  question: string;
  answer: string;
  difficulty: "EASY" | "MEDIUM" | "HARD" | "EXPERT";
  tags: string[];
}

export interface StudySummary {
  overview: string;
  keyPoints: string[];
  examTips: string[];
}

export interface VivaQuestion {
  question: string;
  expectedPoints: string[];
  difficulty: "EASY" | "MEDIUM" | "HARD" | "EXPERT";
  followUp?: string;
}

export interface ExamPaper {
  title: string;
  duration: number;
  totalMarks: number;
  sections: Array<{
    name: string;
    marks: number;
    questions: Array<{
      question: string;
      options?: string[];
      answer?: string;
      modelAnswer?: string;
      markingScheme?: Record<string, string>;
      marks: number;
    }>;
  }>;
}
