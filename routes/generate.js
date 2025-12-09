import express from "express";
import OpenAI from "openai";

const router = express.Router();
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// ------- TEXT GENERATION -------
router.post("/text", async (req, res) => {
  try {
    const { topic } = req.body;

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "Сен мұғалімге арналған оқу материалы генераторысың." },
        { role: "user", content: `Маған "${topic}" тақырыбы бойынша дайын оқу мәтінін жаз.` }
      ]
    });

    res.json({ text: response.choices[0].message.content });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Text generation error" });
  }
});

// ------- AUDIO GENERATION -------
router.post("/audio", async (req, res) => {
  try {
    const { text } = req.body;

    const audio = await client.audio.speech.create({
      model: "gpt-4o-mini-tts",
      voice: "alloy",
      input: text
    });

    const buffer = Buffer.from(await audio.arrayBuffer());

    res.set({
      "Content-Type": "audio/mpeg",
      "Content-Length": buffer.length,
    });
    res.send(buffer);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Audio generation error" });
  }
});

// ------- VIDEO GENERATION -------
router.post("/video", async (req, res) => {
  try {
    const { topic } = req.body;

    const result = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "user", content: `Маған "${topic}" тақырыбы бойынша қысқа білім беру видеосының сценарийін жаз.` }
      ]
    });

    res.json({
      video_script: result.choices[0].message.content,
      note: "Бұл сценарий. Қазір OpenAI API толық видео шығармайды, бірақ визуализация үшін қолдануға болады."
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Video generation error" });
  }
});

export default router;
