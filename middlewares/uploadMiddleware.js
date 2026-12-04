import multer from "multer";

export const MAX_AVATAR_SIZE = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

// In-memory storage: the file is kept in `req.file.buffer` and sent straight to
// Supabase, nothing is written to disk.
export const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_AVATAR_SIZE, files: 1 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
      return cb(null, true);
    }
    const error = new multer.MulterError(
      "LIMIT_UNEXPECTED_FILE",
      file.fieldname,
    );
    error.message = "Avatar must be a JPEG, PNG, WebP or GIF image.";
    return cb(error);
  },
});

/**
 * Handles an optional single file in the "avatar" field and answers upload problems
 * (wrong type, too large) with a 400 JSON response instead of a stack trace.
 * Requests that are not multipart/form-data (plain JSON) pass through untouched.
 */
export const uploadAvatar = (req, res, next) => {
  uploadMiddleware.single("avatar")(req, res, (err) => {
    if (!err) return next();

    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? `Avatar is too large. Maximum size is ${MAX_AVATAR_SIZE / 1024 / 1024} MB.`
        : err instanceof multer.MulterError
          ? err.message
          : "Failed to process the uploaded file.";

    return res.status(err instanceof multer.MulterError ? 400 : 500).json({
      status: "fail",
      message,
    });
  });
};
