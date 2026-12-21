const mongoose = require("mongoose");

const conversationSchema = new mongoose.Schema(
  {
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    pairKey: {
      type: String,
      required: true,
      unique: true,
    },
    lastMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
      default: null,
    },
  },
  { timestamps: true }
);

conversationSchema.pre("validate", function validateParticipants() {
  if (this.participants.length !== 2) {
    this.invalidate("participants", "A conversation needs exactly 2 participants");
  }
});

module.exports = mongoose.model("Conversation", conversationSchema);
