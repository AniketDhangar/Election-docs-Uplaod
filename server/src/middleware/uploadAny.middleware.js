import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
  destination: "uploads/tmp/",
  filename: (req, file, cb) => {
    cb(
      null,
      Date.now() + "-" + Math.round(Math.random() * 1e9) +
        path.extname(file.originalname)
    );
  },
});

// ❌ NO fileFilter → allow everything
export const uploadAnyFile = multer({
  storage,
  limits: {
    fileSize: 20 * 1024 * 1024, // 20MB
  },
});
