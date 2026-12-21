const cloudinary = require("../../config/cloudinary");
const fs = require("fs");
const User = require("../../models/user.model");

const removeTemporaryFile = (filePath) => {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    console.error("Temporary upload cleanup error:", error);
  }
};

const updateProfileController = async (req, res) => {
  const avatarPath = req.files?.avatar?.[0]?.path;
  const bannerPath = req.files?.banner?.[0]?.path;

  try {
    const userId = req.user.id;

    let avatarUrl = null;
    let bannerUrl = null;

    // ✅ Avatar upload
    if (req.files?.avatar) {
      const file = req.files.avatar[0];

      const result = await cloudinary.uploader.upload(file.path);
      avatarUrl = result.secure_url;
    }

    // ✅ Banner upload
    if (req.files?.banner) {
      const file = req.files.banner[0];

      const result = await cloudinary.uploader.upload(file.path);
      bannerUrl = result.secure_url;
    }

    // ✅ Update DB
    const username =
      typeof req.body.username === "string"
        ? req.body.username.trim().toLowerCase()
        : undefined;
    const bio =
      typeof req.body.bio === "string" ? req.body.bio.trim() : undefined;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        ...(username !== undefined && { username }),
        ...(bio !== undefined && { bio }),
        ...(avatarUrl && { avatar: avatarUrl }),
        ...(bannerUrl && { banner: bannerUrl }),
      },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json(updatedUser);
  } catch (error) {
    console.log("Update Error:", error);

    if (error.name === "ValidationError") {
      const firstError = Object.values(error.errors)[0].message;
      return res.status(400).json({ message: firstError });
    }

    if (error.code === 11000) {
      return res.status(400).json({ message: "Username is already taken" });
    }

    return res.status(500).json({ message: "Server error" });
  } finally {
    removeTemporaryFile(avatarPath);
    removeTemporaryFile(bannerPath);
  }
};

module.exports = { updateProfileController };