const { getDb } = require("../../lib/db");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "GET")
    return res.status(405).json({ error: "Method not allowed" });

  let { userMessage } = req.query || {};
  if (!userMessage)
    return res.status(400).json({ error: "userMessage query param required" });

  // Strip "msg " prefix if present
  userMessage = userMessage.replace(/^msg\s+/i, "").trim();

  if (!userMessage)
    return res.status(400).json({ error: "Search term is empty" });

  try {
    const db = await getDb();
    const collection = db.collection("responses");

    const results = await collection
      .find({
        trigger: { $regex: new RegExp(escapeRegex(userMessage), "i") },
      })
      .limit(10)
      .toArray();

    if (results.length === 0) {
      return res.status(200).json({
        message: `❌ No triggers found matching "${userMessage}"`,
      });
    }

    const lines = results.map((doc, i) => {
      const previews = doc.responses.slice(0, 3).join(", ");
      return `${i + 1}. "${doc.trigger}" → ${previews}${doc.responses.length > 3 ? ` (+${doc.responses.length - 3} more)` : ""}`;
    });

    return res.status(200).json({
      message: `🔍 Found ${results.length} result(s) for "${userMessage}":\n\n${lines.join("\n")}`,
      count: results.length,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
};

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
