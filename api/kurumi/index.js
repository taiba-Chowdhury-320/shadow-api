const { getDb } = require("../../lib/db");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST")
    return res.status(405).json({ error: "Method not allowed" });

  const { text, style = 1, attachments = [] } = req.body || {};
  if (!text) return res.status(400).json({ error: "text is required" });

  try {
    const db = await getDb();
    const collection = db.collection("responses");

    const normalizedText = text.toLowerCase().trim();

    // Check custom DB first
    const doc = await collection.findOne({
      trigger: { $regex: new RegExp(`^${escapeRegex(normalizedText)}$`, "i") },
    });

    if (doc && doc.responses && doc.responses.length > 0) {
      const reply = doc.responses[Math.floor(Math.random() * doc.responses.length)];
      return res.status(200).json({ message: reply, source: "custom" });
    }

    // Fallback: style-based simi responses
    const simiReplies = getSimiReply(normalizedText, style);
    return res.status(200).json({ message: simiReplies, source: "simi" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getSimiReply(text, style) {
  const replies = {
    1: [
      "Hmm, interesting! Tell me more 😊",
      "I see! That's cool 🌟",
      "Oh really? What do you think about that?",
      "That sounds great! How are you feeling?",
      "I'm listening! Keep going 👂",
    ],
    2: [
      "বলো বলো, শুনছি 😊",
      "আচ্ছা, তারপর? 🤔",
      "হুম, সেটা interesting 🌟",
      "সত্যিই? আরো বলো!",
      "ভালোই তো! কী মনে হচ্ছে তোমার?",
    ],
    3: [
      "এটা কি বললে? 😹",
      "আহা, বুঝলাম! 😎",
      "সেটা তো দারুণ 🔥",
      "ওহ আচ্ছা! মজা লাগলো 😄",
      "হা হা, এটা ভালো বললে 😂",
    ],
  };

  const pool = replies[style] || replies[1];
  return pool[Math.floor(Math.random() * pool.length)];
}
