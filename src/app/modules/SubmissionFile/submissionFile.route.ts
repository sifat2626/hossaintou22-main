import express from "express"
import auth from "../../middlewares/auth"
import { UserRole } from "@prisma/client"
import { SubmissionFileControllers } from "./submissionFile.controller"
const router = express.Router()

router.post(
  "/",
  auth(UserRole.TEACHER),
  SubmissionFileControllers.createSubmissionFile
)

router.get(
  "/view/:id",
  auth(UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN),
  SubmissionFileControllers.viewSubmissionFile
)

router.get(
  "/:id",
  auth(UserRole.TEACHER, UserRole.ADMIN, UserRole.STUDENT),
  SubmissionFileControllers.getTaskSubmissionFile
)

router.patch(
  "/:id",
  auth(UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN),
  SubmissionFileControllers.updateSubmissionFile
)

router.delete(
  "/:id",
  auth(UserRole.STUDENT, UserRole.TEACHER, UserRole.ADMIN),
  SubmissionFileControllers.deleteSubmissionFile
)

export const SubmissionRoutes = router
