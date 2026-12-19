# Jigyashu Saxena — portfolio

Live at https://portfolio-jigs.vercel.app

A dependency-free static site (HTML, CSS, vanilla JS). No build step, no server, no API keys.

- `index.html`, `styles.css`, `app.js`: the site. Token-streaming hero with attention arcs, a project embedding map with case studies, a model card, timeline, writing, command palette (Ctrl/Cmd K) and four themes (Light, Dark, Green Tech, Ghost).
- `assistant.js`: the "Ask about my work" assistant, running fully in the visitor's browser with open-source models:
  - **Retrieval (always on):** [`Xenova/all-MiniLM-L6-v2`](https://huggingface.co/Xenova/all-MiniLM-L6-v2) via [Transformers.js](https://github.com/huggingface/transformers.js) embeds the question and a small knowledge base and returns the closest facts by cosine similarity. Falls back to keyword search if the model can't load.
  - **Generation (opt-in):** `Qwen2.5-0.5B-Instruct` via [WebLLM](https://github.com/mlc-ai/web-llm) runs on the visitor's GPU (WebGPU) and writes an answer from the retrieved facts only.

## Deploy

Vercel picks it up automatically on every push to `main` (`vercel.json` sets the framework to none, with no build command).

## Edit content

Page content lives in `index.html` and the `PROJECTS` array in `app.js`. The facts the assistant can use live in the `KB` array in `assistant.js`; keep them in sync with the page.

The previous Next.js version is on the `legacy-nextjs` branch.
