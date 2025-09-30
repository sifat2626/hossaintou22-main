import express from "express"
import auth from "../../middlewares/auth"
import { UserRole } from "@prisma/client"
import { BidControllers } from "./bid.controller"

const router = express.Router()

router.post("/", auth(UserRole.TEACHER), BidControllers.createBid)
router.get("/", BidControllers.getAllBids)
router.get("/teachers/me", auth(UserRole.TEACHER), BidControllers.getMyBids)
router.get(
  "/students/me",
  auth(UserRole.STUDENT),
  BidControllers.getAllUserBids
)
router.get("/:id", BidControllers.getSingleBid)
router.patch("/:id", auth(UserRole.TEACHER), BidControllers.updateBid)
router.delete(
  "/:id",
  auth(UserRole.TEACHER, UserRole.ADMIN),
  BidControllers.deleteBid
)

router.patch("/accept/:id", auth(UserRole.STUDENT), BidControllers.acceptBid)

export const BidRoutes = router
