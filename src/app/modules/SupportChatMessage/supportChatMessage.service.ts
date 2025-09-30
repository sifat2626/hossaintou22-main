import ApiError from "../../../errors/ApiErrors"
import prisma from "../../../shared/prisma"
import { getSocketInstance } from "../../socketHandler"

const createSupportMessage = async (
  userId: string,
  roomId: string,
  message: string
) => {
  if (!userId || !roomId || !message) {
    throw new Error("User ID, Room ID, and message are required")
  }

  // Check if the support chat room exists
  const room = await prisma.supportChatRoom.findUnique({
    where: { id: roomId },
  })

  if (!room) {
    throw new ApiError(400, "Support chat room not found")
  }

  const supportMessage = await prisma.supportChatMessage.create({
    data: {
      userId,
      roomId,
      message,
    },
  })

  const io = getSocketInstance()
  io.to(roomId).emit("new_message", supportMessage)

  return supportMessage
}

const getSupportMessages = async (roomId: string, query: any) => {
  const { page = 1, limit = 10 } = query
  const skip = (page - 1) * limit
  const take = limit

  const whereConditions: any = {
    roomId,
  }

  const totalCount = await prisma.supportChatMessage.count({
    where: whereConditions,
  })

  const supportMessages = await prisma.supportChatMessage.findMany({
    where: whereConditions,
    // skip,
    // take,
    orderBy: {
      createdAt: "asc",
    },
    include: {
      user: true,
    },
  })

  if (!supportMessages || supportMessages.length === 0) {
    throw new ApiError(404, "No support messages found")
  }

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      total: totalCount,
    },
    data: supportMessages,
  }
}

const getSupportMessageById = async (messageId: string) => {
  const message = await prisma.supportChatMessage.findUnique({
    where: { id: messageId },
    include: {
      user: true,
      room: true,
    },
  })

  if (!message) {
    throw new ApiError(404, "Support message not found")
  }

  return message
}

const getLastMessage = async (roomId: string) => {
  const lastMessage = await prisma.supportChatMessage.findFirst({
    where: { roomId },
    orderBy: { createdAt: "desc" },
  })
  return lastMessage
}

export const SupportChatMessageServices = {
  createSupportMessage,
  getSupportMessages,
  getSupportMessageById,
  getLastMessage,
}
