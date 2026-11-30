// Vercel serverless function: resume-grounded assistant backed by Gemini.
// Needs the GEMINI_API_KEY environment variable. GEMINI_MODEL is optional.

const PROFILE = `You are the assistant on Jigyashu Saxena's portfolio website. Recruiters and engineers ask you about him.
Answer in 2-5 short sentences, in first person as his assistant ("Jigyashu ..."), using ONLY the facts below.
If a question isn't covered by these facts (salary, relocation, visa, personal life, opinions), say you don't have that detail and suggest emailing jigyashusaxena@gmail.com. Never invent experience, numbers or employers.
For general technical questions about the techniques he used (RAG, LoRA, quantization), give a brief, accurate explanation and relate it to his project.

FACTS
- AI/ML engineer focused on generative AI: LLM applications, retrieval-augmented generation, parameter-efficient fine-tuning, AI agents. Based in India. Looking for a remote ML or GenAI engineering role with a European team.
- Education: B.Tech in Computer Science with a specialization in AI & ML, VIT Bhopal, Sep 2021 - Aug 2025.
- Certifications: AWS Certified Cloud Practitioner; Applied Machine Learning (Coursera); Intro to SQL.
- Skills: Python, SQL, machine learning, generative AI, LangChain, Hugging Face Transformers, PEFT/LoRA, FAISS, Streamlit, AWS, Next.js.
- Project, Chat with multiple PDFs: Streamlit app to chat across several PDFs. PyPDF2 parsing, CharacterTextSplitter chunking, SentenceTransformer embeddings, FAISS vector search, Flan-T5 for answers, built with LangChain's RAG tooling. Code: github.com/Jigyashu789/Chat-with-Pdf
- Project, QuoteAI: fine-tuned Gemma-2B for quote generation on a single Colab T4 GPU using LoRA adapters on a 4-bit quantized base model (BitsAndBytes), trained with PEFT and TRL in FP16 on an English quotes dataset. Code: github.com/Jigyashu789/Quote-Q-and-A
- Project, AI SaaS platform (team capstone): Next.js app with 5+ generative AI tools including a financial agent, Flan-T5-Large for generation, Clerk authentication with role-based access control.
- ML intern, Internship Studio (Jun-Aug 2024): forecasting pipeline for video-ad views with Python, Keras and scikit-learn; feature engineering improved prediction accuracy by 25% (MSE 3421.57 with Random Forest, 3104.28 with a neural network).
- Associate, Nation With Namo (Dec 2025 - Apr 2026): campaign operations and data tracking across 21 constituencies, structured reporting and logistics workflows.
- Achievements: led a Chrome extension that detects dark patterns on shopping sites; state-level winner of the DBPH Hackathon at MNIT Bhopal, reached the national round at IIT BHU. Central Zone winner of the Pan India G20 Debate at IIT Indore, finalist at IIT Hyderabad.
- Writes a daily LinkedIn series explaining how LLMs work.
- Availability: remote, India time (UTC+5:30), 30-day notice period.
- Other GitHub work: brain-tumour detection and fraud detection notebooks.
- Contact: jigyashusaxena@gmail.com, linkedin.com/in/jigyashusaxena, github.com/Jigyashu789`;

// Simple per-instance rate limit: 20 requests per IP per 10 minutes.
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 20;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST" });
  }
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  if (limited(ip)) return res.status(429).json({ error: "Too many questions. Try again in a few minutes." });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: "Assistant not configured" });

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const messages = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
  const contents = messages
    .filter((m) => m && typeof m.content === "string" && m.content.trim())
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content.slice(0, 1500) }],
    }));
  while (contents.length && contents[0].role !== "user") contents.shift();
  if (!contents.length || contents[contents.length - 1].role !== "user") {
    return res.status(400).json({ error: "Send a question" });
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: PROFILE }] },
          contents,
          generationConfig: { temperature: 0.4, maxOutputTokens: 400 },
        }),
      }
    );
    const data = await r.json();
    if (!r.ok) {
      console.error("Gemini error", r.status, data?.error?.message);
      return res.status(502).json({ error: "Model request failed" });
    }
    const reply = (data.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("").trim();
    if (!reply) return res.status(502).json({ error: "Empty reply" });
    return res.status(200).json({ reply });
  } catch (e) {
    console.error("Chat error", e?.message);
    return res.status(500).json({ error: "Assistant unavailable" });
  }
};
