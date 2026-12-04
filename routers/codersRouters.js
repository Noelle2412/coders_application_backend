import { Router } from "express";
import {
  codersRegistration,
  codersLogin,
  getCoderById,
  updateCoderById,
  deleteCoderById,
} from "../controllers/codersControllers.js";
import {
  validateRegistration,
  validateLogin,
  validateUpdateCoderProfile,
} from "../middlewares/authValidator.js";
import { authorize, ensureSelf, validateObjectId } from "../middlewares/authMiddleware.js";
import { uploadAvatar } from "../middlewares/uploadMiddleware.js";

const router = Router();

router.post("/registration", validateRegistration, codersRegistration);

router.post("/login", validateLogin, codersLogin);

router.get("/:id", authorize(), validateObjectId(), getCoderById);

// multipart/form-data: optional "avatar" file + optional firstName, lastName, about fields
router.patch(
  "/:id",
  authorize(["Coder"]),
  validateObjectId(),
  ensureSelf,
  uploadAvatar,
  validateUpdateCoderProfile,
  updateCoderById,
);

router.delete("/:id", authorize(["Coder"]), validateObjectId(), ensureSelf, deleteCoderById);

export default router;
