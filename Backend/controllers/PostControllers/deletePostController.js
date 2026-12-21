const Comment = require("../../models/comment.model");
const Like = require("../../models/like.model");
const Message = require("../../models/message.model");
const Post = require("../../models/post.model");

const deletePostController = async (req, res) => {
  try {
    const post = await Post.findById(req.params.postId);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (post.user.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only delete your own posts" });
    }

    await Promise.all([
      Comment.deleteMany({ post: post._id }),
      Like.deleteMany({ post: post._id }),
      Message.deleteMany({ sharedPost: post._id }),
      Post.deleteOne({ _id: post._id }),
    ]);

    return res.status(200).json({ message: "Post deleted" });
  } catch (error) {
    console.log("Delete Post Error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = deletePostController;
