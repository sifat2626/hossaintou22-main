import express from "express"
import { contactUsController } from "./contactUs.controller"
const router = express.Router()

router.post("/", contactUsController.ContactUs)

export const contactUsRoutes = router
