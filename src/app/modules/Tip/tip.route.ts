import express from "express"
import auth from "../../middlewares/auth"
import { UserRole } from "@prisma/client"
import { tipController } from "./tip.controller"

const router = express.Router()

router.post("/", auth(UserRole.STUDENT), tipController.giveTip)
router.get("/", auth(UserRole.ADMIN), tipController.getAllTips)
router.get("/:id", auth(UserRole.ADMIN), tipController.getTipById)
router.put(
  "/:tipId/mark-paid",
  auth(UserRole.ADMIN),
  tipController.markTipAsPaid
)

export const TipRoutes = router
