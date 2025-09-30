import express from "express"
import auth from "../../middlewares/auth"
import { UserRole } from "@prisma/client"
import { AssignmentChatRoomController } from "./assgnmentChatRoom.controller"
const router = express.Router()

router.post(
  "/",
  auth(UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT),
  AssignmentChatRoomController.createAssignmentChatRoom
)
router.get("/", auth(), AssignmentChatRoomController.getAllAssignmentChatRooms)

router.get(
  "/teacher",
  auth(UserRole.TEACHER),
  AssignmentChatRoomController.getAssignmentChatRoomsByTeacherId
)
router.get(
  "/student",
  auth(UserRole.STUDENT),
  AssignmentChatRoomController.getAssignmentChatRoomsByStudentId
)

router.get(
  "/last-message/:roomId",
  auth(UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT),
  AssignmentChatRoomController.getAssignmentRoomLastMessage
)

router.get(
  "/:id",
  auth(UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT),
  AssignmentChatRoomController.getAssignmentChatRoomById
)

export const AssignmentChatRoomRoutes = router
