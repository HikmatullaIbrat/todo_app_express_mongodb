const fs = require("node:fs/promises");
const path = require("node:path");
const multer = require("multer");

const AVATAR_UPLOAD_DIR = path.join(__dirname, "..", "..", "uploads", "avatars");
const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"]; 
const MAX_AVATAR_SIZE = 2 * 1024 * 1024;

const storage = multer.diskStorage({
  destination: async (_req, _file, cb) => {
    try {
      await fs.mkdir(AVATAR_UPLOAD_DIR, { recursive: true });
      cb(null, AVATAR_UPLOAD_DIR);
    } catch (error) {
      cb(error);
    }
  },
  filename: (_req, file, cb) => {
    const userId = _req.user?.id || _req.user?._id || "user";
    cb(null, createAvatarFilename(userId, file.originalname));
  },
});

const isValidAvatarFile = (file) => {
  if (!file || !file.originalname || !file.mimetype) {
    return false;
  }

  const extension = path.extname(file.originalname).toLowerCase();
  const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];

  return allowedExtensions.includes(extension) && ALLOWED_AVATAR_TYPES.includes(file.mimetype);
};

const fileFilter = (_req, file, cb) => {
  if (isValidAvatarFile(file)) {
    cb(null, true);
    return;
  }

  cb(new Error("Only JPG, JPEG, PNG, and WEBP images are allowed."));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_AVATAR_SIZE },
});

const createAvatarFilename = (userId, originalname) => {
  const safeUserId = String(userId || "user")
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 40);
  const extension = path.extname(originalname || "").toLowerCase();
  const normalizedExtension = [".jpg", ".jpeg", ".png", ".webp"].includes(extension)
    ? extension
    : ".png";

  return `${safeUserId}-${Date.now()}${normalizedExtension}`;
};

const deleteAvatarFile = async (avatarFilename) => {
  if (!avatarFilename) {
    return;
  }

  const filePath = path.isAbsolute(avatarFilename)
    ? avatarFilename
    : path.join(AVATAR_UPLOAD_DIR, avatarFilename);

  try {
    await fs.access(filePath);
    await fs.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
};

module.exports = {
  upload,
  storage,
  fileFilter,
  createAvatarFilename,
  isValidAvatarFile,
  deleteAvatarFile,
  AVATAR_UPLOAD_DIR,
};
