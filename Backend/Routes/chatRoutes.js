const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middleware/auth.middleware");
const {
  createConversation,
  getConversations,
  getMessages,
  sendMessage,
  markSeen,
} = require("../controllers/ChatControllers/chatController");

router.post("/conversations", authMiddleware, createConversation);
router.get("/conversations", authMiddleware, getConversations);
router.get(
  "/conversations/:conversationId/messages",
  authMiddleware,
  getMessages
);
router.post(
  "/conversations/:conversationId/messages",
  authMiddleware,
  sendMessage
);
router.put(
  "/conversations/:conversationId/seen",
  authMiddleware,
  markSeen
);

module.exports = router;
