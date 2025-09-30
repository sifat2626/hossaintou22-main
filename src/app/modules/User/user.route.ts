import express from "express"
import { userController } from "./user.controller"
import auth from "../../middlewares/auth"
import { UserRole } from "@prisma/client"

const router = express.Router()

// *!register user
router.post("/register", userController.createUser)
// *!get all  user
router.get("/", auth(UserRole.ADMIN), userController.getUsers)

// *!profile user
router.put(
  "/profile",
  auth(UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT),
  userController.updateProfile
)

router.get("/:id", auth(UserRole.ADMIN), userController.getUserById)
// *! block user
router.put("/:id/block", auth(UserRole.ADMIN), userController.blockUser)
// *! unblock user
router.put("/:id/unblock", auth(UserRole.ADMIN), userController.unblockUser)
// *!update  user
router.put("/:id", auth(UserRole.ADMIN), userController.updateUser)

export const userRoutes = router
