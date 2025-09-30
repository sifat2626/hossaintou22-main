import express from "express"
import auth from "../../middlewares/auth"
import { UserRole } from "@prisma/client"
import { SubjectControllers } from "./subject.controller"

const router = express.Router()

router.post(
  "/",
  auth(UserRole.ADMIN, UserRole.TEACHER),
  SubjectControllers.createSubject
)
router.get("/", SubjectControllers.getAllSubjects)
router.get("/:id", SubjectControllers.getSingleSubject)
router.patch("/:id", auth(UserRole.ADMIN), SubjectControllers.updateSubject)
router.delete("/:id", auth(UserRole.ADMIN), SubjectControllers.deleteSubject)

export const SubjectRoutes = router
