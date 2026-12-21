const User = require("../../models/user.model");

const updatePresenceController = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user.id, {
      lastSeen: new Date(),
    });

    return res.status(200).json({ status: "online" });
  } catch (error) {
    console.log("Presence Error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = updatePresenceController;
