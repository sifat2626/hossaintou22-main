import express from "express"
import auth from "../../middlewares/auth"
import { UserRole } from "@prisma/client"
import { SupportChatMessageController } from "./supportChatMessage.controller"
const router = express.Router()

router.post(
  "/",
  auth(UserRole.ADMIN, UserRole.STUDENT, UserRole.TEACHER),
  SupportChatMessageController.createSupportMessage
)
router.get(
  "/:roomId",
  auth(UserRole.ADMIN, UserRole.STUDENT, UserRole.TEACHER),
  SupportChatMessageController.getSupportMessages
)

router.get(
  "/message/:messageId",
  auth(UserRole.ADMIN, UserRole.STUDENT, UserRole.TEACHER),
  SupportChatMessageController.getSupportMessageById
)

router.get(
  "/last-message/:roomId",
  auth(UserRole.ADMIN, UserRole.STUDENT, UserRole.TEACHER),
  SupportChatMessageController.getLastMessage
)

export const supportMessageRoutes = router
