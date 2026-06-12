import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { pgTable, text, serial, integer, boolean } from "drizzle-orm/pg-core";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set.");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

const AI_MODELS = [
  { name: "ChatGPT (GPT-4o)", company: "OpenAI", category: "Language Model", description: "OpenAI's flagship multimodal model capable of understanding text, images, and audio. Powers ChatGPT and used by millions worldwide.", release_year: 2024, website: "https://openai.com/chatgpt", logo_emoji: "🤖", tags: ["multimodal", "chat", "reasoning", "vision"], is_open_source: false, is_free: true },
  { name: "GPT-4 Turbo", company: "OpenAI", category: "Language Model", description: "High-intelligence model with a 128K context window, optimized for speed and cost efficiency.", release_year: 2023, website: "https://openai.com", logo_emoji: "🤖", tags: ["chat", "code", "reasoning", "long-context"], is_open_source: false, is_free: false },
  { name: "o3", company: "OpenAI", category: "Reasoning Model", description: "OpenAI's most powerful reasoning model, designed for complex scientific, coding, and math problems.", release_year: 2024, website: "https://openai.com", logo_emoji: "🧠", tags: ["reasoning", "math", "science", "coding"], is_open_source: false, is_free: false },
  { name: "DALL-E 3", company: "OpenAI", category: "Image Generation", description: "State-of-the-art image generation model that creates highly detailed images from text descriptions.", release_year: 2023, website: "https://openai.com/dall-e-3", logo_emoji: "🎨", tags: ["image", "generative", "creative"], is_open_source: false, is_free: false },
  { name: "Whisper", company: "OpenAI", category: "Speech Recognition", description: "Open-source speech recognition model trained on 680K hours of multilingual data.", release_year: 2022, website: "https://openai.com/research/whisper", logo_emoji: "🎙️", tags: ["speech", "transcription", "multilingual"], is_open_source: true, is_free: true },
  { name: "Claude 3.5 Sonnet", company: "Anthropic", category: "Language Model", description: "Anthropic's most intelligent model, excelling at complex tasks, coding, and nuanced understanding with strong safety properties.", release_year: 2024, website: "https://anthropic.com/claude", logo_emoji: "✨", tags: ["chat", "coding", "analysis", "safety"], is_open_source: false, is_free: true },
  { name: "Claude 3 Opus", company: "Anthropic", category: "Language Model", description: "Anthropic's most powerful model for highly complex tasks, delivering state-of-the-art results.", release_year: 2024, website: "https://anthropic.com", logo_emoji: "✨", tags: ["reasoning", "research", "complex-tasks"], is_open_source: false, is_free: false },
  { name: "Claude 3 Haiku", company: "Anthropic", category: "Language Model", description: "Fastest and most compact Claude model for near-instant responsiveness.", release_year: 2024, website: "https://anthropic.com", logo_emoji: "✨", tags: ["fast", "compact", "real-time"], is_open_source: false, is_free: false },
  { name: "Gemini Ultra 1.5", company: "Google DeepMind", category: "Language Model", description: "Google's most capable multimodal model with a 1M token context window, able to process entire codebases and long videos.", release_year: 2024, website: "https://deepmind.google/gemini", logo_emoji: "💎", tags: ["multimodal", "long-context", "video", "reasoning"], is_open_source: false, is_free: false },
  { name: "Gemini Pro", company: "Google DeepMind", category: "Language Model", description: "Best model for scaling across a wide range of tasks with strong performance on coding and reasoning.", release_year: 2023, website: "https://deepmind.google/gemini", logo_emoji: "💎", tags: ["multimodal", "coding", "reasoning"], is_open_source: false, is_free: true },
  { name: "Gemini Nano", company: "Google DeepMind", category: "Language Model", description: "Most efficient Gemini model designed for on-device tasks on Android.", release_year: 2023, website: "https://deepmind.google", logo_emoji: "💎", tags: ["on-device", "mobile", "efficient"], is_open_source: false, is_free: true },
  { name: "Imagen 3", company: "Google DeepMind", category: "Image Generation", description: "Google's highest quality text-to-image model, capable of generating photorealistic images and artistic styles.", release_year: 2024, website: "https://deepmind.google", logo_emoji: "🖼️", tags: ["image", "photorealistic", "generative"], is_open_source: false, is_free: false },
  { name: "Llama 3.1 405B", company: "Meta AI", category: "Language Model", description: "Meta's most powerful open-source model with 405 billion parameters, competing with closed-source frontier models.", release_year: 2024, website: "https://llama.meta.com", logo_emoji: "🦙", tags: ["open-source", "large", "multilingual", "reasoning"], is_open_source: true, is_free: true },
  { name: "Llama 3.1 70B", company: "Meta AI", category: "Language Model", description: "High-performance open-source model balancing capability and efficiency.", release_year: 2024, website: "https://llama.meta.com", logo_emoji: "🦙", tags: ["open-source", "efficient", "reasoning"], is_open_source: true, is_free: true },
  { name: "Llama 3.1 8B", company: "Meta AI", category: "Language Model", description: "Compact and efficient open-source model for on-device and resource-constrained deployments.", release_year: 2024, website: "https://llama.meta.com", logo_emoji: "🦙", tags: ["open-source", "compact", "on-device"], is_open_source: true, is_free: true },
  { name: "Segment Anything 2", company: "Meta AI", category: "Computer Vision", description: "Universal image and video segmentation model that can segment any object in real time.", release_year: 2024, website: "https://segment-anything.com", logo_emoji: "👁️", tags: ["vision", "segmentation", "video", "open-source"], is_open_source: true, is_free: true },
  { name: "Mistral Large 2", company: "Mistral AI", category: "Language Model", description: "Mistral's flagship model with top-tier reasoning, multilingual capabilities, and code generation.", release_year: 2024, website: "https://mistral.ai", logo_emoji: "🌪️", tags: ["reasoning", "multilingual", "coding"], is_open_source: false, is_free: false },
  { name: "Mistral 7B", company: "Mistral AI", category: "Language Model", description: "Highly efficient 7B parameter model that outperforms larger models on many benchmarks. Fully open-source.", release_year: 2023, website: "https://mistral.ai", logo_emoji: "🌪️", tags: ["open-source", "efficient", "compact"], is_open_source: true, is_free: true },
  { name: "Mixtral 8x22B", company: "Mistral AI", category: "Language Model", description: "Mixture-of-experts model with 176B total parameters activating only 39B per token for efficiency.", release_year: 2024, website: "https://mistral.ai", logo_emoji: "🌪️", tags: ["open-source", "mixture-of-experts", "efficient"], is_open_source: true, is_free: true },
  { name: "Phi-3 Medium", company: "Microsoft", category: "Language Model", description: "Small but mighty language model that outperforms models twice its size, designed for edge deployment.", release_year: 2024, website: "https://microsoft.com/phi", logo_emoji: "🪟", tags: ["small", "efficient", "on-device", "open-source"], is_open_source: true, is_free: true },
  { name: "Stable Diffusion 3", company: "Stability AI", category: "Image Generation", description: "Latest iteration of the popular open-source image generation model with improved typography and prompt adherence.", release_year: 2024, website: "https://stability.ai", logo_emoji: "🌊", tags: ["image", "open-source", "generative", "text-to-image"], is_open_source: true, is_free: true },
  { name: "Stable Video Diffusion", company: "Stability AI", category: "Video Generation", description: "Open-source video generation model that creates short video clips from still images.", release_year: 2023, website: "https://stability.ai", logo_emoji: "🎬", tags: ["video", "open-source", "generative"], is_open_source: true, is_free: true },
  { name: "Grok 2", company: "xAI", category: "Language Model", description: "xAI's latest model with real-time internet access, image understanding, and integrated into X (Twitter).", release_year: 2024, website: "https://x.ai/grok", logo_emoji: "⚡", tags: ["real-time", "web-search", "multimodal", "vision"], is_open_source: false, is_free: false },
  { name: "Command R+", company: "Cohere", category: "Language Model", description: "Enterprise-grade model optimized for RAG, tool use, and multi-step reasoning.", release_year: 2024, website: "https://cohere.com", logo_emoji: "🔮", tags: ["enterprise", "RAG", "tool-use", "grounding"], is_open_source: false, is_free: false },
  { name: "Gen-3 Alpha", company: "Runway", category: "Video Generation", description: "Advanced AI video generation model capable of creating cinematic, high-fidelity video from text and images.", release_year: 2024, website: "https://runwayml.com", logo_emoji: "🎥", tags: ["video", "cinematic", "generative", "creative"], is_open_source: false, is_free: false },
  { name: "Midjourney v6", company: "Midjourney", category: "Image Generation", description: "Industry-leading AI art generator known for creating stunning, highly aesthetic images with remarkable detail.", release_year: 2024, website: "https://midjourney.com", logo_emoji: "🎭", tags: ["image", "art", "aesthetic", "creative"], is_open_source: false, is_free: false },
  { name: "BLOOM", company: "BigScience", category: "Language Model", description: "Multilingual open-source language model trained collaboratively across 46 languages.", release_year: 2022, website: "https://huggingface.co/bigscience/bloom", logo_emoji: "🤗", tags: ["open-source", "multilingual", "collaborative"], is_open_source: true, is_free: true },
  { name: "Falcon 180B", company: "Technology Innovation Institute", category: "Language Model", description: "One of the largest open-source language models, trained on 3.5T tokens.", release_year: 2023, website: "https://falconllm.tii.ae", logo_emoji: "🦅", tags: ["open-source", "large", "multilingual"], is_open_source: true, is_free: true },
  { name: "DeepSeek-V2", company: "DeepSeek", category: "Language Model", description: "Mixture-of-experts model with strong reasoning and coding capabilities, notable for efficiency.", release_year: 2024, website: "https://deepseek.com", logo_emoji: "🔍", tags: ["open-source", "mixture-of-experts", "coding", "efficient"], is_open_source: true, is_free: true },
  { name: "DeepSeek Coder V2", company: "DeepSeek", category: "Code Generation", description: "Open-source code-focused model that rivals GPT-4 on coding benchmarks.", release_year: 2024, website: "https://deepseek.com", logo_emoji: "🔍", tags: ["coding", "open-source", "debugging"], is_open_source: true, is_free: true },
  { name: "Pi", company: "Inflection AI", category: "Language Model", description: "A personal AI assistant designed to be empathetic, supportive, and emotionally intelligent.", release_year: 2023, website: "https://inflection.ai", logo_emoji: "🫧", tags: ["conversational", "empathetic", "personal-assistant"], is_open_source: false, is_free: true },
  { name: "Apple Intelligence", company: "Apple", category: "On-Device AI", description: "Apple's personal intelligence system integrated into iOS, iPadOS, and macOS with privacy-first on-device processing.", release_year: 2024, website: "https://apple.com/apple-intelligence", logo_emoji: "🍎", tags: ["on-device", "private", "personal-assistant", "multimodal"], is_open_source: false, is_free: true },
  { name: "ERNIE Bot 4.0", company: "Baidu", category: "Language Model", description: "Baidu's most advanced Chinese-English bilingual language model with multimodal capabilities.", release_year: 2023, website: "https://ernie.baidu.com", logo_emoji: "🔴", tags: ["Chinese", "multilingual", "multimodal"], is_open_source: false, is_free: false },
  { name: "Nemotron-4 340B", company: "NVIDIA", category: "Language Model", description: "NVIDIA's powerful open-source model designed for synthetic data generation and LLM training.", release_year: 2024, website: "https://nvidia.com", logo_emoji: "🟢", tags: ["open-source", "synthetic-data", "large"], is_open_source: true, is_free: true },
];

async function seed() {
  const existing = await pool.query("SELECT COUNT(*) FROM ai_models");
  if (parseInt(existing.rows[0].count) > 0) {
    console.log(`Already have ${existing.rows[0].count} models, skipping.`);
    await pool.end();
    return;
  }

  for (const model of AI_MODELS) {
    await pool.query(
      `INSERT INTO ai_models (name, company, category, description, release_year, website, logo_emoji, tags, is_open_source, is_free)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [model.name, model.company, model.category, model.description, model.release_year, model.website, model.logo_emoji, model.tags, model.is_open_source, model.is_free]
    );
  }
  console.log(`Seeded ${AI_MODELS.length} AI models!`);
  await pool.end();
}

seed().catch((e) => { console.error(e); pool.end(); process.exit(1); });
