import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../../shared/sendResponse"
import { SupportChatRoomServices } from "./supportChatRoom.service"

const createSupportChatRoom = catchAsync(async (req, res) => {
  const userId = req.user.id

  const supportChatRoom = await SupportChatRoomServices.createSupportChatRoom(
    userId
  )

  sendResponse(res, {
    statusCode: 200,
    message: "Support chat room created successfully",
    data: supportChatRoom,
  })
})

const getSupportChatRoomByUserId = catchAsync(async (req, res) => {
  const userId = req.user.id

  const supportChatRoom =
    await SupportChatRoomServices.getSupportChatRoomByUserId(userId)

  sendResponse(res, {
    statusCode: 200,
    message: "Support chat room retrieved successfully",
    data: supportChatRoom,
  })
})

const getSupportChatRoomById = catchAsync(async (req, res) => {
  const { roomId } = req.params

  const supportChatRoom = await SupportChatRoomServices.getSupportChatRoomById(
    roomId
  )

  sendResponse(res, {
    statusCode: 200,
    message: "Support chat room retrieved successfully",
    data: supportChatRoom,
  })
})

const getAllSupportChatRooms = catchAsync(async (req, res) => {
  const supportChatRooms = await SupportChatRoomServices.getAllSupportChatRooms(
    req.query
  )

  sendResponse(res, {
    statusCode: 200,
    message: "All support chat rooms retrieved successfully",
    data: supportChatRooms,
  })
})

export const SupportChatRoomController = {
  createSupportChatRoom,
  getSupportChatRoomByUserId,
  getSupportChatRoomById,
  getAllSupportChatRooms,
}
