const { getDb } = require("../../lib/db");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "DELETE")
    return res.status(405).json({ error: "Method not allowed" });

  const { trigger, index } = req.body || {};

  if (!trigger || index === undefined || index === null)
    return res.status(400).json({ error: "trigger and index are required" });

  try {
    const db = await getDb();
    const collection = db.collection("responses");

    const normalizedTrigger = trigger.toLowerCase().trim();
    const doc = await collection.findOne({ trigger: normalizedTrigger });

    if (!doc) {
      return res.status(404).json({ error: `Trigger "${trigger}" not found` });
    }

    const idx = parseInt(index, 10);
    if (isNaN(idx) || idx < 1 || idx > doc.responses.length) {
      return res.status(400).json({
        error: `Invalid index. Valid range: 1 to ${doc.responses.length}`,
      });
    }

    // Remove by index (1-based)
    const newResponses = doc.responses.filter((_, i) => i !== idx - 1);

    if (newResponses.length === 0) {
      // Delete entire document if no responses left
      await collection.deleteOne({ trigger: normalizedTrigger });
      return res.status(200).json({
        message: `✅ Removed last response from "${trigger}" — trigger deleted (no responses left)`,
      });
    }

    await collection.updateOne(
      { trigger: normalizedTrigger },
      { $set: { responses: newResponses, updatedAt: new Date() } }
    );

    return res.status(200).json({
      message: `✅ Removed response #${idx} from "${trigger}". ${newResponses.length} response(s) remaining.`,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
