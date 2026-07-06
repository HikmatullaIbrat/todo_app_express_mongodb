const express = require("express");
const multer = require("multer");
const router = express.Router();

const auth = require("../middleware/auth.middleware");
const { upload } = require("../utils/avatarUpload");
const { getUserProfile, updateUserProfile, uploadAvatar } = require("../controllers/auth.controller");

router.get("/profile", auth, getUserProfile);
router.patch("/profile", auth, updateUserProfile);

router.post("/avatar", auth, (req, res, next) => {
  upload.single("avatar")(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
          success: false,
          message: "Avatar must be 2MB or smaller",
        });
      }

      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    return uploadAvatar(req, res, next);
  });
});

module.exports = router;
