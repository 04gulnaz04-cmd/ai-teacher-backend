import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

/* ---------------------------------------
   АУДИО ГЕНЕРАЦИЯ
---------------------------------------- */
app.post("/api/generate-audio", async (req, res) => {
  try {
    const { text } = req.body;

    const speech = await client.audio.speech.create({
      model: "gpt-4o-mini-tts",
      voice: "alloy",
      input: text
    });

    const buffer = Buffer.from(await speech.arrayBuffer());
    const fileName = `audio_${Date.now()}.mp3`;

    res.set({
      "Content-Type": "audio/mpeg",
      "Content-Disposition": `inline; filename="${fileName}"`
    });

    res.send(buffer);
  } catch (error) {
    console.error("AUDIO ERROR:", error);
    res.status(500).json({ error: "Audio generation failed" });
  }
});

/* ---------------------------------------
   ВИДЕО ГЕНЕРАЦИЯ (OpenAI Video API)
---------------------------------------- */
app.post("/api/generate-video", async (req, res) => {
  try {
    const { text } = req.body;

    const video = await client.videos.generate({
      model: "gpt-4o-mini-video",
      prompt: text
    });

    const result = await video.json();

    res.json({ url: result.data[0].url });
  } catch (error) {
    console.error("VIDEO ERROR:", error);
    res.status(500).json({ error: "Video generation failed" });
  }
});

/* --------------------------------------- */

app.listen(5000, () => {
  console.log("Server running on port 5000");
});

app.post("/api/generate-audio", async (req, res) => {
  res.json({ url: "http://example.com/audio.mp3" });
});

app.post("/api/generate-video", async (req, res) => {
  res.json({ url: "http://example.com/video.mp4" });
});


