const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const multer = require("multer");

const UPLOAD_DIR = path.join(__dirname, "../public/uploads");
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function ensureUploadDir() {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    ensureUploadDir();
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase() || ".jpg";
    const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext)
      ? ext
      : ".jpg";
    const randomPart = crypto.randomBytes(6).toString("hex");
    cb(null, `product-${Date.now()}-${randomPart}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new Error("รองรับเฉพาะไฟล์รูปภาพ (.jpg, .png, .webp, .gif) เท่านั้น")
      );
    }
    return cb(null, true);
  },
});

function uploadSingleImage(req, res, next) {
  upload.single("imageFile")(req, res, (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res
          .status(400)
          .json({ message: "ขนาดไฟล์รูปภาพต้องไม่เกิน 5MB" });
      }
      return res.status(400).json({ message: err.message || "อัปโหลดรูปภาพไม่สำเร็จ" });
    }
    return next();
  });
}

function removeUploadedImageIfOwned(imagePath) {
  if (!imagePath || typeof imagePath !== "string") return;
  const normalized = imagePath.replace(/^\/+/, "");
  if (!normalized.startsWith("uploads/")) return;

  const fullPath = path.resolve(path.join(__dirname, "../public", normalized));
  const resolvedUploadDir = path.resolve(UPLOAD_DIR);
  if (!fullPath.startsWith(resolvedUploadDir + path.sep)) return;

  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch {
      // Non-critical cleanup failure
    }
  }
}

module.exports = {
  UPLOAD_DIR,
  uploadSingleImage,
  removeUploadedImageIfOwned,
};
