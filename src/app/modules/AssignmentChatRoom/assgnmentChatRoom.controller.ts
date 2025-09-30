import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../../shared/sendResponse"
import { AssignmentChatServices } from "./assignmentChatRoom.service"

const createAssignmentChatRoom = catchAsync(async (req, res) => {
  // const teacherId = req.user.id
  const { taskId, teacherId } = req.body
  const assignmentChatRoom =
    await AssignmentChatServices.createAssignmentChatRoom(taskId, teacherId)

  sendResponse(res, {
    statusCode: 200,
    message: "Assignment chat room created successfully",
    data: assignmentChatRoom,
  })
})

const getAllAssignmentChatRooms = catchAsync(async (req, res) => {
  const assignmentChatRooms =
    await AssignmentChatServices.getAllAssignmentChatRooms(req.query)

  sendResponse(res, {
    statusCode: 200,
    message: "All assignment chat rooms retrieved successfully",
    data: assignmentChatRooms,
  })
})

const getAssignmentChatRoomById = catchAsync(async (req, res) => {
  const { id } = req.params
  const assignmentChatRoom =
    await AssignmentChatServices.getAssignmentChatRoomById(id)

  sendResponse(res, {
    statusCode: 200,
    message: "Assignment chat room retrieved successfully",
    data: assignmentChatRoom,
  })
})

const getAssignmentChatRoomsByTeacherId = catchAsync(async (req, res) => {
  const teacherId = req.user.id
  const assignmentChatRooms =
    await AssignmentChatServices.getAssignmentChatRoomsByTeacherId(teacherId)

  sendResponse(res, {
    statusCode: 200,
    message: "Assignment chat rooms for teacher retrieved successfully",
    data: assignmentChatRooms,
  })
})

const getAssignmentChatRoomsByStudentId = catchAsync(async (req, res) => {
  const studentId = req.user.id
  const assignmentChatRooms =
    await AssignmentChatServices.getAssignmentChatRoomsByStudentId(
      studentId,
      req.query
    )

  sendResponse(res, {
    statusCode: 200,
    message: "Assignment chat rooms for student retrieved successfully",
    data: assignmentChatRooms,
  })
})

const getAssignmentRoomLastMessage = catchAsync(async (req, res) => {
  const { roomId } = req.params
  const lastMessage = await AssignmentChatServices.getAssignmentRoomLastMessage(
    roomId
  )
  sendResponse(res, {
    statusCode: 200,
    message: "Last message retrieved successfully",
    data: lastMessage,
  })
})

export const AssignmentChatRoomController = {
  createAssignmentChatRoom,
  getAllAssignmentChatRooms,
  getAssignmentChatRoomById,
  getAssignmentChatRoomsByTeacherId,
  getAssignmentChatRoomsByStudentId,
  getAssignmentRoomLastMessage,
}
