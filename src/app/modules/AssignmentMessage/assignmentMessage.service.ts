import { AssignmentChatMessage } from "@prisma/client"
import prisma from "../../../shared/prisma"
import ApiError from "../../../errors/ApiErrors"
import { getSocketInstance } from "../../socketHandler"
import { sendEmail } from "../../utils/sendEmail"
import config from "../../../config"

const createAssignmentMessage = async (
  userId: string,
  roomId: string,
  message: string
) => {
  const room = await prisma.assignmentChatRoom.findUnique({
    where: { id: roomId },
  })

  if (!room) {
    throw new Error("Assignment chat room not found")
  }

  // Check if the user is part of the room

  const isUserInRoom = await prisma.assignmentChatRoom.findFirst({
    where: {
      id: roomId,
      OR: [{ teacherId: userId }, { studentId: userId }],
    },
  })
  if (!isUserInRoom) {
    throw new Error("User is not part of this assignment chat room")
  }

  // Create the assignment chat message
  if (!message || message.trim() === "") {
    throw new Error("Message cannot be empty")
  }

  if (message.length > 500) {
    throw new Error("Message exceeds maximum length of 500 characters")
  }

  // Create the assignment chat message
  if (!userId || !roomId) {
    throw new ApiError(400, "User ID and Room ID are required")
  }

  const assignmentMessage = await prisma.assignmentChatMessage.create({
    data: {
      userId,
      roomId,
      message,
    },
  })

  const io = getSocketInstance()
  io.to(roomId).emit("new_message", assignmentMessage)

  //send message to admin about seacher and student chat
  const messageTemplate = `
  <div style="font-family: Arial, sans-serif; background-color:#f9fafb; padding:20px;">
    <div style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:10px; box-shadow:0 4px 8px rgba(0,0,0,0.1); overflow:hidden;">
      
      <!-- Header -->
      <div style="background:#4f46e5; color:#ffffff; padding:16px; text-align:center; font-size:20px; font-weight:bold;">
        📩 New Assignment Message
      </div>

      <!-- Body -->
      <div style="padding:24px; color:#333; font-size:16px; line-height:1.5;">
        <p style="margin:0 0 10px;">Hello,</p>
        <p style="margin:0 0 15px;">
          You’ve received a new message in <strong>Assignment Room</strong>.
        </p>

        <div style="background:#f3f4f6; border-left:4px solid #4f46e5; padding:12px 16px; margin:16px 0; border-radius:6px;">
          <p style="margin:4px 0;"><strong>From:</strong> ${userId}</p>
          <p style="margin:4px 0;"><strong>Room ID:</strong> ${roomId}</p>
          <p style="margin:4px 0;"><strong>Message:</strong> ${message}</p>
        </div>

        <p style="font-size:14px; color:#6b7280; margin-top:20px;">
          Please log in to your dashboard to reply.
        </p>
      </div>
    </div>
  </div>
`

  await sendEmail(config.email!, "New Assignment Message", messageTemplate)

  return assignmentMessage
}

const getAssignmentMessages = async (roomId: string, query: any) => {
  const { page = 1, limit = 10 } = query
  const skip = (page - 1) * limit

  const messages = await prisma.assignmentChatMessage.findMany({
    where: { roomId },
    // skip,
    // take: limit,
    orderBy: { createdAt: "asc" },
  })

  const totalMessages = await prisma.assignmentChatMessage.count({
    where: { roomId },
  })

  return {
    messages,
    totalPages: Math.ceil(totalMessages / limit),
    currentPage: page,
  }
}

const getAssignmentMessageById = async (messageId: string) => {
  const message = await prisma.assignmentChatMessage.findUnique({
    where: { id: messageId },
  })

  if (!message) {
    throw new ApiError(404, "Assignment message not found")
  }

  return message
}

export const AssignmentMessageServices = {
  createAssignmentMessage,
  getAssignmentMessages,
  getAssignmentMessageById,
}
