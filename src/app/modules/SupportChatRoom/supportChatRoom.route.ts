import express from "express"
import auth from "../../middlewares/auth"
import { UserRole } from "@prisma/client"
import { SupportChatRoomController } from "./supportChatRoom.controller"
const router = express.Router()

router.post(
  "/",
  auth(UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN),
  SupportChatRoomController.createSupportChatRoom
)
router.get(
  "/user",
  auth(UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN),
  SupportChatRoomController.getSupportChatRoomByUserId
)
router.get(
  "/:roomId",
  auth(UserRole.ADMIN),
  SupportChatRoomController.getSupportChatRoomById
)
router.get(
  "/",
  auth(UserRole.ADMIN),
  SupportChatRoomController.getAllSupportChatRooms
)

export const SupportChatRoomRoutes = router
