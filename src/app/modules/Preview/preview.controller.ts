import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../../shared/sendResponse"
import { PreviewServices } from "./preview.service"

const createPreview = catchAsync(async (req, res) => {
  const userId = req.user.id
  const preview = await PreviewServices.createPreview(req.body, userId)

  sendResponse(res, {
    statusCode: 200,
    message: "Preview created successfully",
    data: preview,
  })
})

const getTaskPreview = catchAsync(async (req, res) => {
  const preview = await PreviewServices.getTaskPreview(req.params.id)

  sendResponse(res, {
    statusCode: 200,
    message: "Preview retrieved successfully",
    data: preview,
  })
})

const updatePreview = catchAsync(async (req, res) => {
  const preview = await PreviewServices.updatePreview(req.params.id, req.body)

  sendResponse(res, {
    statusCode: 200,
    message: "Preview updated successfully",
    data: preview,
  })
})

const deletePreview = catchAsync(async (req, res) => {
  const preview = await PreviewServices.deletePreview(req.params.id)

  sendResponse(res, {
    statusCode: 200,
    message: "Preview deleted successfully",
    data: preview,
  })
})

const acceptPreview = catchAsync(async (req, res) => {
  const preview = await PreviewServices.acceptPreview(req.params.id)

  sendResponse(res, {
    statusCode: 200,
    message: "Preview accepted successfully",
    data: preview,
  })
})

const rejectPreview = catchAsync(async (req, res) => {
  const preview = await PreviewServices.rejectPreview(req.params.id)

  sendResponse(res, {
    statusCode: 200,
    message: "Preview rejected successfully",
    data: preview,
  })
})

export const PreviewControllers = {
  createPreview,
  getTaskPreview,
  updatePreview,
  deletePreview,
  acceptPreview,
  rejectPreview,
}
