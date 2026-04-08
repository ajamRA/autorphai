import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();

const corsOptions = {
  origin: ["https://eprema.com.my", "https://www.eprema.com.my"],
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions));
app.options("/generate-rph", cors(corsOptions)); // preflight
app.use(express.json({ limit: "20mb" }));

const PORT = process.env.PORT || 8787;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";
const APP_TOKEN = process.env.APP_TOKEN || "";


app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/generate-rph", async (req, res) => {
  try {
    if (!GEMINI_API_KEY) {
      return res.status(500).json({ error: "Server missing GEMINI_API_KEY" });
    }

    const auth = req.headers.authorization || "";
    if (APP_TOKEN && auth !== `Bearer ${APP_TOKEN}`) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const prompt = String(req.body?.prompt || "").trim();
    const images = Array.isArray(req.body?.images) ? req.body.images : [];

    if (!prompt) return res.status(400).json({ error: "prompt is required" });
    if (!images.length) return res.status(400).json({ error: "images[] is required" });

    const parts = [{ text: prompt }];
    for (const img of images.slice(0, 10)) {
      if (!img?.data) continue;
      parts.push({
        inline_data: {
          mime_type: img.mimeType || "image/jpeg",
          data: img.data
        }
      });
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
    const r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts }] })
    });

    if (!r.ok) {
      const t = await r.text().catch(() => "");
      return res.status(502).json({ error: "Gemini API error", detail: t.slice(0, 500) });
    }

    const json = await r.json();
    const text = (((json.candidates || [])[0] || {}).content?.parts || [])
      .map((p) => p.text || "")
      .join("\n")
      .trim();

    return res.json({ text, raw: json });
  } catch (err) {
    return res.status(500).json({ error: "Internal error", detail: String(err?.message || err) });
  }
});

app.listen(PORT, () => {
  console.log(`ePREMA RPH backend running on http://localhost:${PORT}`);
});
