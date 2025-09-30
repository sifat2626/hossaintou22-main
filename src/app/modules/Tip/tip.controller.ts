import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../../shared/sendResponse"
import { TipServices } from "./tip.service"

const giveTip = catchAsync(async (req, res) => {
  const { amount, teacherId, paymentMethodId } = req.body
  const userId = req.user.id

  const tip = await TipServices.giveTip(
    amount,
    teacherId,
    userId,
    paymentMethodId
  )
  sendResponse(res, {
    statusCode: 200,
    message: "Tip given successfully",
    data: tip,
  })
})

const getAllTips = catchAsync(async (req, res) => {
  const tips = await TipServices.getAllTips(req.query)
  sendResponse(res, {
    statusCode: 200,
    message: "Tips retrieved successfully",
    data: tips,
  })
})

const markTipAsPaid = catchAsync(async (req, res) => {
  const { tipId } = req.params
  const tip = await TipServices.markTipAsPaid(tipId)
  sendResponse(res, {
    statusCode: 200,
    message: "Tip marked as paid successfully",
    data: tip,
  })
})

const getTipById = catchAsync(async (req, res) => {
  const { id } = req.params
  const tip = await TipServices.getTipById(id)
  sendResponse(res, {
    statusCode: 200,
    message: "Tip retrieved successfully",
    data: tip,
  })
})

export const tipController = {
  giveTip,
  getAllTips,
  markTipAsPaid,
  getTipById,
}
