import httpStatus from "http-status"
import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../../shared/sendResponse"
import { BidServices } from "./bid.service"
import ApiError from "../../../errors/ApiErrors"
import { BidStatus } from "@prisma/client"
import prisma from "../../../shared/prisma"

const createBid = catchAsync(async (req, res) => {
  const userId = req.user.id

  const teacher = await prisma.teacher.findUnique({
    where: { userId },
  })

  if (!teacher) {
    throw new ApiError(httpStatus.NOT_FOUND, "Teacher not found")
  }

  const bidData = { ...req.body, teacherId: teacher.id }
  const bid = await BidServices.createBid(bidData)

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    message: "Bid created successfully",
    data: bid,
  })
})

const getAllBids = catchAsync(async (req, res) => {
  const bids = await BidServices.getAllBids(req.query)

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Bids retrieved successfully",
    data: bids,
  })
})

const getSingleBid = catchAsync(async (req, res) => {
  const bid = await BidServices.getSingleBid(req.params.id)

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Bid retrieved successfully",
    data: bid,
  })
})

const getMyBids = catchAsync(async (req, res) => {
  const userId = req.user.id
  const teacher = await prisma.teacher.findUnique({
    where: { userId },
  })

  if (!teacher) {
    throw new ApiError(httpStatus.NOT_FOUND, "Teacher not found")
  }

  const bids = await BidServices.getMyBids(teacher.id, req.query)

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "My bids retrieved successfully",
    data: bids,
  })
})

const getAllUserBids = catchAsync(async (req, res) => {
  const userId = req.user.id
  const bids = await BidServices.getAllUserBids(userId, req.query)

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "User bids retrieved successfully",
    data: bids,
  })
})

const updateBid = catchAsync(async (req, res) => {
  const bid = await BidServices.updateBid(req.params.id, req.body)

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Bid updated successfully",
    data: bid,
  })
})

const deleteBid = catchAsync(async (req, res) => {
  const bid = await BidServices.deleteBid(req.params.id)

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Bid deleted successfully",
    data: bid,
  })
})

const acceptBid = catchAsync(async (req, res) => {
  const userId = req.user.id
  const { paymentMethodId } = req.body
  const bid = await BidServices.getSingleBid(req.params.id)

  if (!bid) {
    throw new ApiError(httpStatus.NOT_FOUND, "Bid not found")
  }

  if (bid.status !== BidStatus.PENDING) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Bid is not pending")
  }

  const task = await prisma.task.findUnique({
    where: { id: bid.taskId },
  })
  if (!task) {
    throw new ApiError(httpStatus.NOT_FOUND, "Task not found")
  }

  if (bid.task.userId !== userId) {
    throw new ApiError(400, "You are not the owner of this task")
  }
  const acceptedBid = await BidServices.acceptBid(
    req.params.id,
    paymentMethodId
  )

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Bid accepted successfully",
    data: acceptedBid,
  })
})

export const BidControllers = {
  createBid,
  getAllBids,
  getMyBids,
  getAllUserBids,
  getSingleBid,
  updateBid,
  deleteBid,
  acceptBid,
}
