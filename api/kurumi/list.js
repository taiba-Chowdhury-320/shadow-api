const { getDb } = require("../../lib/db");

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "GET")
    return res.status(405).json({ error: "Method not allowed" });

  // Check if /list/all
  const isAll = req.url?.includes("/all");

  try {
    const db = await getDb();

    if (isAll) {
      // Return teacher leaderboard
      const teachersCol = db.collection("teachers");
      const teachers = await teachersCol
        .find({})
        .sort({ count: -1 })
        .limit(20)
        .toArray();

      const data = {};
      teachers.forEach((t) => {
        data[t.userID] = t.count;
      });

      return res.status(200).json({ success: true, data });
    }

    // Return total trigger count
    const collection = db.collection("responses");
    const total = await collection.countDocuments();
    const sample = await collection
      .find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .toArray();

    const sampleList = sample.map((d) => ({
      trigger: d.trigger,
      responseCount: d.responses.length,
    }));

    return res.status(200).json({
      message: `📚 Total triggers: ${total}\n\nRecent 5:\n${sampleList
        .map((s, i) => `${i + 1}. "${s.trigger}" — ${s.responseCount} response(s)`)
        .join("\n")}`,
      total,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
