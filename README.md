# Jigyashu Saxena — portfolio

A dependency-free portfolio: static HTML/CSS/JS plus one Vercel serverless function for the AI assistant.

- `index.html`, `styles.css`, `app.js` — the site. The hero streams a short bio token by token, the way an LLM decodes.
- `api/chat.js` — resume-grounded assistant using the Gemini REST API.

## Deploy on Vercel

1. Import this repo in Vercel (framework preset: **Other**, no build command).
2. Add the environment variable `GEMINI_API_KEY` (get one at aistudio.google.com/app/apikey).
3. Optional: `GEMINI_MODEL` to change the model (default `gemini-2.5-flash`).

## Edit content

Bio, projects and timeline live in `index.html`. Facts the assistant may use live in the `PROFILE` string in `api/chat.js`; keep the two in sync.
