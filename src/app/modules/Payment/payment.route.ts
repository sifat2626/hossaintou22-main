import express from "express"
import { paymentController } from "./payment.controller"
import auth from "../../middlewares/auth"
import { UserRole } from "@prisma/client"
const router = express.Router()

router.get("/", auth(UserRole.ADMIN), paymentController.getAllPayments)
router.get("/:id", auth(UserRole.ADMIN), paymentController.getPaymentById)
router.put(
  "/:id/mark-paid",
  auth(UserRole.ADMIN),
  paymentController.markPaymentAsPaid
)

router.post(
  "/:taskId/refund",
  auth(UserRole.ADMIN),
  paymentController.refundPayment
)

export const paymentRoutes = router
