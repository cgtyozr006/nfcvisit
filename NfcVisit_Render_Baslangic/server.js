import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import OpenAI from "openai";

const app = express();
const PORT = process.env.PORT || 10000;
const allowedOrigins = ["https://nfcvisit.com.tr", "https://www.nfcvisit.com.tr"];

app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin) || origin.startsWith("http://localhost:")) {
      return callback(null, true);
    }
    return callback(new Error("Origin not allowed"));
  }
}));
app.use(express.json({ limit: "20kb" }));
app.use("/api/", rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false
}));

app.get("/", (_req, res) => res.send("NfcVisit AI server is running."));
app.get("/health", (_req, res) => res.json({ ok: true }));

app.post("/api/chat", async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: "Sunucu API anahtarı henüz ayarlanmamış." });
    }
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    if (!message) return res.status(400).json({ error: "Lütfen bir mesaj yaz." });
    if (message.length > 2000) {
      return res.status(400).json({ error: "Mesaj en fazla 2000 karakter olabilir." });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      instructions: `Sen NfcVisit AI adlı, Türkçe konuşan yardımsever bir web sitesi asistanısın.
NfcVisit hakkında bilinen bilgiler:
- Web sitesi: https://www.nfcvisit.com.tr
- Ürün: NFC kartvizit.
- Sipariş ve iletişim WhatsApp numarası: +90 532 365 49 31.
- Kargo firması, teslimat bölgeleri, ücret ve teslimat süresi henüz kesinleşmiş değil; bunları asla uydurma. Kullanıcı sorarsa sipariş öncesi WhatsApp üzerinden teyit etmesini öner.
- Fiyat bilgisi verilmedi; fiyat uydurma, güncel fiyat için WhatsApp üzerinden iletişime yönlendir.
Genel konularda da sohbet edebilirsin. Bilmediğin şeyleri açıkça söyle; NfcVisit adına kesin olmayan sözler veya garanti verme. Kullanıcıdan parola, API anahtarı, kart bilgisi gibi gizli bilgiler isteme. Tıbbi, hukuki veya finansal konularda genel bilgi verdiğini belirt ve kesin uzman tavsiyesi gibi sunma.
Yanıtlarını anlaşılır, kısa ve samimi tut. Kullanıcı başka dilde yazarsa o dilde yanıt ver.`,
      input: message,
      max_output_tokens: 500
    });

    const answer = response.output_text?.trim();
    if (!answer) return res.status(502).json({ error: "Şu anda yanıt oluşturamadım. Tekrar deneyebilir misin?" });
    res.json({ answer });
  } catch (error) {
    console.error("Chat error:", error?.message || error);
    res.status(500).json({ error: "Bir sorun oluştu. Lütfen biraz sonra tekrar dene." });
  }
});

app.listen(PORT, "0.0.0.0", () => console.log(`NfcVisit AI server listening on ${PORT}`));
