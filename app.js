document.documentElement.classList.add("js");
const $ = (s, el = document) => el.querySelector(s);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ======================================================================
   Data
   ====================================================================== */
const COLORS = { retrieval: "var(--cobalt)", training: "var(--amber)", product: "var(--teal)", classic: "var(--rose)" };

const PROJECTS = [
  {
    id: "legal", title: "Indian Legal Copilot", kind: "Verifiable RAG, live", group: "retrieval", live: "https://indian-legal-copilot.streamlit.app",
    x: 215, y: 150, sum: "Cited answers on India's new criminal laws: 92.5% Hit@1, 95% of out-of-scope questions refused.",
    problem: "India replaced the IPC, CrPC and Evidence Act with the BNS, BNSS and BSA in 2024. People still search with old section numbers, and a general chatbot will confidently invent sections that don't exist.",
    approach: [
      "Split the BNS, BNSS, BSA and the Constitution into 1,688 section-level chunks, so every answer can point to an exact section.",
      "Hybrid retrieval: BM25 keyword search plus dense embeddings (bge-small), merged with reciprocal rank fusion and re-ranked by a cross-encoder.",
      "A router maps old IPC/CrPC references to their new sections, and a citation validator rejects answers that cite something the retriever didn't return.",
      "A calibrated refusal threshold: when the evidence is weak, it says so instead of guessing.",
      "Hindi and Hinglish queries, an FIR document converter, FastAPI endpoints, a 5-tool MCP server, a fully local Ollama mode and a CI quality gate.",
    ],
    result: "92.5% Hit@1 and 100% Hit@5 (MRR 0.954) on a 113-question test set, up from 48.4% Hit@1 with BM25 alone. 95% of out-of-scope questions are declined while only 1.9% of answerable ones are wrongly refused.",
    arch: [["Question", "EN / Hindi"], ["Router", "IPC to BNS"], ["Hybrid search", "BM25 + bge"], ["Re-rank", "cross-encoder"], ["Cited answer", "validated"]],
    stack: "Python, PyTorch, sentence-transformers, BM25, FastAPI, Docker, MCP, Streamlit",
    links: [["Open live demo", "https://indian-legal-copilot.streamlit.app"], ["View code on GitHub", "https://github.com/Jigyashu789/indian-legal-copilot"]],
    related: ["rag", "gridpulse"],
  },
  {
    id: "gridpulse", title: "GridPulse", kind: "Forecasting product, live", group: "product", live: "https://gridpulse-ev.vercel.app",
    x: 315, y: 355, sum: "Day-ahead power prices for 15 European markets and an EV-fleet charging planner: 27.6% lower energy cost.",
    problem: "Electricity prices swing hour by hour. EV fleets and depots that charge at the wrong time pay far more than they need to, and they need a forecast they can trust, not just a single number.",
    approach: [
      "A daily GitHub Actions pipeline pulls live price and weather data for 15 European day-ahead markets and retrains quantile gradient-boosting models (P10 / P50 / P90) when they go stale.",
      "60-day rolling-origin backtests against naive baselines, plus conformal calibration so the P10 to P90 band actually covers about 80% of outcomes.",
      "An EV fleet charging planner solved as a min-cost flow under depot grid limits.",
      "An LLM assistant that turns plain-language requests into tool calls, an MCP server for AI agents, and live drift monitoring.",
    ],
    result: "Up to 34% lower forecast error (MAE) than the best naive baseline across all 15 markets. Conformal calibration lifted interval coverage from 43.5% to 78.3%. Scheduling flexible load on the forecast saved EUR 15.6K over 60 days (27.6% lower cost), capturing 90.4% of the perfect-foresight saving.",
    arch: [["Prices + weather", "15 markets"], ["Daily retrain", "GitHub Actions"], ["Quantile GBM", "P10/P50/P90"], ["Conformal", "calibration"], ["Charging plan", "min-cost flow"]],
    stack: "Python, scikit-learn, FastAPI, GitHub Actions, LLM tool calling, MCP, Vercel",
    links: [["Open live demo", "https://gridpulse-ev.vercel.app"], ["View code on GitHub", "https://github.com/Jigyashu789/gridpulse"]],
    related: ["legal", "forecast"],
  },
  {
    id: "dark", title: "Dark Pattern Buster", kind: "NLP product, live (hackathon winner)", group: "product", live: "https://dark-pattern-buster.vercel.app",
    x: 120, y: 330, sum: "Web app, API and Chrome extension that flag manipulative shopping-site design: 96.8% accuracy.",
    problem: "Shopping sites use tricks like fake countdown timers, false scarcity and confirmshaming to push people into purchases they didn't intend.",
    approach: [
      "Rebuilt our national-level hackathon project into a deployed product: a web app, a REST API and a Chrome extension.",
      "A two-stage NLP classifier (TF-IDF word and character n-grams with logistic regression) trained on 2,646 labelled strings and selected by 5-fold cross-validation.",
      "Ported model inference to JavaScript and parity-tested it against scikit-learn (max error 3e-5), so the same model runs on-device in the extension with no server.",
      "Vercel serverless functions serve the API, with an SSRF-protected URL scanner.",
    ],
    result: "96.8% accuracy for detection and 0.823 macro-F1 across 7 categories, up from 95.1% and 0.794. The original version won the state round of the DBPH Hackathon at MNIT Bhopal and reached the national round at IIT BHU.",
    arch: [["Web page", "shopping site"], ["Extension", "content script"], ["Classifier", "TF-IDF + LR"], ["On-device", "JS inference"], ["Highlight", "in-page"]],
    stack: "Python, scikit-learn, NLP, JavaScript, Node.js, Chrome Extensions API, Vercel",
    links: [["Open live demo", "https://dark-pattern-buster.vercel.app"], ["View code on GitHub", "https://github.com/Jigyashu789/team-all-n-beyond-dbph-hackathon-submission"]],
    related: ["saas", "legal"],
  },
  {
    id: "quote", title: "QuoteAI", kind: "QLoRA fine-tuning", group: "training", colab: true,
    x: 395, y: 105, sum: "Fine-tuned Gemma-2B with QLoRA on a free T4: under 1% of parameters trained in about 2 GB of VRAM.",
    problem: "Fully fine-tuning even a 2-billion-parameter model needs far more GPU memory than a free Colab T4 has.",
    approach: [
      "Load Gemma-2B in 4-bit NF4 precision with bitsandbytes, cutting the memory needed for the frozen weights to a fraction.",
      "Attach LoRA adapters (rank 8) to the attention and MLP layers with PEFT, so under 1% of parameters are trained.",
      "Supervised fine-tuning with TRL's SFTTrainer: FP16 mixed precision, a cosine learning-rate schedule and paged 8-bit AdamW.",
      "Compare held-out loss before and after training.",
    ],
    result: "A quote-generating model trained end to end in about 2 GB of VRAM on one free T4 GPU, showing the full workflow for adapting an open model on a tight budget.",
    arch: [["Gemma-2B", "base model"], ["4-bit NF4", "bitsandbytes"], ["LoRA r=8", "PEFT"], ["SFT", "TRL, FP16"], ["Generate", "quotes"]],
    stack: "Python, PyTorch, Hugging Face Transformers, PEFT, TRL, bitsandbytes",
    links: [["Run in Colab", "https://colab.research.google.com/github/Jigyashu789/Quote-Q-and-A/blob/main/QuoteQandA.ipynb"], ["View code on GitHub", "https://github.com/Jigyashu789/Quote-Q-and-A"]],
    related: ["rag"],
  },
  {
    id: "rag", title: "Chat with multiple PDFs", kind: "Retrieval-augmented generation", group: "retrieval",
    x: 140, y: 95, sum: "Ask questions across several PDFs; answers are grounded in retrieved passages.",
    problem: "Language models answer from what they memorised during training, so they can't answer questions about your own documents, and they make things up when they try.",
    approach: [
      "Parse each PDF with PyPDF2 and split the text into chunks with LangChain's CharacterTextSplitter, small enough to retrieve precisely.",
      "Embed every chunk with a SentenceTransformer model and index the vectors in FAISS for fast similarity search.",
      "At question time, embed the query, pull the top-k most similar chunks and pass them to Flan-T5 as context.",
      "Wrap it in a Streamlit app so anyone can upload files and chat without touching code.",
    ],
    result: "Answers cite the content of the uploaded PDFs instead of the model's memory, and new documents are searchable as soon as they're indexed, with no retraining.",
    arch: [["PDFs", "PyPDF2"], ["Chunks", "TextSplitter"], ["Embeddings", "SentenceTransformer"], ["Vector index", "FAISS"], ["Answer", "Flan-T5"]],
    stack: "Python, LangChain, FAISS, SentenceTransformers, Hugging Face Transformers, Streamlit",
    links: [["View code on GitHub", "https://github.com/Jigyashu789/Chat-with-Pdf"]],
    related: ["legal", "quote"],
  },
  {
    id: "saas", title: "AI SaaS platform", kind: "Agents in a product", group: "product",
    x: 235, y: 245, sum: "Five generative tools and a financial agent behind sign-in and role-based access.",
    problem: "A model in a notebook isn't a product. Users need sign-in, permissions and one place to reach several AI tools.",
    approach: [
      "Built a Next.js web app that bundles five generative tools, including a financial agent for automated insights.",
      "Used Google's Flan-T5-Large for text generation, query answering and data retrieval.",
      "Added Clerk authentication with role-based access control, so each user only reaches the tools they're allowed to.",
    ],
    result: "A working multi-tool AI app with secure sign-in, built as a team capstone project.",
    arch: [["User", "browser"], ["Next.js app", "UI + API"], ["Clerk", "auth, RBAC"], ["AI tools", "5 + agent"], ["Flan-T5", "generation"]],
    stack: "Next.js, TypeScript, Flan-T5-Large, Clerk",
    links: [["View code on GitHub", "https://github.com/Jigyashu789/Capstone-project-Ai-Saas"]],
    related: ["rag", "dark"],
  },
  {
    id: "forecast", title: "Ad-view forecasting", kind: "Internship, Internship Studio", group: "classic",
    x: 480, y: 290, sum: "Predicting video-ad views; feature engineering lifted accuracy by 25%.",
    problem: "Predict how many views a video ad will get.",
    approach: [
      "Built the pipeline in Python with scikit-learn and Keras, following the internship's structured curriculum.",
      "Engineered features and tuned models, comparing a Random Forest with an artificial neural network.",
    ],
    result: "Prediction accuracy improved by 25%. Mean squared error: 3421.57 with Random Forest and 3104.28 with the neural network.",
    arch: [["Ad data", "features"], ["Features", "engineering"], ["Models", "RF vs ANN"], ["Forecast", "views"]],
    stack: "Python, scikit-learn, Keras, pandas",
    links: [],
    related: ["brain", "fraud", "gridpulse"],
  },
  {
    id: "brain", title: "Brain tumour detection", kind: "Computer vision", group: "classic",
    x: 535, y: 185, sum: "Machine-learning notebook for detecting brain tumours.",
    problem: "Detect brain tumours with machine learning.",
    approach: ["A Jupyter notebook exploring a machine-learning approach to brain-tumour detection."],
    result: "Code and notebook are on GitHub.",
    arch: null, stack: "Python, Jupyter",
    links: [["View code on GitHub", "https://github.com/Jigyashu789/Brain-Tumor-Detection"]],
    related: ["forecast"],
  },
  {
    id: "fraud", title: "Fraud detection", kind: "Classification", group: "classic",
    x: 545, y: 365, sum: "Machine-learning notebook for detecting fraud.",
    problem: "Detect fraud with a classification model.",
    approach: ["A Jupyter notebook building a classifier to detect fraud."],
    result: "Code and notebook are on GitHub.",
    arch: null, stack: "Python, Jupyter",
    links: [["View code on GitHub", "https://github.com/Jigyashu789/Fraud-Detection"]],
    related: ["forecast"],
  },
];

/* ======================================================================
   Theme, toast, copy
   ====================================================================== */
const THEMES = ["light", "dark", "green", "ghost"];
const THEME_NAMES = { light: "Light", dark: "Dark", green: "Green Tech", ghost: "Ghost" };
const THEME_COLOR = { light: "#EEF1F6", dark: "#0F1830", green: "#030D08", ghost: "#07050A" };
const themeBtns = [...document.querySelectorAll("[data-theme-opt]")];
function currentTheme() { const t = document.documentElement.dataset.theme; return THEMES.includes(t) ? t : "light"; }
function syncThemeLabel() {
  const t = currentTheme();
  themeBtns.forEach((b) => b.setAttribute("aria-checked", b.dataset.themeOpt === t));
  $('meta[name="theme-color"]').content = THEME_COLOR[t];
}
function setTheme(next, announce) {
  if (!THEMES.includes(next) || next === currentTheme()) return;
  const apply = () => { document.documentElement.dataset.theme = next; syncThemeLabel(); };
  if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply); else apply();
  try { localStorage.setItem("theme", next); } catch (e) {}
  if (announce) toast(`${THEME_NAMES[next]} theme`);
}
function toggleTheme() { setTheme(THEMES[(THEMES.indexOf(currentTheme()) + 1) % THEMES.length], true); }
themeBtns.forEach((b, i) => {
  b.addEventListener("click", () => setTheme(b.dataset.themeOpt));
  b.addEventListener("keydown", (e) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = themeBtns[(i + d + themeBtns.length) % themeBtns.length];
    n.focus(); setTheme(n.dataset.themeOpt);
  });
});
syncThemeLabel();

const toastEl = $("#toast");
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
}
async function copyEmail() {
  try { await navigator.clipboard.writeText("jigyashusaxena@gmail.com"); toast("Email copied"); }
  catch (e) { toast("Couldn't copy. The address is jigyashusaxena@gmail.com"); }
}
$("#copy-mail").addEventListener("click", copyEmail);

/* ======================================================================
   Hero: token stream + attention arcs
   ====================================================================== */
// Rough BPE-style split: leading space stays on the word, long words split.
function tokenize(text) {
  const words = text.match(/ ?[A-Za-z]+|[0-9]+| ?[^\sA-Za-z0-9]|\s+/g) || [];
  const out = [];
  words.forEach((p, w) => {
    const word = p.trimStart();
    if (word.length > 7 && /^[A-Za-z]+$/.test(word)) {
      const lead = p.slice(0, p.length - word.length);
      let rest = word, first = true;
      while (rest) {
        const n = rest.length > 7 ? (rest.length % 2 ? 4 : 5) : rest.length;
        out.push({ t: (first ? lead : "") + rest.slice(0, n), w, word });
        rest = rest.slice(n); first = false;
      }
    } else out.push({ t: p, w, word });
  });
  return out;
}

// Hand-written "heads": words that should attend to each other.
const HEADS = [
  ["jigyashu", "saxena", "he", "engineer"],
  ["llm", "rag", "legal", "assistant", "genai", "ml", "ai"],
  ["ships", "products", "assistant", "forecaster", "detector", "live"],
  ["energy", "price", "forecaster"],
  ["graduated", "computer", "science", "vit", "2025"],
  ["looking", "remote", "role", "ml", "genai"],
];
const stream = $("#stream");
const attnSvg = $("#attn");
const answer = $("#stream-fallback").textContent.trim().replace(/\s+/g, " ");
const tokens = tokenize(answer);
let timer = null;

function render(upTo, caret) {
  stream.textContent = "";
  for (let i = 0; i < upTo; i++) {
    const s = document.createElement("span");
    s.className = "tok";
    s.textContent = tokens[i].t;
    s.dataset.i = i;
    stream.appendChild(s);
  }
  if (caret) { const c = document.createElement("span"); c.className = "caret"; stream.appendChild(c); }
  $("#tok-count").textContent = `${upTo} tokens`;
}

function play() {
  clearTimeout(timer);
  clearAttention();
  stream.classList.remove("settled");
  $(".hero").classList.remove("settled-ready");
  if (reduceMotion) { render(tokens.length, false); settle(); return; }
  let i = 0;
  const step = () => {
    render(++i, i < tokens.length);
    if (i < tokens.length) timer = setTimeout(step, 34 + Math.random() * 52);
    else timer = setTimeout(settle, 1600);
  };
  timer = setTimeout(step, 450);
}
function settle() { stream.classList.add("settled"); $(".hero").classList.add("settled-ready"); }

function weights(qi) {
  const q = tokens[qi].word.toLowerCase();
  return tokens.map((k, ki) => {
    if (ki === qi || !/[a-z0-9]/i.test(k.word)) return 0;
    const kw = k.word.toLowerCase();
    let s = 0;
    for (const h of HEADS) if (h.includes(q) && h.includes(kw)) s = Math.max(s, 1);
    if (k.w === tokens[qi].w) s = Math.max(s, 0.9);           // same word, other sub-word
    if (ki < qi) s = Math.max(s, 0.18 * Math.exp(-(qi - ki) / 4)); // recency
    return s;
  });
}
function clearAttention() {
  attnSvg.innerHTML = "";
  stream.classList.remove("focusing");
  stream.querySelectorAll(".q,.k").forEach((e) => e.classList.remove("q", "k"));
}
function showAttention(el) {
  clearAttention();
  const qi = +el.dataset.i;
  const w = weights(qi);
  const box = stream.getBoundingClientRect();
  attnSvg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
  const center = (e) => { const r = e.getBoundingClientRect(); return [r.left - box.left + r.width / 2, r.top - box.top + 4]; };
  const [qx, qy] = center(el);
  stream.classList.add("focusing");
  el.classList.add("q");
  const spans = stream.querySelectorAll(".tok");
  w.forEach((v, ki) => {
    if (v < 0.08 || !spans[ki]) return;
    if (v > 0.3) spans[ki].classList.add("k");
    const [kx, ky] = center(spans[ki]);
    const lift = Math.min(90, 24 + Math.abs(kx - qx) * 0.18 + Math.abs(ky - qy) * 0.2);
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", `M${qx},${qy} C${qx},${qy - lift} ${kx},${ky - lift} ${kx},${ky}`);
    p.setAttribute("stroke-width", (0.75 + v * 2.6).toFixed(2));
    p.setAttribute("stroke-opacity", (0.18 + v * 0.62).toFixed(2));
    attnSvg.appendChild(p);
  });
}
stream.addEventListener("pointerover", (e) => {
  if (!stream.classList.contains("settled")) return;
  const t = e.target.closest(".tok");
  if (t && /[a-z0-9]/i.test(t.textContent)) showAttention(t);
});
stream.addEventListener("pointerleave", clearAttention);
stream.setAttribute("aria-label", answer);
$("#replay").addEventListener("click", play);
play();

/* ======================================================================
   Work: embedding map + list
   ====================================================================== */
const svgNS = "http://www.w3.org/2000/svg";
const map = $("#map");
const mapFig = $(".map");
function el(name, attrs, parent) {
  const n = document.createElementNS(svgNS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
}
function drawMap() {
  const g = el("g", { class: "grid" }, map);
  for (let x = 50; x < 600; x += 50) el("line", { x1: x, y1: 0, x2: x, y2: 420 }, g);
  for (let y = 50; y < 420; y += 50) el("line", { x1: 0, y1: y, x2: 600, y2: y }, g);
  el("text", { x: 12, y: 410, class: "axis" }, map).textContent = "dim 1";
  el("text", { x: 12, y: 20, class: "axis" }, map).textContent = "dim 2";

  // Faint background "corpus" points, seeded so they never move.
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 90; i++) el("circle", { cx: 20 + rnd() * 560, cy: 20 + rnd() * 380, r: 1.6, class: "noise" }, map);

  // Soft cluster hulls.
  const hulls = { retrieval: [178, 122, 78], training: [395, 105, 58], product: [225, 295, 135], classic: [515, 280, 100] };
  for (const k in hulls) {
    const [cx, cy, r] = hulls[k];
    el("ellipse", { cx, cy, rx: r, ry: r * 0.72, class: "cluster", fill: COLORS[k], stroke: COLORS[k] }, map);
  }

  const lines = el("g", {}, map);
  PROJECTS.forEach((p) => p.related.forEach((r) => {
    const q = PROJECTS.find((x) => x.id === r);
    if (q && p.id < q.id) el("line", { x1: p.x, y1: p.y, x2: q.x, y2: q.y, class: "link-line", "data-a": p.id, "data-b": q.id }, lines);
  }));

  PROJECTS.forEach((p) => {
    const g = el("g", { class: "pt", tabindex: "0", role: "button", "aria-label": `${p.title}: open case study`, "data-id": p.id }, map);
    el("circle", { cx: p.x, cy: p.y, r: 15, class: "halo", stroke: COLORS[p.group] }, g);
    if (p.live) el("circle", { cx: p.x, cy: p.y, r: 11, class: "live-ring", stroke: COLORS[p.group] }, g);
    el("circle", { cx: p.x, cy: p.y, r: 7, class: "core", fill: COLORS[p.group] }, g);
    const left = p.x > 450;
    el("text", { x: left ? p.x - 14 : p.x + 14, y: p.y + 4.5, "text-anchor": left ? "end" : "start" }, g).textContent = p.title;
    g.addEventListener("click", () => openCase(p.id));
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openCase(p.id); } });
    g.addEventListener("pointerenter", () => highlight(p.id));
    g.addEventListener("focus", () => highlight(p.id));
    g.addEventListener("pointerleave", () => highlight(null));
    g.addEventListener("blur", () => highlight(null));
  });
}
function highlight(id) {
  map.querySelectorAll(".pt").forEach((n) => n.classList.toggle("active", n.dataset.id === id));
  map.querySelectorAll(".link-line").forEach((l) => l.classList.toggle("on", !!id && (l.dataset.a === id || l.dataset.b === id)));
  document.querySelectorAll("#project-list button").forEach((b) => b.classList.toggle("active", b.dataset.id === id));
}
function drawList() {
  const list = $("#project-list");
  PROJECTS.forEach((p) => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button"; b.dataset.id = p.id; b.style.setProperty("--c", COLORS[p.group]);
    b.innerHTML = `<span class="p-title"></span><span class="p-sum"></span>`;
    b.querySelector(".p-title").textContent = p.title;
    if (p.live) b.querySelector(".p-title").insertAdjacentHTML("beforeend", ` <span class="live-tag"><i></i>Live</span>`);
    b.querySelector(".p-sum").textContent = p.sum;
    b.addEventListener("click", () => openCase(p.id));
    b.addEventListener("pointerenter", () => highlight(p.id));
    b.addEventListener("pointerleave", () => highlight(null));
    b.addEventListener("focus", () => highlight(p.id));
    b.addEventListener("blur", () => highlight(null));
    li.appendChild(b); list.appendChild(li);
  });
}
drawMap();
drawList();

/* ======================================================================
   Case study dialog
   ====================================================================== */
const dlg = $("#case");
function archSvg(nodes, color) {
  const w = 138, h = 54, gap = 30, pad = 6;
  const width = pad * 2 + nodes.length * w + (nodes.length - 1) * gap;
  let s = `<svg viewBox="0 0 ${width} ${h + pad * 2}" role="img" aria-label="Architecture: ${nodes.map((n) => n[0]).join(", then ")}" style="--c:${color}">`;
  nodes.forEach((n, i) => {
    const x = pad + i * (w + gap), y = pad;
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" class="${i === nodes.length - 1 ? "hl" : ""}"/>`;
    s += `<text x="${x + w / 2}" y="${y + 23}" text-anchor="middle">${n[0]}</text>`;
    s += `<text x="${x + w / 2}" y="${y + 40}" text-anchor="middle" class="sub">${n[1]}</text>`;
    if (i < nodes.length - 1) {
      const ax = x + w + 4, bx = x + w + gap - 6, ay = y + h / 2;
      s += `<path class="edge" d="M${ax},${ay} L${bx},${ay}"/><path class="head" d="M${bx + 2},${ay} l-6,-4 v8 z"/>`;
    }
  });
  return s + "</svg>";
}
function esc(t) { const d = document.createElement("div"); d.textContent = t; return d.innerHTML; }
let lastFocus = null;
function openCase(id) {
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) return;
  lastFocus = document.activeElement;
  $("#case-kind").innerHTML = (p.live ? `<span class="live-tag"><i></i>Live</span> ` : "") + esc(p.kind);
  $("#case-title").textContent = p.title;
  let html = `<h3>The problem</h3><p>${esc(p.problem)}</p>`;
  html += `<h3>What I built</h3><ul>${p.approach.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>`;
  if (p.arch) html += `<h3>Architecture</h3><div class="arch">${archSvg(p.arch, COLORS[p.group])}</div>`;
  html += `<h3>Result</h3><p>${esc(p.result)}</p>`;
  html += `<h3>Stack</h3><p class="stack">${esc(p.stack)}</p>`;
  if (p.links.length) html += `<div class="case-links">${p.links.map(([t, u], i) => `<a class="btn${i === 0 ? " primary" : ""}" href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join("")}</div>`;
  $("#case-body").innerHTML = html;
  dlg.showModal();
  dlg.scrollTop = 0;
  history.replaceState(null, "", `#project-${id}`);
}
function closeCase() { dlg.close(); }
dlg.addEventListener("close", () => {
  history.replaceState(null, "", "#work");
  if (lastFocus) lastFocus.focus();
});
$("#case-close").addEventListener("click", closeCase);
document.querySelectorAll("[data-case]").forEach((b) => b.addEventListener("click", () => openCase(b.dataset.case)));
dlg.addEventListener("click", (e) => { if (e.target === dlg) closeCase(); });
if (location.hash.startsWith("#project-")) openCase(location.hash.slice(9));

/* ======================================================================
   Command palette
   ====================================================================== */
const palette = $("#palette");
const pInput = $("#palette-input");
const pList = $("#palette-list");
const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
$("#kbd-hint").textContent = isMac ? "⌘ K" : "Ctrl K";
const COMMANDS = [
  { label: "Live projects", hint: "Section", run: () => go("#live") },
  { label: "Work", hint: "Section", run: () => go("#work") },
  { label: "Model card", hint: "Section", run: () => go("#model-card") },
  { label: "How I got here", hint: "Section", run: () => go("#path") },
  { label: "Writing", hint: "Section", run: () => go("#writing") },
  { label: "Ask the AI assistant", hint: "Section", run: () => { go("#ask"); setTimeout(() => $("#q").focus({ preventScroll: true }), 400); } },
  { label: "Contact", hint: "Section", run: () => go("#contact") },
  ...PROJECTS.map((p) => ({ label: p.title, hint: "Case study", run: () => openCase(p.id) })),
  { label: "Download resume", hint: "Opens Google Drive", run: () => window.open("https://drive.google.com/file/d/1XKHQeWyywIQPB4CAOBnjzyPau3JKIYk9/view", "_blank", "noopener") },
  { label: "Copy email address", hint: "Action", run: copyEmail },
  { label: "Switch theme (cycle)", hint: "Action", run: toggleTheme },
  ...THEMES.map((t) => ({ label: `${THEME_NAMES[t]} theme`, hint: "Theme", run: () => setTheme(t, true) })),
  { label: "GitHub", hint: "Opens github.com", run: () => window.open("https://github.com/Jigyashu789", "_blank", "noopener") },
  { label: "LinkedIn", hint: "Opens linkedin.com", run: () => window.open("https://www.linkedin.com/in/jigyashusaxena", "_blank", "noopener") },
];
let filtered = COMMANDS, sel = 0;
function go(hash) { $(hash).scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }); }
function renderPalette() {
  const q = pInput.value.trim().toLowerCase();
  filtered = COMMANDS.filter((c) => !q || c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
  sel = Math.min(sel, Math.max(0, filtered.length - 1));
  pList.innerHTML = "";
  if (!filtered.length) { pList.innerHTML = `<li class="empty">No matches. Try "project" or "contact".</li>`; return; }
  filtered.forEach((c, i) => {
    const li = document.createElement("li");
    li.role = "option"; li.id = `cmd-${i}`; li.setAttribute("aria-selected", i === sel);
    li.innerHTML = `<span></span><small></small>`;
    li.firstChild.textContent = c.label; li.lastChild.textContent = c.hint;
    li.addEventListener("click", () => runCmd(i));
    li.addEventListener("pointermove", () => { if (sel !== i) { sel = i; renderPalette(); } });
    pList.appendChild(li);
  });
  pInput.setAttribute("aria-activedescendant", `cmd-${sel}`);
}
function openPalette() { if (dlg.open) dlg.close(); pInput.value = ""; sel = 0; renderPalette(); palette.showModal(); pInput.focus(); }
function runCmd(i) { const c = filtered[i]; palette.close(); if (c) c.run(); }
pInput.addEventListener("input", () => { sel = 0; renderPalette(); });
pInput.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % Math.max(1, filtered.length); renderPalette(); }
  else if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + filtered.length) % Math.max(1, filtered.length); renderPalette(); }
  else if (e.key === "Enter") { e.preventDefault(); runCmd(sel); }
});
palette.addEventListener("click", (e) => { if (e.target === palette) palette.close(); });
$("#open-palette").addEventListener("click", openPalette);
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); palette.open ? palette.close() : openPalette(); }
});

/* ======================================================================
   Active nav link
   ====================================================================== */
const navLinks = [...document.querySelectorAll(".top nav a")];
const io = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    navLinks.forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("href") === `#${en.target.id}`));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("main section[id]").forEach((s) => io.observe(s));

/* ======================================================================
   Ask: in-browser assistant (open-source models, no API key)
   ====================================================================== */
const log = $("#log"), form = $("#ask-form"), input = $("#q"), sendBtn = form.querySelector("button");
const useLLM = $("#use-llm"), note = $("#engine-note"), bar = $("#llm-progress");
let assistant = null;
const getAssistant = () => (assistant ||= import("/assistant.js"));

if (!navigator.gpu) {
  useLLM.disabled = true;
  note.textContent = "Your browser doesn't support WebGPU, so answers come straight from retrieval. Recent Chrome or Edge on a laptop can run the in-browser LLM.";
}
// Start loading the small embedding model when the visitor gets near the section.
new IntersectionObserver((es, obs) => {
  if (es.some((e) => e.isIntersecting)) { obs.disconnect(); getAssistant().then((m) => m.warmUp()).catch(() => {}); }
}, { rootMargin: "300px" }).observe($("#ask"));

function addMessage(role, text) {
  const li = document.createElement("li");
  li.className = `msg ${role}`;
  li.innerHTML = `<span class="role"></span><p></p>`;
  li.firstChild.textContent = role === "user" ? "you" : "assistant";
  li.children[1].textContent = text;
  log.appendChild(li);
  log.scrollTop = log.scrollHeight;
  return li;
}
function showSources(li, sources, method, generated) {
  if (!sources.length) return;
  const d = document.createElement("div");
  d.className = "sources";
  const how = generated ? "Qwen2.5-0.5B, from" : method === "embeddings" ? "Retrieved by MiniLM" : "Keyword match";
  d.innerHTML = `<span></span>` + sources.map(() => "<span></span>").join("");
  d.children[0].textContent = how;
  sources.forEach((s, i) => { d.children[i + 1].textContent = method === "embeddings" ? `${s.topic} ${s.score.toFixed(2)}` : s.topic; });
  li.appendChild(d);
}
async function ask(question) {
  question = question.trim();
  if (!question || sendBtn.disabled) return;
  addMessage("user", question);
  input.value = "";
  sendBtn.disabled = true;
  const li = addMessage("assistant", "Searching…");
  li.classList.add("status");
  const out = li.children[1];
  try {
    const m = await getAssistant();
    const res = await m.answer(question, {
      useLLM: useLLM.checked,
      onStatus: (t) => { out.textContent = t; },
      onProgress: (t, p) => {
        bar.hidden = false;
        bar.firstElementChild.style.width = `${Math.round(p * 100)}%`;
        out.textContent = `Loading Qwen2.5-0.5B: ${Math.round(p * 100)}%`;
        if (p >= 1) setTimeout(() => (bar.hidden = true), 600);
      },
      onToken: (t) => { li.classList.remove("status"); out.textContent = t; log.scrollTop = log.scrollHeight; },
    });
    li.classList.remove("status");
    out.textContent = res.text;
    showSources(li, res.sources, res.method, res.generated);
  } catch (err) {
    console.error(err);
    li.classList.remove("status");
    li.classList.add("error");
    out.textContent = useLLM.checked
      ? "The in-browser LLM couldn't start on this device. Turn it off to get answers from retrieval, or email jigyashusaxena@gmail.com."
      : "The assistant couldn't answer just now. Try again, or email jigyashusaxena@gmail.com.";
    bar.hidden = true;
  } finally {
    sendBtn.disabled = false;
    input.focus({ preventScroll: true });
    log.scrollTop = log.scrollHeight;
  }
}
form.addEventListener("submit", (e) => { e.preventDefault(); ask(input.value); });
$("#suggest").addEventListener("click", (e) => { if (e.target.tagName === "BUTTON") ask(e.target.textContent); });
