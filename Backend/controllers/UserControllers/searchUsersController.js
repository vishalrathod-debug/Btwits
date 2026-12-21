const User = require("../../models/user.model");

const escapeRegExp = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const searchUsersController = async (req, res) => {
  try {
    const query =
      typeof req.query.q === "string" ? req.query.q.trim() : "";

    if (!query) {
      return res.status(200).json({ users: [] });
    }

    const escapedQuery = escapeRegExp(query);

    const users = await User.find({
      $or: [
        { username: { $regex: escapedQuery, $options: "i" } },
        { bio: { $regex: escapedQuery, $options: "i" } }
      ]
    })
      .select("username avatar bio")
      .limit(10);

    res.status(200).json({ users });

  } catch (error) {
    console.log("Search error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = searchUsersController;