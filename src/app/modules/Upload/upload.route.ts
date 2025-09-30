import express from "express"
import { UploadControllers } from "./upload.controller"
// import { upload } from "../../../helpers/fileUploader"
import { upload } from "../../utils/multer"

const router = express.Router()

router.post(
  "/multiple/images",
  upload.array("images", 20),
  UploadControllers.uploadImages
)

router.post(
  "/multiple/files",
  upload.array("files", 20),
  UploadControllers.uploadFiles
)

export const UploadRoutes = router
