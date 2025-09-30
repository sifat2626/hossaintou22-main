import httpStatus from "http-status"
import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../../shared/sendResponse"
import { userService } from "./user.services"
import { Request, Response } from "express"

const createUser = catchAsync(async (req: Request, res: Response) => {
  const result = await userService.createUserIntoDb(req.body)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "User Registered successfully!",
    data: result,
  })
})

// get all user form db
const getUsers = catchAsync(async (req: Request, res: Response) => {
  const result = await userService.getUsersFromDb(req.query)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Users retrieve successfully!",
    data: result,
  })
})

const updateProfile = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user.id
  const result = await userService.updateProfile(userId, req.body)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Profile updated successfully!",
    data: result,
  })
})

// *! update user role and account status
const updateUser = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id
  const result = await userService.updateUserIntoDb(req.body, id)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "User updated successfully!",
    data: result,
  })
})

// *! block user
const blockUser = catchAsync(async (req: Request, res: Response) => {
  const userId = req.params.id
  const result = await userService.blockUser(userId)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "User blocked successfully!",
    data: result,
  })
})

// *! unblock user
const unblockUser = catchAsync(async (req: Request, res: Response) => {
  const userId = req.params.id
  const result = await userService.unblockUser(userId)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "User unblocked successfully!",
    data: result,
  })
})

const getUserById = catchAsync(async (req: Request, res: Response) => {
  const userId = req.params.id
  const result = await userService.getUserById(userId)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "User retrieved successfully!",
    data: result,
  })
})

export const userController = {
  createUser,
  getUsers,
  updateProfile,
  blockUser,
  unblockUser,
  updateUser,
  getUserById,
}
