import { AssignmentChatRoom } from "@prisma/client"
import ApiError from "../../../errors/ApiErrors"
import prisma from "../../../shared/prisma"
import { getReciverSocketId, getSocketInstance } from "../../socketHandler"

const createAssignmentChatRoom = async (taskId: string, teacherId: string) => {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
  })

  if (!task) {
    throw new ApiError(404, "Task not found")
  }

  const studentId = task.userId

  const existingRoom = await prisma.assignmentChatRoom.findFirst({
    where: {
      taskId,
      teacherId,
    },
  })

  if (existingRoom) {
    throw new ApiError(
      400,
      "Chat room already exists for this task and student-teacher pair"
    )
  }

  const assignmentChatRoom = await prisma.assignmentChatRoom.create({
    data: {
      taskId,
      studentId,
      teacherId,
    },
  })

  // const io = getSocketInstance()
  // if (!io) {
  //   throw new ApiError(500, "Socket instance not initialized")
  // }

  // const teacherSocketId = getReciverSocketId(teacherId)

  // io.to(teacherSocketId).emit("join_chat_room", assignmentChatRoom.id)

  return assignmentChatRoom
}

const getAllAssignmentChatRooms = async (query: any) => {
  const { page = 1, limit = 10, teacherId, taskId } = query
  const skip = (page - 1) * limit
  const take = limit
  const whereConditions: any = {}
  if (teacherId) {
    whereConditions.teacherId = teacherId
  }

  if (taskId) {
    whereConditions.taskId = taskId
  }
  const total = await prisma.assignmentChatRoom.count({
    where: whereConditions,
  })
  const assignmentChatRooms = await prisma.assignmentChatRoom.findMany({
    where: whereConditions,
    skip: skip,
    take: take,
    include: {
      task: true,
      student: true,
      teacher: true,
    },
  })

  return {
    meta: {
      total: total,
      page: Number(page),
      limit: Number(limit),
    },
    assignmentChatRooms: assignmentChatRooms,
  }
}

export const getAssignmentChatRoomById = async (id: string) => {
  const assignmentChatRoom = await prisma.assignmentChatRoom.findUnique({
    where: { id },
    include: {
      task: true,
      student: true,
      teacher: true,
    },
  })

  if (!assignmentChatRoom) {
    throw new ApiError(404, "Assignment chat room not found")
  }

  return assignmentChatRoom
}

const getAssignmentChatRoomsByTeacherId = async (teacherId: string) => {
  const assignmentChatRooms = await prisma.assignmentChatRoom.findMany({
    where: { teacherId },
    include: {
      task: true,
      student: true,
      teacher: true,
    },
  })

  if (!assignmentChatRooms || assignmentChatRooms.length === 0) {
    throw new ApiError(404, "No assignment chat rooms found for this teacher")
  }

  return assignmentChatRooms
}

const getAssignmentChatRoomsByStudentId = async (
  studentId: string,
  query: any
) => {
  const { limit = 10, page = 1, taskId } = query
  const skip = (Number(page) - 1) * limit
  const take = Number(limit)

  const whereConditions: any = {
    studentId,
  }

  if (taskId) {
    whereConditions.taskId = taskId
  }
  const assignmentChatRooms = await prisma.assignmentChatRoom.findMany({
    where: whereConditions,
    skip: skip,
    take: take,
    include: {
      task: true,
      student: true,
      teacher: true,
    },
  })
  if (!assignmentChatRooms || assignmentChatRooms.length === 0) {
    throw new ApiError(404, "No assignment chat rooms found for this student")
  }
  return assignmentChatRooms
}

const getAssignmentRoomLastMessage = async (roomId: string) => {
  const room = await prisma.assignmentChatRoom.findUnique({
    where: { id: roomId },
    include: {
      task: true,
      student: true,
      teacher: true,
    },
  })

  if (!room) {
    throw new ApiError(404, "Assignment chat room not found")
  }

  const lastMessage = await prisma.assignmentChatMessage.findFirst({
    where: { roomId },
    orderBy: { createdAt: "desc" },
  })

  // if (!lastMessage) {
  //   throw new ApiError(404, "No messages found in this assignment chat room")
  // }
  return lastMessage
}

export const AssignmentChatServices = {
  createAssignmentChatRoom,
  getAllAssignmentChatRooms,
  getAssignmentChatRoomById,
  getAssignmentChatRoomsByTeacherId,
  getAssignmentChatRoomsByStudentId,
  getAssignmentRoomLastMessage,

  // Add other methods as needed
}
