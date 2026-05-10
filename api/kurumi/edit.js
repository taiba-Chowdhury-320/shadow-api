const { getDb } = require("../../lib/db");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "PUT, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "PUT")
    return res.status(405).json({ error: "Method not allowed" });

  const { oldTrigger, newResponse } = req.body || {};

  if (!oldTrigger || !newResponse)
    return res
      .status(400)
      .json({ error: "oldTrigger and newResponse are required" });

  try {
    const db = await getDb();
    const collection = db.collection("responses");

    const normalizedTrigger = oldTrigger.toLowerCase().trim();
    const doc = await collection.findOne({ trigger: normalizedTrigger });

    if (!doc) {
      return res
        .status(404)
        .json({ error: `Trigger "${oldTrigger}" not found` });
    }

    // Replace ALL responses with the new one
    await collection.updateOne(
      { trigger: normalizedTrigger },
      {
        $set: {
          responses: [newResponse.trim()],
          updatedAt: new Date(),
        },
      }
    );

    return res.status(200).json({
      success: true,
      message: `✅ Edited "${oldTrigger}" — responses replaced with "${newResponse}"`,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
