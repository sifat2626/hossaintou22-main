import express from "express"
import auth from "../../middlewares/auth"
import { UserRole } from "@prisma/client"
import { TaskControllers } from "./task.controller"

const router = express.Router()

router.post("/", auth(UserRole.STUDENT), TaskControllers.createTask)
router.get("/", TaskControllers.getAllTasks)
router.get(
  "/teacher",
  auth(UserRole.TEACHER),
  TaskControllers.getAvailableTeacherTasks
)
router.get("/teacher/me", auth(UserRole.TEACHER), TaskControllers.getMyTasks)
router.get("/student/me", auth(UserRole.STUDENT), TaskControllers.getMyTasks)
router.get("/:id", TaskControllers.getSingleTask)
router.patch("/:id", auth(UserRole.ADMIN), TaskControllers.updateTask)
router.patch(
  "/status/:id",
  auth(UserRole.ADMIN),
  TaskControllers.updateTaskStatus
)
// router.delete('/:id', auth(UserRole.STUDENT,UserRole.ADMIN), TaskControllers.deleteTask);

export const TaskRoutes = router
