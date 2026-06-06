import { ENV } from "@/config/env";
import type { ImageGenerationOptions } from "./types";

const BASE_URL = ENV.POLLINATIONS_BASE;
const DEFAULT_MODEL = ENV.POLLINATIONS_IMAGE_MODEL;

export async function generateImage(
  prompt: string,
  options: ImageGenerationOptions = {}
): Promise<Blob> {
  const encodedPrompt = encodeURIComponent(prompt.slice(0, 1000));
  const params = new URLSearchParams({
    model: options.model || DEFAULT_MODEL,
    width: String(options.width || 1024),
    height: String(options.height || 1024),
    nologo: "true",
    seed: String(options.seed || Math.floor(Math.random() * 999999)),
  });

  if (options.enhance) {
    params.set("enhance", "true");
  }

  const url = `${BASE_URL}/image/${encodedPrompt}?${params.toString()}`;

  const headers: Record<string, string> = {};
  if (ENV.POLLINATIONS_API_KEY) {
    headers["Authorization"] = `Bearer ${ENV.POLLINATIONS_API_KEY}`;
  }

  const res = await fetch(url, { headers });

  if (!res.ok) {
    throw new Error(`Image generation error: ${res.status}`);
  }

  return res.blob();
}

export async function generateMindMapImage(
  topic: string,
  subtopics: string[]
): Promise<Blob> {
  const prompt = `A clean, professional educational mind map diagram for "${topic}". Central node connects to: ${subtopics.join(", ")}. Use vibrant colors, clear labels, modern flat design, white background, high resolution study material style.`;

  return generateImage(prompt, { width: 1200, height: 800 });
}

export async function generateConceptDiagram(
  concept: string,
  description: string
): Promise<Blob> {
  const prompt = `A clear educational concept diagram explaining "${concept}". ${description}. Use arrows, boxes, labels. Clean modern infographic style, white background, professional education material.`;

  return generateImage(prompt, { width: 1024, height: 1024 });
}

export async function generateMemoryTrickImage(
  topic: string,
  mnemonic: string
): Promise<Blob> {
  const prompt = `A creative, colorful memory aid illustration for learning "${topic}". The mnemonic "${mnemonic}". Use memorable imagery, bold colors, fun cartoon style, educational poster.`;

  return generateImage(prompt, { width: 1024, height: 768 });
}

export async function generateRevisionSheetImage(
  subject: string,
  keyPoints: string[]
): Promise<Blob> {
  const prompt = `A visually appealing revision cheat sheet for "${subject}". Key topics: ${keyPoints.join(", ")}. Modern infographic design, color-coded sections, icons, clean layout, study material style, white background.`;

  return generateImage(prompt, { width: 1200, height: 1600 });
}

export function createImageUrl(blob: Blob): string {
  return URL.createObjectURL(blob);
}

export async function getImageDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}
