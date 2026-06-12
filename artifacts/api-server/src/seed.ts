import { db, aiModels } from "@workspace/db";

const AI_MODELS = [
  // OpenAI
  { name: "ChatGPT (GPT-4o)", company: "OpenAI", category: "Language Model", description: "OpenAI's flagship multimodal model capable of understanding text, images, and audio. Powers ChatGPT and used by millions worldwide.", releaseYear: 2024, website: "https://openai.com/chatgpt", logoEmoji: "🤖", tags: ["multimodal", "chat", "reasoning", "vision"], isOpenSource: false, isFree: true },
  { name: "GPT-4 Turbo", company: "OpenAI", category: "Language Model", description: "High-intelligence model with a 128K context window, optimized for speed and cost efficiency.", releaseYear: 2023, website: "https://openai.com", logoEmoji: "🤖", tags: ["chat", "code", "reasoning", "long-context"], isOpenSource: false, isFree: false },
  { name: "o3", company: "OpenAI", category: "Reasoning Model", description: "OpenAI's most powerful reasoning model, designed for complex scientific, coding, and math problems.", releaseYear: 2024, website: "https://openai.com", logoEmoji: "🧠", tags: ["reasoning", "math", "science", "coding"], isOpenSource: false, isFree: false },
  { name: "DALL-E 3", company: "OpenAI", category: "Image Generation", description: "State-of-the-art image generation model that creates highly detailed images from text descriptions.", releaseYear: 2023, website: "https://openai.com/dall-e-3", logoEmoji: "🎨", tags: ["image", "generative", "creative"], isOpenSource: false, isFree: false },
  { name: "Whisper", company: "OpenAI", category: "Speech Recognition", description: "Open-source speech recognition model trained on 680K hours of multilingual data.", releaseYear: 2022, website: "https://openai.com/research/whisper", logoEmoji: "🎙️", tags: ["speech", "transcription", "multilingual"], isOpenSource: true, isFree: true },

  // Anthropic
  { name: "Claude 3.5 Sonnet", company: "Anthropic", category: "Language Model", description: "Anthropic's most intelligent model, excelling at complex tasks, coding, and nuanced understanding with strong safety properties.", releaseYear: 2024, website: "https://anthropic.com/claude", logoEmoji: "✨", tags: ["chat", "coding", "analysis", "safety"], isOpenSource: false, isFree: true },
  { name: "Claude 3 Opus", company: "Anthropic", category: "Language Model", description: "Anthropic's most powerful model for highly complex tasks, delivering state-of-the-art results.", releaseYear: 2024, website: "https://anthropic.com", logoEmoji: "✨", tags: ["reasoning", "research", "complex-tasks"], isOpenSource: false, isFree: false },
  { name: "Claude 3 Haiku", company: "Anthropic", category: "Language Model", description: "Fastest and most compact Claude model for near-instant responsiveness and real-time applications.", releaseYear: 2024, website: "https://anthropic.com", logoEmoji: "✨", tags: ["fast", "compact", "real-time"], isOpenSource: false, isFree: false },

  // Google
  { name: "Gemini Ultra 1.5", company: "Google DeepMind", category: "Language Model", description: "Google's most capable multimodal model with a 1M token context window, able to process entire codebases and long videos.", releaseYear: 2024, website: "https://deepmind.google/gemini", logoEmoji: "💎", tags: ["multimodal", "long-context", "video", "reasoning"], isOpenSource: false, isFree: false },
  { name: "Gemini Pro", company: "Google DeepMind", category: "Language Model", description: "Best model for scaling across a wide range of tasks, with strong performance on coding, reasoning, and understanding.", releaseYear: 2023, website: "https://deepmind.google/gemini", logoEmoji: "💎", tags: ["multimodal", "coding", "reasoning"], isOpenSource: false, isFree: true },
  { name: "Gemini Nano", company: "Google DeepMind", category: "Language Model", description: "Most efficient Gemini model designed for on-device tasks on Android.", releaseYear: 2023, website: "https://deepmind.google", logoEmoji: "💎", tags: ["on-device", "mobile", "efficient"], isOpenSource: false, isFree: true },
  { name: "AlphaCode 2", company: "Google DeepMind", category: "Code Generation", description: "Advanced code generation system that can solve competitive programming problems at the level of a top competitive programmer.", releaseYear: 2023, website: "https://deepmind.google", logoEmoji: "💎", tags: ["coding", "competitive-programming", "problem-solving"], isOpenSource: false, isFree: false },
  { name: "Imagen 3", company: "Google DeepMind", category: "Image Generation", description: "Google's highest quality text-to-image model, capable of generating photorealistic images and artistic styles.", releaseYear: 2024, website: "https://deepmind.google", logoEmoji: "🖼️", tags: ["image", "photorealistic", "generative"], isOpenSource: false, isFree: false },

  // Meta
  { name: "Llama 3.1 405B", company: "Meta AI", category: "Language Model", description: "Meta's most powerful open-source model with 405 billion parameters, competing with closed-source frontier models.", releaseYear: 2024, website: "https://llama.meta.com", logoEmoji: "🦙", tags: ["open-source", "large", "multilingual", "reasoning"], isOpenSource: true, isFree: true },
  { name: "Llama 3.1 70B", company: "Meta AI", category: "Language Model", description: "High-performance open-source model balancing capability and efficiency, suitable for most production use cases.", releaseYear: 2024, website: "https://llama.meta.com", logoEmoji: "🦙", tags: ["open-source", "efficient", "reasoning"], isOpenSource: true, isFree: true },
  { name: "Llama 3.1 8B", company: "Meta AI", category: "Language Model", description: "Compact and efficient open-source model for on-device and resource-constrained deployments.", releaseYear: 2024, website: "https://llama.meta.com", logoEmoji: "🦙", tags: ["open-source", "compact", "on-device"], isOpenSource: true, isFree: true },
  { name: "Segment Anything Model 2", company: "Meta AI", category: "Computer Vision", description: "Universal image and video segmentation model that can segment any object in real time.", releaseYear: 2024, website: "https://segment-anything.com", logoEmoji: "👁️", tags: ["vision", "segmentation", "video", "open-source"], isOpenSource: true, isFree: true },

  // Mistral
  { name: "Mistral Large 2", company: "Mistral AI", category: "Language Model", description: "Mistral's flagship model with top-tier reasoning, multilingual capabilities, and code generation.", releaseYear: 2024, website: "https://mistral.ai", logoEmoji: "🌪️", tags: ["reasoning", "multilingual", "coding"], isOpenSource: false, isFree: false },
  { name: "Mistral 7B", company: "Mistral AI", category: "Language Model", description: "Highly efficient 7B parameter model that outperforms larger models on many benchmarks. Fully open-source.", releaseYear: 2023, website: "https://mistral.ai", logoEmoji: "🌪️", tags: ["open-source", "efficient", "compact"], isOpenSource: true, isFree: true },
  { name: "Mixtral 8x22B", company: "Mistral AI", category: "Language Model", description: "Mixture-of-experts model with 176B total parameters but activating only 39B per token for efficiency.", releaseYear: 2024, website: "https://mistral.ai", logoEmoji: "🌪️", tags: ["open-source", "mixture-of-experts", "efficient"], isOpenSource: true, isFree: true },

  // Microsoft
  { name: "Phi-3 Medium", company: "Microsoft", category: "Language Model", description: "Small but mighty language model that outperforms models twice its size, designed for edge deployment.", releaseYear: 2024, website: "https://microsoft.com/phi", logoEmoji: "🪟", tags: ["small", "efficient", "on-device", "open-source"], isOpenSource: true, isFree: true },
  { name: "Orca 2", company: "Microsoft", category: "Language Model", description: "Research model showing that smaller models can match larger ones through careful training and reasoning techniques.", releaseYear: 2023, website: "https://microsoft.com", logoEmoji: "🪟", tags: ["research", "reasoning", "open-source"], isOpenSource: true, isFree: true },

  // Stability AI
  { name: "Stable Diffusion 3", company: "Stability AI", category: "Image Generation", description: "Latest iteration of the popular open-source image generation model with improved typography and prompt adherence.", releaseYear: 2024, website: "https://stability.ai", logoEmoji: "🌊", tags: ["image", "open-source", "generative", "text-to-image"], isOpenSource: true, isFree: true },
  { name: "Stable Video Diffusion", company: "Stability AI", category: "Video Generation", description: "Open-source video generation model that creates short video clips from still images.", releaseYear: 2023, website: "https://stability.ai", logoEmoji: "🎬", tags: ["video", "open-source", "generative"], isOpenSource: true, isFree: true },

  // xAI
  { name: "Grok 2", company: "xAI", category: "Language Model", description: "xAI's latest model with real-time internet access, image understanding, and integrated into X (formerly Twitter).", releaseYear: 2024, website: "https://x.ai/grok", logoEmoji: "⚡", tags: ["real-time", "web-search", "multimodal", "vision"], isOpenSource: false, isFree: false },
  { name: "Grok 1.5 Vision", company: "xAI", category: "Language Model", description: "Multimodal version of Grok capable of processing and analyzing images.", releaseYear: 2024, website: "https://x.ai", logoEmoji: "⚡", tags: ["vision", "multimodal", "reasoning"], isOpenSource: false, isFree: false },

  // Cohere
  { name: "Command R+", company: "Cohere", category: "Language Model", description: "Enterprise-grade model optimized for RAG, tool use, and multi-step reasoning with grounding capabilities.", releaseYear: 2024, website: "https://cohere.com", logoEmoji: "🔮", tags: ["enterprise", "RAG", "tool-use", "grounding"], isOpenSource: false, isFree: false },
  { name: "Embed v3", company: "Cohere", category: "Embeddings", description: "State-of-the-art embedding model for semantic search and retrieval tasks across 100+ languages.", releaseYear: 2023, website: "https://cohere.com", logoEmoji: "🔮", tags: ["embeddings", "search", "multilingual", "RAG"], isOpenSource: false, isFree: false },

  // Runway
  { name: "Gen-3 Alpha", company: "Runway", category: "Video Generation", description: "Advanced AI video generation model capable of creating cinematic, high-fidelity video from text and images.", releaseYear: 2024, website: "https://runwayml.com", logoEmoji: "🎥", tags: ["video", "cinematic", "generative", "creative"], isOpenSource: false, isFree: false },

  // Midjourney
  { name: "Midjourney v6", company: "Midjourney", category: "Image Generation", description: "Industry-leading AI art generator known for creating stunning, highly aesthetic images with remarkable detail.", releaseYear: 2024, website: "https://midjourney.com", logoEmoji: "🎭", tags: ["image", "art", "aesthetic", "creative"], isOpenSource: false, isFree: false },

  // Hugging Face
  { name: "BLOOM", company: "Hugging Face / BigScience", category: "Language Model", description: "Multilingual open-source language model trained collaboratively across 46 languages and 13 programming languages.", releaseYear: 2022, website: "https://huggingface.co/bigscience/bloom", logoEmoji: "🤗", tags: ["open-source", "multilingual", "collaborative"], isOpenSource: true, isFree: true },
  { name: "Falcon 180B", company: "Technology Innovation Institute", category: "Language Model", description: "One of the largest open-source language models, trained on 3.5T tokens with strong multilingual capabilities.", releaseYear: 2023, website: "https://falconllm.tii.ae", logoEmoji: "🦅", tags: ["open-source", "large", "multilingual"], isOpenSource: true, isFree: true },

  // DeepSeek
  { name: "DeepSeek-V2", company: "DeepSeek", category: "Language Model", description: "Mixture-of-experts model with strong reasoning and coding capabilities, notable for its efficiency and low cost.", releaseYear: 2024, website: "https://deepseek.com", logoEmoji: "🔍", tags: ["open-source", "mixture-of-experts", "coding", "efficient"], isOpenSource: true, isFree: true },
  { name: "DeepSeek Coder V2", company: "DeepSeek", category: "Code Generation", description: "Open-source code-focused model that rivals GPT-4 on coding benchmarks.", releaseYear: 2024, website: "https://deepseek.com", logoEmoji: "🔍", tags: ["coding", "open-source", "debugging"], isOpenSource: true, isFree: true },

  // Nvidia
  { name: "Nemotron-4 340B", company: "NVIDIA", category: "Language Model", description: "NVIDIA's powerful open-source model designed for synthetic data generation and LLM training pipelines.", releaseYear: 2024, website: "https://nvidia.com", logoEmoji: "🟢", tags: ["open-source", "synthetic-data", "large"], isOpenSource: true, isFree: true },

  // Inflection AI
  { name: "Pi", company: "Inflection AI", category: "Language Model", description: "A personal AI assistant designed to be empathetic, supportive, and emotionally intelligent in conversation.", releaseYear: 2023, website: "https://inflection.ai", logoEmoji: "🫧", tags: ["conversational", "empathetic", "personal-assistant"], isOpenSource: false, isFree: true },

  // Apple
  { name: "Apple Intelligence", company: "Apple", category: "On-Device AI", description: "Apple's personal intelligence system integrated into iOS, iPadOS, and macOS, with privacy-first on-device processing.", releaseYear: 2024, website: "https://apple.com/apple-intelligence", logoEmoji: "🍎", tags: ["on-device", "private", "personal-assistant", "multimodal"], isOpenSource: false, isFree: true },

  // Baidu
  { name: "ERNIE Bot 4.0", company: "Baidu", category: "Language Model", description: "Baidu's most advanced Chinese-English bilingual language model with multimodal capabilities.", releaseYear: 2023, website: "https://ernie.baidu.com", logoEmoji: "🔴", tags: ["Chinese", "multilingual", "multimodal"], isOpenSource: false, isFree: false },
];

async function seed() {
  console.log("Seeding AI models...");
  const existing = await db.select().from(aiModels);
  if (existing.length > 0) {
    console.log(`Already have ${existing.length} models, skipping seed.`);
    return;
  }

  await db.insert(aiModels).values(AI_MODELS);
  console.log(`Seeded ${AI_MODELS.length} AI models.`);
}

seed().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
