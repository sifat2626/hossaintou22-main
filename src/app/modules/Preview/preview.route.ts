import express from "express"
import auth from "../../middlewares/auth"
import { UserRole } from "@prisma/client"
import { PreviewControllers } from "./preview.controller"
const router = express.Router()

router.post("/", auth(UserRole.TEACHER), PreviewControllers.createPreview)
router.get(
  "/:id",
  auth(UserRole.STUDENT, UserRole.TEACHER),
  PreviewControllers.getTaskPreview
)

router.patch(
  "/accept/:id",
  auth(UserRole.STUDENT),
  PreviewControllers.acceptPreview
)
router.patch(
  "/reject/:id",
  auth(UserRole.STUDENT),
  PreviewControllers.rejectPreview
)

router.patch("/:id", auth(UserRole.TEACHER), PreviewControllers.updatePreview)
router.delete("/:id", auth(UserRole.TEACHER), PreviewControllers.deletePreview)

export const PreviewRoutes = router
