import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../../shared/sendResponse"
import { AssignmentMessageServices } from "./assignmentMessage.service"

const createAssignmentMessage = catchAsync(async (req, res) => {
  const userId = req.user.id
  const { roomId, message } = req.body

  const assignmentMessage =
    await AssignmentMessageServices.createAssignmentMessage(
      userId,
      roomId,
      message
    )

  sendResponse(res, {
    statusCode: 200,
    message: "Assignment message created successfully",
    data: assignmentMessage,
  })
})

const getAssignmentMessages = catchAsync(async (req, res) => {
  const { roomId } = req.params
  const query = req.query

  const assignmentMessages =
    await AssignmentMessageServices.getAssignmentMessages(roomId, query)

  sendResponse(res, {
    statusCode: 200,
    message: "Assignment messages retrieved successfully",
    data: assignmentMessages,
  })
})

const getAssignmentMessageById = catchAsync(async (req, res) => {
  const { messageId } = req.params

  const assignmentMessage =
    await AssignmentMessageServices.getAssignmentMessageById(messageId)

  sendResponse(res, {
    statusCode: 200,
    message: "Assignment message retrieved successfully",
    data: assignmentMessage,
  })
})

export const AssignmentMessageController = {
  createAssignmentMessage,
  getAssignmentMessages,
  getAssignmentMessageById,
}
