import express from "express"
import auth from "../../middlewares/auth"
import { UserRole } from "@prisma/client"
import { TeacherTaskReviewControllers } from "./teacherTaskReview.controller"

const router = express.Router()

router.post(
  "/",
  auth(UserRole.ADMIN, UserRole.STUDENT),
  TeacherTaskReviewControllers.createTeacherTaskReview
)
router.get("/", TeacherTaskReviewControllers.getAllTeacherTaskReviews)
router.get("/:id", TeacherTaskReviewControllers.getSingleTeacherTaskReview)
router.patch(
  "/:id",
  auth(UserRole.ADMIN, UserRole.STUDENT),
  TeacherTaskReviewControllers.updateTeacherTaskReview
)
router.delete(
  "/:id",
  auth(UserRole.ADMIN, UserRole.STUDENT),
  TeacherTaskReviewControllers.deleteTeacherTaskReview
)
router.get(
  "/teacher/:teacherId/stats",
  TeacherTaskReviewControllers.getTeacherReviewStats
)

export const TeacherTaskReviewRoutes = router
