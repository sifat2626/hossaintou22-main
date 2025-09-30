import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../../shared/sendResponse"
import { SuccessStatsServices } from "./successStats.service"

const createSuccessStats = catchAsync(async (req, res) => {
  const successStats = await SuccessStatsServices.createSuccessStats(req.body)

  sendResponse(res, {
    statusCode: 200,
    message: "SuccessStats created successfully",
    data: successStats,
  })
})

const getAllSuccessStatss = catchAsync(async (req, res) => {
  const successStatss = await SuccessStatsServices.getAllSuccessStatss(req.query)

  sendResponse(res, {
    statusCode: 200,
    message: "SuccessStatss retrieved successfully",
    data: successStatss,
  })
})

const getSingleSuccessStats = catchAsync(async (req, res) => {
  const successStats = await SuccessStatsServices.getSingleSuccessStats(req.params.id)

  sendResponse(res, {
    statusCode: 200,
    message: "SuccessStats retrieved successfully",
    data: successStats,
  })
})

const updateSuccessStats = catchAsync(async (req, res) => {
  const successStats = await SuccessStatsServices.updateSuccessStats(req.params.id, req.body)

  sendResponse(res, {
    statusCode: 200,
    message: "SuccessStats updated successfully",
    data: successStats,
  })
})

const deleteSuccessStats = catchAsync(async (req, res) => {
  const successStats = await SuccessStatsServices.deleteSuccessStats(req.params.id)

  sendResponse(res, {
    statusCode: 200,
    message: "SuccessStats deleted successfully",
    data: successStats,
  })
})

export const SuccessStatsControllers = {
  createSuccessStats,
  getAllSuccessStatss,
  getSingleSuccessStats,
  updateSuccessStats,
  deleteSuccessStats,
}
