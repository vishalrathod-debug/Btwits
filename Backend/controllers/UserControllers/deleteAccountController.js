const Comment = require("../../models/comment.model");
const Conversation = require("../../models/conversation.model");
const Follow = require("../../models/follow.model");
const Like = require("../../models/like.model");
const Message = require("../../models/message.model");
const Post = require("../../models/post.model");
const User = require("../../models/user.model");
const bcrypt = require("bcrypt");

const deleteAccountController = async (req, res) => {
  try {
    const userId = req.user.id;
    const { password } = req.body;

    if (typeof password !== "string" || !password) {
      return res.status(400).json({ message: "Password is required" });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const matches = await bcrypt.compare(password, user.password);

    if (!matches) {
      return res.status(400).json({ message: "Password is incorrect" });
    }

    const posts = await Post.find({ user: userId }).select("_id");
    const postIds = posts.map((post) => post._id);
    const conversations = await Conversation.find({
      participants: userId,
    }).select("_id");
    const conversationIds = conversations.map(
      (conversation) => conversation._id
    );

    await Promise.all([
      Comment.deleteMany({ $or: [{ user: userId }, { post: { $in: postIds } }] }),
      Like.deleteMany({ $or: [{ user: userId }, { post: { $in: postIds } }] }),
      Message.deleteMany({
        $or: [
          { sender: userId },
          { conversation: { $in: conversationIds } },
        ],
      }),
      Conversation.deleteMany({ participants: userId }),
      Follow.deleteMany({
        $or: [{ follower: userId }, { following: userId }],
      }),
      Post.deleteMany({ user: userId }),
      User.deleteOne({ _id: userId }),
    ]);

    return res.status(200).json({ message: "Account deleted" });
  } catch (error) {
    console.log("Delete Account Error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = deleteAccountController;
