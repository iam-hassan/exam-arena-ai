import { ENV } from "@/config/env";
import type { AudioGenerationOptions } from "./types";

const BASE_URL = ENV.POLLINATIONS_BASE;

function getAuthHeaders(extra?: Record<string, string>): Record<string, string> {
  const headers: Record<string, string> = { ...extra };
  if (ENV.POLLINATIONS_API_KEY) {
    headers["Authorization"] = `Bearer ${ENV.POLLINATIONS_API_KEY}`;
  }
  return headers;
}

export async function textToSpeech(
  text: string,
  options: AudioGenerationOptions = {}
): Promise<Blob> {
  const res = await fetch(`${BASE_URL}/v1/audio/speech`, {
    method: "POST",
    headers: getAuthHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      model: ENV.POLLINATIONS_AUDIO_MODEL || "elevenlabs",
      input: text.slice(0, 4096),
      voice: options.voice || "nova",
      response_format: options.format || "mp3",
      speed: options.speed || 1.0,
    }),
  });

  if (!res.ok) {
    throw new Error(`TTS API error: ${res.status}`);
  }

  return res.blob();
}

export async function speechToText(audioBlob: Blob): Promise<string> {
  const formData = new FormData();
  formData.append("file", audioBlob, "audio.webm");
  formData.append("model", "whisper");

  const headers: Record<string, string> = {};
  if (ENV.POLLINATIONS_API_KEY) {
    headers["Authorization"] = `Bearer ${ENV.POLLINATIONS_API_KEY}`;
  }

  const res = await fetch(`${BASE_URL}/v1/audio/transcriptions`, {
    method: "POST",
    headers,
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`STT API error: ${res.status}`);
  }

  const data = await res.json();
  return data.text || "";
}

export async function generateVivaQuestionAudio(
  question: string,
  voice: "nova" | "sage" | "verse" = "nova"
): Promise<Blob> {
  return textToSpeech(question, { voice, speed: 0.9 });
}

export async function generateFeedbackAudio(
  feedback: string,
  voice: "nova" | "sage" | "verse" = "sage"
): Promise<Blob> {
  return textToSpeech(feedback, { voice, speed: 1.0 });
}

export function createAudioUrl(blob: Blob): string {
  return URL.createObjectURL(blob);
}

export async function getAudioDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
