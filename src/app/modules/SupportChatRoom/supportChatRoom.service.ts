import { UserRole } from "@prisma/client"
import ApiError from "../../../errors/ApiErrors"
import prisma from "../../../shared/prisma"

const createSupportChatRoom = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  })

  if (!user) {
    throw new ApiError(404, "User not found")
  }

  if (user.role === UserRole.ADMIN) {
    throw new ApiError(403, "Admins cannot create support chat rooms")
  }

  const existingRoom = await prisma.supportChatRoom.findFirst({
    where: { userId },
  })
  if (existingRoom) {
    throw new ApiError(400, "Support chat room already exists for this user")
  }
  const supportChatRoom = await prisma.$transaction(async (tx) => {
    const supportChatRoom = await tx.supportChatRoom.create({
      data: {
        userId,
      },
    })

    const adminUser = await tx.user.findFirst({
      where: { role: UserRole.ADMIN },
    })

    if (!adminUser) {
      throw new ApiError(404, "Admin user not found")
    }

    // Optionally, you can create an initial message or perform other actions here
    await tx.supportChatMessage.create({
      data: {
        userId: adminUser.id,
        roomId: supportChatRoom.id,
        message: "Welcome to the support chat room!",
      },
    })

    return supportChatRoom
  })

  // const io = getSocketInstance()
  // io.emit("join_chat_room", supportChatRoom.id)

  return supportChatRoom
}

const getSupportChatRoomByUserId = async (userId: string) => {
  const supportChatRoom = await prisma.supportChatRoom.findFirst({
    where: { userId },
    include: {
      user: true,
    },
  })

  if (!supportChatRoom) {
    throw new ApiError(404, "Support chat room not found for this user")
  }

  return supportChatRoom
}

const getSupportChatRoomById = async (roomId: string) => {
  const supportChatRoom = await prisma.supportChatRoom.findUnique({
    where: { id: roomId },
    include: {
      user: true,
    },
  })

  if (!supportChatRoom) {
    throw new ApiError(404, "Support chat room not found")
  }

  return supportChatRoom
}

const getAllSupportChatRooms = async (query: any) => {
  const { page = 1, limit = 10 } = query
  const skip = (Number(page) - 1) * limit
  const take = Number(limit)

  const whereConditions: any = {}

  const totalCount = await prisma.supportChatRoom.count({
    where: whereConditions,
  })

  const supportChatRooms = await prisma.supportChatRoom.findMany({
    where: whereConditions,
    skip,
    take,
    include: {
      user: true,
    },
  })

  if (!supportChatRooms || supportChatRooms.length === 0) {
    throw new Error("No support chat rooms found")
  }

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      totalCount,
    },
    data: supportChatRooms,
  }
}

export const SupportChatRoomServices = {
  createSupportChatRoom,
  getSupportChatRoomByUserId,
  getSupportChatRoomById,
  getAllSupportChatRooms,
}
