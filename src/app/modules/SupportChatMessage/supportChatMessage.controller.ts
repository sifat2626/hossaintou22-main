import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../../shared/sendResponse"
import { SupportChatMessageServices } from "./supportChatMessage.service"

const createSupportMessage = catchAsync(async (req, res) => {
  const userId = req.user.id
  const { roomId, message } = req.body

  const supportMessage = await SupportChatMessageServices.createSupportMessage(
    userId,
    roomId,
    message
  )

  sendResponse(res, {
    statusCode: 200,
    message: "Support message created successfully",
    data: supportMessage,
  })
})

const getSupportMessages = catchAsync(async (req, res) => {
  const { roomId } = req.params
  const query = req.query

  const supportMessages = await SupportChatMessageServices.getSupportMessages(
    roomId,
    query
  )

  sendResponse(res, {
    statusCode: 200,
    message: "Support messages retrieved successfully",
    data: supportMessages,
  })
})

const getSupportMessageById = catchAsync(async (req, res) => {
  const { messageId } = req.params

  const supportMessage = await SupportChatMessageServices.getSupportMessageById(
    messageId
  )

  sendResponse(res, {
    statusCode: 200,
    message: "Support message retrieved successfully",
    data: supportMessage,
  })
})

const getLastMessage = catchAsync(async (req, res) => {
  const { roomId } = req.params
  const lastMessage = await SupportChatMessageServices.getLastMessage(roomId)
  sendResponse(res, {
    statusCode: 200,
    message: "Last support message retrieved successfully",
    data: lastMessage,
  })
})

export const SupportChatMessageController = {
  createSupportMessage,
  getSupportMessages,
  getSupportMessageById,
  getLastMessage,
}
