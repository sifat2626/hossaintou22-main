import express from "express"
import auth from "../../middlewares/auth"
import { UserRole } from "@prisma/client"
import { AssignmentMessageController } from "./assignmentMessage.controller"
const router = express.Router()

router.post(
  "/",
  auth(UserRole.STUDENT, UserRole.TEACHER),
  AssignmentMessageController.createAssignmentMessage
)
router.get(
  "/:roomId",
  auth(UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN),
  AssignmentMessageController.getAssignmentMessages
)
router.get(
  "/message/:messageId",
  auth(UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN),
  AssignmentMessageController.getAssignmentMessageById
)

export const AssignmentMessageRoutes = router
