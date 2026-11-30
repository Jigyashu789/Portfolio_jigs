// In-browser assistant. No API key, no server.
// 1. Retrieval: all-MiniLM-L6-v2 (transformers.js) embeds the question and the
//    knowledge base below, and returns the closest facts (cosine similarity).
//    If the model can't load, a keyword scorer takes over.
// 2. Optional generation: Qwen2.5-0.5B-Instruct runs on the visitor's GPU via
//    WebLLM and writes an answer using only the retrieved facts.

const TRANSFORMERS_URL = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.0.2";
const WEBLLM_URL = "https://esm.run/@mlc-ai/web-llm@0.2.84";
const EMBED_MODEL = "Xenova/all-MiniLM-L6-v2";
const LLM_F16 = "Qwen2.5-0.5B-Instruct-q4f16_1-MLC";
const LLM_F32 = "Qwen2.5-0.5B-Instruct-q4f32_1-MLC"; // for GPUs without 16-bit shader support
const EMAIL = "jigyashusaxena@gmail.com";

const KB = [
  { topic: "About", text: "Jigyashu Saxena is an AI/ML engineer focused on generative AI: LLM applications, retrieval-augmented generation (RAG) pipelines, parameter-efficient fine-tuning and AI agents. He is based in India." },
  { topic: "Looking for", text: "Jigyashu is looking for a remote machine learning or generative AI engineering role with a European team. He works on India time (UTC+5:30), which overlaps comfortably with European working hours, and has a 30-day notice period." },
  { topic: "Education", text: "Jigyashu has a B.Tech in Computer Science with a specialization in Artificial Intelligence and Machine Learning from VIT Bhopal (Vellore Institute of Technology), studied from September 2021 to August 2025, graduating with a CGPA of 7.99." },
  { topic: "Certifications", text: "Jigyashu is an AWS Certified Cloud Practitioner. He also completed Applied Machine Learning on Coursera and an Intro to SQL course." },
  { topic: "Skills", text: "Jigyashu's skills: Python, SQL, machine learning with scikit-learn, Keras and PyTorch, Hugging Face Transformers, PEFT and LoRA fine-tuning, quantization with BitsAndBytes, LangChain, vector databases and vector search with FAISS, embeddings, RAG, prompt engineering, Streamlit, Next.js and AWS cloud." },
  { topic: "RAG project", text: "Jigyashu's RAG pipeline project, Chat with multiple PDFs, is a retrieval-augmented generation app. The pipeline parses PDFs with PyPDF2, splits text into chunks with LangChain's CharacterTextSplitter, embeds chunks with SentenceTransformer, indexes them in FAISS for vector search, and answers questions with Hugging Face's Flan-T5 model. The interface is built in Streamlit. Code: github.com/Jigyashu789/Chat-with-Pdf" },
  { topic: "Fine-tuning project", text: "QuoteAI: Jigyashu fine-tuned Google's Gemma-2B model to generate quotes on a single free Colab T4 GPU. He loaded the model in 4-bit quantization with BitsAndBytes, trained small LoRA adapters with PEFT, and used TRL supervised fine-tuning in FP16 mixed precision on an English quotes dataset tokenized with Hugging Face Datasets. Code: github.com/Jigyashu789/Quote-Q-and-A" },
  { topic: "Why LoRA on one GPU", text: "Fully fine-tuning a 2-billion-parameter model needs more GPU memory than a free T4 has. Quantizing the frozen base model to 4 bits shrinks its memory, and LoRA trains only small low-rank adapter matrices instead of all the weights, so the whole fine-tune fits on one GPU." },
  { topic: "AI SaaS project", text: "The AI SaaS platform is a team capstone project: a Next.js web app bundling five or more generative AI tools, including a financial agent for automated insights. It uses Google's Flan-T5-Large for text generation and Clerk authentication with role-based access control (RBAC)." },
  { topic: "Hackathon", text: "Jigyashu led a team that built a Chrome extension detecting dark patterns, manipulative design tricks on e-commerce websites. It won the state-level round of the DBPH Hackathon at MNIT Bhopal and reached the national round at IIT BHU." },
  { topic: "Internship", text: "Jigyashu was an ML intern at Internship Studio from June to August 2024. He built a machine learning pipeline in Python with Keras and scikit-learn to forecast video ad views. Feature engineering and model tuning improved prediction accuracy by 25%, with a mean squared error of 3421.57 for Random Forest and 3104.28 for an artificial neural network." },
  { topic: "Recent work", text: "From December 2025 to April 2026 Jigyashu worked as an Associate at Nation With Namo, running campaign operations and data tracking across 21 assembly constituencies, with structured reporting, logistics workflows and Excel tracking." },
  { topic: "Debate", text: "Jigyashu won the Central Zone round of the Pan India G20 Debate Competition at IIT Indore and was a finalist at IIT Hyderabad." },
  { topic: "Writing", text: "Jigyashu writes a daily LinkedIn series explaining how large language models work from the inside, starting with next-token prediction, with links to the papers and talks behind each idea." },
  { topic: "Other projects", text: "Jigyashu's GitHub also has machine-learning notebooks for brain-tumour detection and fraud detection." },
  { topic: "This assistant", text: "How this chatbot works: this assistant runs entirely in your browser with open-source models. It embeds your question with all-MiniLM-L6-v2 through transformers.js and looks up the closest facts from this page. Optionally, Qwen2.5-0.5B-Instruct runs on your GPU through WebLLM to write the answer. No API key or server is involved." },
  { topic: "Contact", text: `You can reach Jigyashu by email at ${EMAIL}, on LinkedIn at linkedin.com/in/jigyashusaxena, and on GitHub at github.com/Jigyashu789.` },
];

const MIN_SCORE = 0.28; // below this, the question isn't covered by the knowledge base

// ---------------------------------------------------------------------------
// Retrieval
// ---------------------------------------------------------------------------
let extractorPromise = null;
let kbVectors = null;

function loadEmbedder(onStatus) {
  if (!extractorPromise) {
    extractorPromise = (async () => {
      onStatus?.("Loading the embedding model (about 23 MB, once)…");
      const { pipeline, env } = await import(TRANSFORMERS_URL);
      env.allowLocalModels = false;
      const extractor = await pipeline("feature-extraction", EMBED_MODEL, { dtype: "q8" });
      const out = await extractor(KB.map((k) => k.text), { pooling: "mean", normalize: true });
      kbVectors = out.tolist();
      return extractor;
    })().catch((e) => { console.warn("Embedding model unavailable, using keyword search", e); extractorPromise = Promise.resolve(null); return null; });
  }
  return extractorPromise;
}

const STOP = new Set("a an the is are was were do does did you your his he him what which who how why when where of to in on for and or with about can could tell me i my has have it this that be".split(" "));
const words = (s) => s.toLowerCase().match(/[a-z0-9+.#-]+/g)?.filter((w) => !STOP.has(w) && w.length > 1) || [];
function keywordScores(q) {
  const qw = new Set(words(q));
  return KB.map((k) => {
    const kw = words(k.text + " " + k.topic);
    const hits = kw.filter((w) => qw.has(w) || [...qw].some((x) => x.length > 3 && (w.startsWith(x) || x.startsWith(w)))).length;
    return qw.size ? Math.min(1, hits / (qw.size * 1.5)) : 0;
  });
}

async function retrieve(question, onStatus) {
  const extractor = await loadEmbedder(onStatus);
  let scores, method;
  if (extractor && kbVectors) {
    const q = (await extractor(question, { pooling: "mean", normalize: true })).tolist()[0];
    // Hybrid score: semantic similarity plus a small exact-keyword bonus.
    const kw = keywordScores(question);
    scores = kbVectors.map((v, j) => v.reduce((s, x, i) => s + x * q[i], 0) + 0.25 * kw[j]);
    method = "embeddings";
  } else {
    scores = keywordScores(question);
    method = "keywords";
  }
  const ranked = KB.map((k, i) => ({ ...k, score: scores[i] })).sort((a, b) => b.score - a.score);
  return { ranked, method };
}

// ---------------------------------------------------------------------------
// Optional generation with WebLLM
// ---------------------------------------------------------------------------
let enginePromise = null;
export function webgpuAvailable() { return !!navigator.gpu; }

function loadLLM(onProgress) {
  if (!enginePromise) {
    enginePromise = (async () => {
      const adapter = await navigator.gpu?.requestAdapter();
      if (!adapter) throw new Error("WebGPU adapter unavailable");
      const model = adapter.features.has("shader-f16") ? LLM_F16 : LLM_F32;
      const webllm = await import(WEBLLM_URL);
      return webllm.CreateMLCEngine(model, {
        initProgressCallback: (r) => onProgress?.(r.text || "Loading model…", r.progress ?? 0),
      });
    })().catch((e) => { enginePromise = null; throw e; });
  }
  return enginePromise;
}

async function generate(question, facts, onToken, onProgress) {
  const engine = await loadLLM(onProgress);
  const context = facts.map((f, i) => `[${i + 1}] ${f.text}`).join("\n");
  const messages = [
    { role: "system", content: `You answer questions about Jigyashu Saxena for visitors to his portfolio. Use ONLY the numbered facts. Reply in 2-4 short sentences in plain text. If the facts don't contain the answer, say you don't have that detail and suggest emailing ${EMAIL}. Never invent anything.` },
    { role: "user", content: `Facts:\n${context}\n\nQuestion: ${question}` },
  ];
  const stream = await engine.chat.completions.create({ messages, stream: true, temperature: 0.2, max_tokens: 220 });
  let text = "";
  for await (const chunk of stream) {
    text += chunk.choices?.[0]?.delta?.content || "";
    onToken(text);
  }
  return text.trim();
}

// ---------------------------------------------------------------------------
// Public API used by app.js
// ---------------------------------------------------------------------------
export function warmUp(onStatus) { return loadEmbedder(onStatus); }

export async function answer(question, { useLLM, onStatus, onToken, onProgress }) {
  const { ranked, method } = await retrieve(question, onStatus);
  const top = ranked.filter((r) => r.score >= (method === "embeddings" ? MIN_SCORE : 0.2)).slice(0, 3);
  if (!top.length) {
    return { text: `I don't have that detail. Email Jigyashu at ${EMAIL} and he'll answer directly.`, sources: [], method };
  }
  if (useLLM) {
    // Give the in-browser LLM 40 s after loading to start writing; otherwise
    // fall back to the retrieved facts so the visitor never waits forever.
    let started = false;
    const gen = generate(question, top, (t) => { started = true; onToken(t); }, onProgress);
    const timeout = new Promise((resolve) => {
      const check = setInterval(async () => {
        if (started) return clearInterval(check);
        if (enginePromise && (await Promise.race([enginePromise.then(() => true), Promise.resolve(false)]))) {
          clearInterval(check);
          setTimeout(() => { if (!started) resolve(null); }, 40000);
        }
      }, 1000);
    });
    const text = await Promise.race([gen, timeout]);
    if (text) return { text, sources: top, method, generated: true };
    return { text: top[0].text + "\n\n(The in-browser LLM was too slow on this device, so this answer comes straight from retrieval.)", sources: [top[0]], method };
  }
  // Retrieval-only: return the best fact, plus the runner-up if it's close.
  const picks = [top[0]];
  if (top[1] && top[1].score > top[0].score - 0.06) picks.push(top[1]);
  return { text: picks.map((p) => p.text).join("\n\n"), sources: picks, method };
}
