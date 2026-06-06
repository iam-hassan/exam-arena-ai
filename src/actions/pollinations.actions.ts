"use server";

import { generateSummary, generateMCQs, generateFlashcards, generateShortQuestions, generateLongQuestions, generateVivaQuestions, evaluateVivaAnswer, evaluateShortAnswer as evalShortAnswer, generateMockExam, generateWeaknessAnalysis, generateCompanionAdvice, generateTopicMindMap, generateJSON } from "@/services/pollinations/text";
import { generateMindMapImage } from "@/services/pollinations/image";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { awardXP, updateStreak, checkAndAwardAchievements } from "./gamification.actions";
import { createNotification } from "./notification.actions";

export async function generateStudyContent(uploadId: string, subjectId: string, fileType: string, content: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data: upload } = await supabase.from("uploads").select("*").eq("id", uploadId).single() as { data: any };
    if (!upload) throw new Error("Upload not found");
    const userId = upload.user_id;

    await supabase.from("uploads").update({ status: "GENERATING", progress: 60 }).eq("id", uploadId);

    const [summary, flashcards, mcqsResult] = await Promise.all([
      generateSummary(content),
      generateFlashcards(content, 15),
      generateMCQs(content, 10, "MEDIUM"),
    ]);

    await supabase.from("uploads").update({ status: "GENERATING", progress: 80 }).eq("id", uploadId);

    const [shortQ, longQ] = await Promise.all([
      generateShortQuestions(content, 5),
      generateLongQuestions(content, 3, 10),
    ]);

    const materials = [
      { type: "SUMMARY", content: summary },
      { type: "FLASHCARDS", content: flashcards },
      { type: "MCQS", content: mcqsResult },
      { type: "SHORT_QUESTIONS", content: shortQ },
      { type: "LONG_QUESTIONS", content: longQ },
    ];

    for (const mat of materials) {
      await supabase.from("study_materials").insert({ upload_id: uploadId, type: mat.type, content: mat.content });
    }

    const { data: subject } = await supabase.from("subjects").select("name").eq("id", subjectId).single();

    await supabase.from("mcqs").insert(
      mcqsResult.map((mcq: any) => ({
        user_id: userId, subject_id: subjectId, question: mcq.question,
        options: mcq.options, answer: mcq.answer, explanation: mcq.explanation,
        difficulty: mcq.difficulty, tags: mcq.tags || [],
      }))
    );

    await supabase.from("flashcards").insert(
      flashcards.map((f: any) => ({
        user_id: userId, subject_id: subjectId, question: f.question,
        answer: f.answer, difficulty: f.difficulty, tags: f.tags || [], mastery: 0,
      }))
    );

    await supabase.from("short_questions").insert(
      shortQ.map((q: any) => ({
        user_id: userId, subject_id: subjectId, question: q.question,
        model_answer: q.modelAnswer || q.model_answer, marks: q.marks || 5,
        difficulty: q.difficulty || "MEDIUM", tags: q.tags || [],
      }))
    );

    await supabase.from("long_questions").insert(
      longQ.map((q: any) => ({
        user_id: userId, subject_id: subjectId, question: q.question,
        model_answer: q.modelAnswer || q.model_answer, marking_scheme: q.markingScheme || q.marking_scheme || {},
        marks: q.marks || 10, difficulty: q.difficulty || "HARD", tags: q.tags || [],
      }))
    );

    await supabase.from("uploads").update({ status: "COMPLETED", progress: 100 }).eq("id", uploadId);

    await awardXP(userId, 10, `Uploaded & processed: ${upload?.file_name}`, "upload");
    await updateStreak(userId);
    await checkAndAwardAchievements(userId);
    await createNotification(userId, "Study Materials Ready!", `Your ${subject?.name || "subject"} materials have been generated.`, "SYSTEM");

    return { success: true, data: { summary, flashcards, mcqs: mcqsResult, shortQuestions: shortQ, longQuestions: longQ } };
  } catch (error: any) {
    const supabase = await getSupabaseServerClient();
    await supabase.from("uploads").update({ status: "FAILED", error_message: error.message }).eq("id", uploadId);
    return { success: false, error: error.message };
  }
}

export async function generateMCQsAction(subjectId: string, content: string, count: number, difficulty: string) {
  try {
    const mcqs = await generateMCQs(content, count, difficulty as any);
    return { success: true, data: mcqs };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function generateFlashcardsAction(subjectId: string, content: string, count: number) {
  try {
    const cards = await generateFlashcards(content, count);
    return { success: true, data: cards };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function generateShortQuestionsAction(subjectId: string, content: string, count: number) {
  try {
    const questions = await generateShortQuestions(content, count);
    return { success: true, data: questions };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function generateLongQuestionsAction(subjectId: string, content: string, count: number, marks: number) {
  try {
    const questions = await generateLongQuestions(content, count, marks as 5 | 10 | 20);
    return { success: true, data: questions };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function generateVivaQuestionsAction(subjectId: string, content: string, count: number) {
  try {
    const questions = await generateVivaQuestions(content, count);
    return { success: true, data: questions };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function evaluateVivaAnswerAction(question: string, answer: string, expectedPoints: string[]) {
  try {
    const result = await evaluateVivaAnswer(question, answer, expectedPoints);
    return { success: true, data: result };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function evaluateShortAnswerAction(question: string, answer: string, modelAnswer: string, marks: number) {
  try {
    const result = await evalShortAnswer(question, answer, modelAnswer, marks);
    return { success: true, data: result };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function generateMockExamAction(subjectId: string, content: string, difficulty: string) {
  try {
    const exam = await generateMockExam(content, difficulty as any);
    return { success: true, data: exam };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function generateWeaknessAnalysisAction(userId: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data: attempts } = await supabase.from("exam_attempts").select("*").eq("user_id", userId).order("completed_at", { ascending: false }).limit(30);
    const { data: weakTopics } = await supabase.from("weak_topics").select("*").eq("user_id", userId);

    const wrongAnswers = (attempts || []).map((a) => ({
      question: "Previous exam question",
      userAnswer: JSON.stringify(a.answers),
      correctAnswer: `Score: ${a.score}/${a.total_marks}`,
    }));

    const completedExams = (attempts || []).map((a) => ({
      subject: "Various",
      score: a.percentage,
      date: a.completed_at,
    }));

    const analysis = await generateWeaknessAnalysis(wrongAnswers, completedExams);
    return { success: true, data: analysis };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function generateCompanionAdviceAction(userId: string, subjectId?: string) {
  try {
    const supabase = await getSupabaseServerClient();
    const { data: profile } = await supabase.from("profiles").select("xp, level, user_rank, streak").eq("id", userId).single();
    const { data: attempts } = await supabase.from("exam_attempts").select("*").eq("user_id", userId).order("completed_at", { ascending: false }).limit(10);
    const { data: weakTopics } = await supabase.from("weak_topics").select("topic").eq("user_id", userId);
    const { data: memory } = await supabase.from("ai_companion_memory").select("content, type").eq("user_id", userId).eq("type", "STRONG_TOPIC");

    const advice = await generateCompanionAdvice({
      recentPerformance: (attempts || []).map((a) => ({ subject: "Various", score: a.percentage, date: a.completed_at })),
      weakTopics: (weakTopics || []).map((w) => w.topic),
      strongTopics: (memory || []).map((m) => (m.content as any)?.topic || ""),
      goals: ["Ace upcoming exams", "Improve weak topics", "Reach next rank"],
    });

    await supabase.from("ai_companion_memory").insert({
      user_id: userId, subject_id: subjectId || null, type: "INTERACTION",
      content: advice, importance: 0.7,
    });

    return { success: true, data: advice };
  } catch (error: any) { return { success: false, error: error.message }; }
}

export async function generateMindMapImageAction(topic: string, subtopics: string[]) {
  try {
    const blob = await generateMindMapImage(topic, subtopics);
    const buffer = await blob.arrayBuffer();
    const base64 = Buffer.from(buffer).toString("base64");
    return { success: true, data: `data:image/png;base64,${base64}` };
  } catch (error: any) { return { success: false, error: error.message }; }
}
