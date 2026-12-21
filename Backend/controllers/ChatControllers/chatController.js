const mongoose = require("mongoose");
const Conversation = require("../../models/conversation.model");
const Message = require("../../models/message.model");
const Post = require("../../models/post.model");
const User = require("../../models/user.model");

const getPairKey = (firstId, secondId) =>
  [firstId.toString(), secondId.toString()].sort().join(":");

const getConversation = async (conversationId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(conversationId)) {
    return null;
  }

  return Conversation.findOne({
    _id: conversationId,
    participants: userId,
  });
};

const createConversation = async (req, res) => {
  try {
    const userId = req.user.id;
    const participantId = req.body.participantId;

    if (!mongoose.Types.ObjectId.isValid(participantId)) {
      return res.status(400).json({ message: "Invalid participant" });
    }

    if (participantId === userId) {
      return res.status(400).json({ message: "You cannot chat with yourself" });
    }

    const participant = await User.findById(participantId).select(
      "_id lastSeen"
    );

    if (!participant) {
      return res.status(404).json({ message: "User not found" });
    }

    const pairKey = getPairKey(userId, participantId);
    const conversation = await Conversation.findOneAndUpdate(
      { pairKey },
      {
        $setOnInsert: {
          participants: [userId, participantId],
          pairKey,
        },
      },
      { upsert: true, new: true }
    ).populate("participants", "username avatar lastSeen");

    const conversationData = conversation.toObject();
    const isOnline =
      participant.lastSeen &&
      Date.now() - new Date(participant.lastSeen).getTime() < 120000;

    return res.status(200).json({
      conversation: {
        ...conversationData,
        isOnline: Boolean(isOnline),
      },
    });
  } catch (error) {
    console.log("Create Conversation Error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user.id,
    })
      .populate("participants", "username avatar lastSeen")
      .populate({
        path: "lastMessage",
        populate: {
          path: "sender",
          select: "username avatar",
        },
      })
      .sort({ updatedAt: -1 });

    const conversationsWithUnread = await Promise.all(
      conversations.map(async (conversation) => {
        const unreadCount = await Message.countDocuments({
          conversation: conversation._id,
          sender: { $ne: req.user.id },
          seenAt: null,
        });

        const conversationData = conversation.toObject();
        const partner = conversationData.participants.find(
          (participant) => participant._id.toString() !== req.user.id
        );
        const isOnline =
          partner?.lastSeen &&
          Date.now() - new Date(partner.lastSeen).getTime() < 120000;

        return {
          ...conversationData,
          unreadCount,
          isOnline: Boolean(isOnline),
        };
      })
    );

    return res.status(200).json({
      conversations: conversationsWithUnread,
      unreadCount: conversationsWithUnread.reduce(
        (total, conversation) => total + conversation.unreadCount,
        0
      ),
    });
  } catch (error) {
    console.log("Get Conversations Error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

const getMessages = async (req, res) => {
  try {
    const conversation = await getConversation(
      req.params.conversationId,
      req.user.id
    );

    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    const messages = await Message.find({ conversation: conversation._id })
      .populate("sender", "username avatar")
      .populate({
        path: "sharedPost",
        populate: {
          path: "user",
          select: "username avatar",
        },
      })
      .sort({ createdAt: 1 });

    return res.status(200).json({ messages });
  } catch (error) {
    console.log("Get Messages Error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

const sendMessage = async (req, res) => {
  try {
    const conversation = await getConversation(
      req.params.conversationId,
      req.user.id
    );

    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    const text =
      typeof req.body.text === "string" ? req.body.text.trim() : "";
    const sharedPostId = req.body.sharedPostId;

    if (!text && !sharedPostId) {
      return res.status(400).json({
        message: "A message needs text or a shared post",
      });
    }

    if (text.length > 1000) {
      return res.status(400).json({ message: "Message is too long" });
    }

    let sharedPost = null;

    if (sharedPostId) {
      if (!mongoose.Types.ObjectId.isValid(sharedPostId)) {
        return res.status(400).json({ message: "Invalid shared post" });
      }

      sharedPost = await Post.findOne({
        _id: sharedPostId,
        isDeleted: false,
      });

      if (!sharedPost) {
        return res.status(404).json({ message: "Post not found" });
      }
    }

    let message = await Message.create({
      conversation: conversation._id,
      sender: req.user.id,
      text,
      sharedPost: sharedPost?._id || null,
    });

    conversation.lastMessage = message._id;
    await conversation.save();

    message = await Message.findById(message._id)
      .populate("sender", "username avatar")
      .populate({
        path: "sharedPost",
        populate: {
          path: "user",
          select: "username avatar",
        },
      });

    return res.status(201).json({ message });
  } catch (error) {
    console.log("Send Message Error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

const markSeen = async (req, res) => {
  try {
    const conversation = await getConversation(
      req.params.conversationId,
      req.user.id
    );

    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    const seenAt = new Date();

    await Message.updateMany(
      {
        conversation: conversation._id,
        sender: { $ne: req.user.id },
        seenAt: null,
      },
      { $set: { seenAt } }
    );

    return res.status(200).json({ seenAt });
  } catch (error) {
    console.log("Mark Seen Error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  createConversation,
  getConversations,
  getMessages,
  sendMessage,
  markSeen,
};
