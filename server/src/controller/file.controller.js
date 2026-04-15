import cloudinary from "../config/cloudinary.js";
import fs from "fs";

export const uploadToCloudinary = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "campaign_uploads",
      resource_type: "auto", // 🔥 critical
    });

    fs.unlinkSync(req.file.path);

    res.status(200).json({
      fileUrl: result.secure_url,
      publicId: result.public_id,
    });
  } catch (err) {
    res.status(500).json({ message: "Upload failed" });
  }
};
