const { getDb } = require("../../lib/db");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST")
    return res.status(405).json({ error: "Method not allowed" });

  const { trigger, responses, userID } = req.body || {};

  if (!trigger || !responses)
    return res.status(400).json({ error: "trigger and responses are required" });

  try {
    const db = await getDb();
    const collection = db.collection("responses");
    const teachersCol = db.collection("teachers");

    const normalizedTrigger = trigger.toLowerCase().trim();

    // Parse comma-separated responses
    const responseList = responses
      .split(",")
      .map((r) => r.trim())
      .filter(Boolean);

    const existing = await collection.findOne({ trigger: normalizedTrigger });

    if (existing) {
      // Append new responses
      await collection.updateOne(
        { trigger: normalizedTrigger },
        {
          $push: { responses: { $each: responseList } },
          $set: { updatedAt: new Date() },
        }
      );
    } else {
      await collection.insertOne({
        trigger: normalizedTrigger,
        responses: responseList,
        createdBy: userID || "unknown",
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    // Update teacher count
    if (userID) {
      await teachersCol.updateOne(
        { userID },
        { $inc: { count: 1 }, $set: { lastTaughtAt: new Date() } },
        { upsert: true }
      );
    }

    const teacherDoc = userID
      ? await teachersCol.findOne({ userID })
      : { count: 0 };

    return res.status(200).json({
      success: true,
      message: `Added ${responseList.length} response(s) to "${normalizedTrigger}"`,
      count: teacherDoc?.count || 1,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
