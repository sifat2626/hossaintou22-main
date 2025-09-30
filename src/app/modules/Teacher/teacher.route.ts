import express from "express"
import auth from "../../middlewares/auth"
import { UserRole } from "@prisma/client"
import { TeacherControllers } from "./teacher.controller"

const router = express.Router()
router.post("/", auth(UserRole.TEACHER), TeacherControllers.createTeacher)
router.get("/", TeacherControllers.getAllTeachers)

router.get(
  "/my-teacher-id",
  auth(UserRole.TEACHER),
  TeacherControllers.getMyTeacherId
)

router.get("/teacher-subjects", TeacherControllers.getAllTeacherSubjects)

router.get("/:id", TeacherControllers.getSingleTeacher)
router.patch("/", auth(UserRole.TEACHER), TeacherControllers.updateTeacher)
router.delete(
  "/:id",
  auth(UserRole.TEACHER, UserRole.ADMIN),
  TeacherControllers.deleteTeacher
)
router.delete(
  "/subjects/:subjectId",
  auth(UserRole.TEACHER),
  TeacherControllers.deleteTeacherSubject
)

router.post(
  "/subjects/:subjectId",
  auth(UserRole.TEACHER),
  TeacherControllers.createTeacherSubject
)

export const teacherRoutes = router
