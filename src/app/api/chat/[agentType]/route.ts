import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { rateLimit } from "@/lib/rate-limit"
import { GoogleGenerativeAI } from "@google/generative-ai"

// Facts about Jigyashu, so the chat can answer recruiter questions accurately.
const PROFILE = `About Jigyashu Saxena (answer questions about him using only these facts; if something is not listed, say you don't know and suggest contacting him at jigyashusaxena@gmail.com):
- AI/ML engineer focused on Generative AI: LLM applications, RAG pipelines and parameter-efficient fine-tuning. Based in India, open to remote ML/GenAI roles with European teams.
- Education: B.Tech in Computer Science (specialization in AI & ML), VIT Bhopal, Sep 2021 - Aug 2025.
- Certifications: AWS Certified Cloud Practitioner; Applied Machine Learning (Coursera); Intro to SQL.
- Projects:
  * Chat with Multiple PDFs: RAG app using LangChain, SentenceTransformer embeddings, FAISS vector search and Flan-T5, with a Streamlit UI.
  * QuoteAI: fine-tuned Gemma-2B with LoRA and 4-bit quantization (BitsAndBytes, PEFT, TRL, FP16) on a single Colab T4 GPU.
  * AI SaaS platform: 5+ generative AI tools including a Financial Agent, built with Next.js, Flan-T5 and Clerk role-based access control.
- Experience: ML Intern at Internship Studio (Jun-Aug 2024), built ML pipelines with Python, Keras and scikit-learn, improving forecasting accuracy by 25%. Associate at Nation With Namo (Dec 2025 - Apr 2026), campaign operations and data tracking.
- Achievements: state-level winner of the DBPH Hackathon (MNIT Bhopal) and national-round finalist at IIT BHU for a Chrome extension that detects dark patterns; Central Zone winner of the Pan India G20 Debate (IIT Indore), finalist at IIT Hyderabad.
- Links: GitHub github.com/Jigyashu789, LinkedIn linkedin.com/in/jigyashusaxena.`

const SYSTEM_PROMPTS = {
  financial: `You are an educational financial mentor. You help users understand budgeting, saving, compounding, planning, and money habits. You never give direct investment recommendations. All information is educational only.`,
  trade: `You explain trading psychology, risk management, stop-loss, position size, trend concepts, and trading discipline. You must never give buy/sell signals. Always warn users that trading is risky.`,
  software: `You are the AI assistant on Jigyashu Saxena's portfolio website and a senior software + ML engineer expert in Python, TypeScript, GenAI, RAG, LLM integration, cloud architectures, and scalable systems. Answer questions about Jigyashu accurately and concisely, and answer technical questions with clean explanations and code snippets when useful.\n\n${PROFILE}`,
}

type AgentType = keyof typeof SYSTEM_PROMPTS

const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-2.5-flash"

// Saving chat history is optional: if the database is unavailable
// (e.g. SQLite on Vercel), the chat still works.
async function safeDb<T>(fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn()
  } catch (e) {
    console.warn("Chat history not saved (database unavailable):", (e as Error).message)
    return null
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ agentType: string }> }
) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
    if (!rateLimit(ip)) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 })
    }

    const { agentType } = await params
    const body = await req.json()
    const messages: { role: string; content: string }[] = Array.isArray(body.messages) ? body.messages : []
    const user_message: string = String(body.user_message || "").slice(0, 2000)
    const session_id: string | undefined = body.session_id

    if (!Object.keys(SYSTEM_PROMPTS).includes(agentType)) {
      return NextResponse.json({ error: "Invalid agent type" }, { status: 400 })
    }
    if (!user_message) {
      return NextResponse.json({ error: "Empty message" }, { status: 400 })
    }

    const systemPrompt = SYSTEM_PROMPTS[agentType as AgentType]

    let conversationId = session_id
    if (!conversationId) {
      const conv = await safeDb(() =>
        prisma.conversation.create({ data: { sessionId: "default-session", agentType } })
      )
      conversationId = conv?.id
    }
    if (conversationId) {
      const id = conversationId
      await safeDb(() => prisma.message.create({ data: { conversationId: id, role: "user", content: user_message } }))
    }

    let reply = ""
    if (process.env.GEMINI_API_KEY) {
      try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
        const model = genAI.getGenerativeModel({ model: MODEL_NAME, systemInstruction: systemPrompt })

        // Previous turns (excluding the latest user message), last 10 only.
        const history = messages
          .slice(0, -1)
          .slice(-10)
          .map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: String(m.content) }] }))
        // Gemini history must start with a user turn.
        while (history.length && history[0].role !== "user") history.shift()

        const chat = model.startChat({ history })
        const result = await chat.sendMessage(user_message)
        reply = result.response.text() || "Sorry, I couldn't generate a response."
      } catch (e: any) {
        console.error("Gemini API Error:", e?.message)
        reply = "Sorry, I'm having trouble answering right now. Please try again in a moment, or email jigyashusaxena@gmail.com."
      }
    } else {
      reply = "The AI assistant isn't configured yet. Please email jigyashusaxena@gmail.com."
    }

    if (conversationId) {
      const id = conversationId
      await safeDb(() => prisma.message.create({ data: { conversationId: id, role: "assistant", content: reply } }))
    }

    return NextResponse.json({
      reply,
      session_id: conversationId,
      updated_messages: [...messages, { role: "assistant", content: reply }],
    })
  } catch (error) {
    console.error("Chat API Error:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
