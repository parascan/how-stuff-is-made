import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { config } from "dotenv";

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: join(__dirname, ".env") });

import express from "express";
import Anthropic from "@anthropic-ai/sdk";

if (!process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_API_KEY === "your-key-here") {
  console.error("\n❌  ANTHROPIC_API_KEY is not set.");
  console.error("    Copy .env.example to .env and add your API key.\n");
  process.exit(1);
}

const IS_DEV = process.env.NODE_ENV === "development";
const app = express();
const client = new Anthropic();

app.use(express.json());

if (!IS_DEV) {
  app.use(express.static(join(__dirname, "dist")));
}

const SYSTEM_PROMPT = `You are an enthusiastic science communicator who explains how everyday objects are made.

Given any everyday object, respond with ONLY valid JSON — no markdown, no code fences, no explanation.

Use this exact structure:
{
  "itemName": "display name of the object",
  "primaryProcess": "the main method used to make it (e.g. 'Extrusion & Assembly', 'Fermentation & Drying')",
  "processId": "best matching category — one of: injection-molding | cnc-milling | cnc-turning | 3d-printing | casting | stamping | forging | extrusion | welding | thermoforming | mixing | weaving | assembly | refining | growing | unknown",
  "material": "key raw materials, e.g. 'Cedar Wood & Graphite' or 'Cacao Beans & Sugar'",
  "whyThisProcess": "1-2 sentences on why this method is used and what makes it ideal for this object",
  "steps": [
    {
      "step": 1,
      "title": "Step name (2-4 words)",
      "description": "What happens — vivid and specific (1-2 sentences)",
      "detail": "A specific temperature, duration, technique, or surprising fact about this step"
    }
  ],
  "keyFacts": ["concise, fascinating fact 1", "fact 2", "fact 3", "fact 4"],
  "funFact": "One surprising or delightful fact about how this object is made"
}

Include 4-6 steps and 4-5 key facts. Be specific, educational, and fun to read.`;

app.post("/api/explain", async (req, res) => {
  const { object } = req.body;

  if (!object || typeof object !== "string" || object.trim().length === 0) {
    return res.status(400).json({ error: "Please provide an object to explain." });
  }

  const trimmed = object.trim().slice(0, 200);

  try {
    const response = await client.messages.create({
      model: "claude-opus-4-6",
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: `How is a ${trimmed} made?` }],
    });

    const raw = response.content[0];
    if (raw.type !== "text") {
      return res.status(500).json({ error: "Unexpected response from Claude." });
    }

    const jsonText = raw.text
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();

    return res.status(200).json(JSON.parse(jsonText));
  } catch (err) {
    console.error("API error:", err instanceof Error ? err.message : err);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
});

if (!IS_DEV) {
  app.get("*", (_req, res) => {
    res.sendFile(join(__dirname, "dist", "index.html"));
  });
}

const PORT = process.env.PORT ?? 3000;
app.listen(Number(PORT), () => {
  console.log(`\n🏭  How Stuff is Made — API server`);
  console.log(`    http://localhost:${PORT}\n`);
});
