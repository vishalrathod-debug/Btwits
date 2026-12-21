const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    sharedPost: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      default: null,
    },
    seenAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

messageSchema.pre("validate", function validateMessage() {
  if (!this.text && !this.sharedPost) {
    this.invalidate("text", "A message needs text or a shared post");
  }
});

messageSchema.index({ conversation: 1, createdAt: 1 });
messageSchema.index(
  { seenAt: 1 },
  {
    expireAfterSeconds: 24 * 60 * 60,
  }
);

module.exports = mongoose.model("Message", messageSchema);
