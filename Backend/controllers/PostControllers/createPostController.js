const Post = require("../../models/post.model");
const cloudinary = require("cloudinary").v2;
const fs = require("fs");

const removeTemporaryFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.error("Temporary upload cleanup error:", error);
  }
};

const createPostController = async (req, res) => {
  const temporaryFiles = req.files || [];

  try {
    const userId = req.user.id;
    const { title, content: rawContent } = req.body;
    const content =
      typeof rawContent === "string" ? rawContent.trim() : "";

    if (!content && temporaryFiles.length === 0) {
      return res.status(400).json({
        message: "Post content or media is required",
      });
    }

    if (content.length > 1000) {
      return res.status(400).json({
        message: "Post content is too long",
      });
    }

    if (temporaryFiles.length > 5) {
      return res.status(400).json({
        message: "A post can include up to 5 media files",
      });
    }

    const media = [];

    if (temporaryFiles.length > 0) {
      for (const file of temporaryFiles) {
        let result;

        try {
          // 🔥 FIX: use upload_large for videos
          result = await cloudinary.uploader.upload_large(file.path, {
            resource_type: "auto",
          });
        } catch (err) {
          console.error("Cloudinary upload error:", err);
          continue; // skip failed file instead of crashing
        }

        const type = file.mimetype.startsWith("image")
          ? "image"
          : file.mimetype.startsWith("video")
          ? "video"
          : "other";

        media.push({
          url: result.secure_url,
          type,
        });

      }
    }

    if (!content && media.length === 0) {
      return res.status(400).json({
        message: "No valid media could be uploaded",
      });
    }

    const newPost = await Post.create({
      user: userId,
      title,
      content,
      media,
    });

    return res.status(201).json({
      message: "Post created successfully",
      post: newPost,
    });

  } catch (error) {
    console.log("Create Post Error:", error);
    return res.status(500).json({ message: "Server error" });
  } finally {
    temporaryFiles.forEach((file) => removeTemporaryFile(file.path));
  }
};

module.exports = createPostController;