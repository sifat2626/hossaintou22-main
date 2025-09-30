import { Bid, BidStatus, TaskStatus } from "@prisma/client"
import ApiError from "../../../errors/ApiErrors"
import prisma from "../../../shared/prisma"
import { StripeOneTimePayment } from "../../utils/stripeOneTime"
import { getReciverSocketId, getSocketInstance } from "../../socketHandler"
import { get } from "http"

const createBid = async (payload: Bid) => {
  const { taskId, teacherId } = payload

  if (!teacherId) {
    throw new ApiError(400, "Teacher ID is required")
  }

  const teacher = await prisma.teacher.findUnique({
    where: { id: teacherId },
    include: {
      user: true,
    },
  })

  if (!teacher) {
    throw new ApiError(404, "Teacher not found")
  }

  if (!taskId) {
    throw new ApiError(400, "Task ID is required")
  }

  const task = await prisma.task.findUnique({
    where: { id: taskId },
  })

  if (!task) {
    throw new ApiError(404, "Task not found")
  }

  const existingBid = await prisma.bid.findFirst({
    where: {
      taskId,
      teacherId,
    },
  })

  if (existingBid) {
    throw new ApiError(400, "Bid already exists for this task and teacher")
  }

  if (task.status !== TaskStatus.PENDING) {
    throw new ApiError(400, "Task is not pending")
  }

  const bid = await prisma.bid.create({
    data: payload,
  })

  const io = getSocketInstance()
  const recieverId = task.userId
  const recieverSocketId = getReciverSocketId(recieverId)
  if (recieverSocketId) {
    const bidData = await prisma.bid.findUnique({
      where: { id: bid.id },
      include: {
        task: {
          include: {
            subject: true,
            user: true,
          },
        },
        teacher: {
          include: {
            user: true,
          },
        },
      },
    })
    io.to(recieverSocketId).emit("new_bid", {
      message: "You have a new bid for your task",
      bid: bidData,
    })
  }

  return bid
}

const getAllBids = async (query: any) => {
  const { page = 1, limit = 10, taskId } = query
  const skip = (Number(page) - 1) * Number(limit)
  const take = Number(limit)

  const whereConditions: any = {}
  if (taskId) {
    whereConditions.taskId = taskId
  }

  const bidsCount = await prisma.bid.count({
    where: whereConditions,
  })

  const bids = await prisma.bid.findMany({
    where: whereConditions,
    skip: skip,
    take: take,
    orderBy: {
      createdAt: "desc",
    },
    include: {
      task: {
        include: {
          subject: true,
          user: true,
        },
      },
      // teacher: true,
    },
  })

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      total: bidsCount,
    },
    data: bids,
  }
}

const getSingleBid = async (id: string) => {
  const bid = await prisma.bid.findUnique({
    where: { id },
    include: {
      task: {
        include: {
          subject: true,
          user: true,
        },
      },
      teacher: {
        include: {
          user: true,
        },
      },
    },
  })

  if (!bid) {
    throw new ApiError(404, "Bid not found")
  }

  return bid
}

const getMyBids = async (userId: string, query: any) => {
  const { page = 1, limit = 10 } = query
  const skip = (Number(page) - 1) * Number(limit)
  const take = Number(limit)

  const bidsCount = await prisma.bid.count({
    where: {
      teacherId: userId,
    },
  })

  const bids = await prisma.bid.findMany({
    where: {
      teacherId: userId,
    },
    skip: skip,
    take: take,
    orderBy: {
      createdAt: "desc",
    },
    include: {
      task: true,
      teacher: true,
    },
  })

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      total: bidsCount,
      totalPages: Math.ceil(bidsCount / limit),
    },
    data: bids,
  }
}

const getAllUserBids = async (userId: string, query: any) => {
  const { page = 1, limit = 10, taskId } = query
  const skip = (Number(page) - 1) * Number(limit)
  const take = Number(limit)

  const whereConditions: any = {
    task: {
      userId,
    },
  }

  if (taskId) {
    whereConditions.taskId = taskId
  }

  const bidsCount = await prisma.bid.count({
    where: whereConditions,
  })

  const bids = await prisma.bid.findMany({
    where: whereConditions,
    skip: skip,
    take: take,
    orderBy: {
      createdAt: "desc",
    },
    include: {
      task: {
        include: {
          subject: true,
          user: true,
        },
      },
      teacher: {
        include: {
          user: true,
        },
      },
    },
  })

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      total: bidsCount,
      totalPages: Math.ceil(bidsCount / limit),
    },
    data: bids,
  }
}

const updateBid = async (
  id: string,
  payload: {
    amount?: number
  }
) => {
  const bid = await prisma.bid.findUnique({
    where: { id },
    include: {
      task: true,
      teacher: {
        include: {
          user: true,
        },
      },
    },
  })

  if (!bid) {
    throw new ApiError(404, "Bid not found")
  }

  if (bid.status !== BidStatus.PENDING) {
    throw new ApiError(400, "Bid is not pending")
  }

  const updatedBid = await prisma.bid.update({
    where: { id },
    data: payload,
  })

  const io = getSocketInstance()
  const recieverId = bid.task.userId
  const recieverSocketId = getReciverSocketId(recieverId)
  if (recieverSocketId) {
    io.to(recieverSocketId).emit("bid_updated", {
      message: "A bid has been updated for your task",
      bid: updatedBid,
    })
  }

  return updatedBid
}

const deleteBid = async (id: string) => {
  const bid = await prisma.bid.findUnique({
    where: { id },
    include: {
      task: true,
      teacher: {
        include: {
          user: true,
        },
      },
    },
  })

  if (!bid) {
    throw new ApiError(404, "Bid not found")
  }

  if (bid.status !== BidStatus.PENDING) {
    throw new ApiError(400, "Bid is not pending")
  }

  await prisma.bid.delete({
    where: { id },
  })

  const io = getSocketInstance()
  const recieverId = bid.task.userId
  const recieverSocketId = getReciverSocketId(recieverId)
  if (recieverSocketId) {
    io.to(recieverSocketId).emit("bid_deleted", {
      message: "A bid has been deleted for your task",
      bidId: id,
    })
  }

  return bid
}

const acceptBid = async (id: string, paymentMethodId: string) => {
  const bid = await prisma.bid.findUnique({
    where: { id },
    include: {
      task: true,
      teacher: {
        include: {
          user: true,
        },
      },
    },
  })

  if (!bid) {
    throw new ApiError(404, "Bid not found")
  }

  const updatedBid = await prisma.$transaction(async (prisma) => {
    const updatedBid = await prisma.bid.update({
      where: {
        id,
      },
      data: {
        status: BidStatus.ACCEPTED,
      },
    })

    const updatedTask = await prisma.task.update({
      where: { id: bid.taskId },
      data: {
        status: TaskStatus.IN_PROGRESS,
        teacherId: bid.teacherId,
        finalPrice: updatedBid.amount,
      },
    })

    if (!updatedTask) {
      throw new ApiError(404, "Task not found")
    }

    if (!updatedTask.teacherId) {
      throw new ApiError(404, "Teacher not found")
    }

    const rejectedBids = await prisma.bid.updateMany({
      where: {
        taskId: bid.taskId,
        id: {
          not: id,
        },
      },
      data: {
        status: BidStatus.REJECTED,
      },
    })

    const payment = await StripeOneTimePayment(
      updatedBid.amount,
      updatedTask.userId,
      paymentMethodId
    )
    if (!payment) {
      throw new ApiError(400, "Payment failed")
    }

    await prisma.payment.create({
      data: {
        amount: updatedBid.amount,
        taskId: updatedTask.id,
        intentId: payment.id,
      },
    })

    return updatedBid
  })

  const io = getSocketInstance()
  const recieverId = bid.task.userId
  const recieverSocketId = getReciverSocketId(recieverId)
  if (recieverSocketId) {
    io.to(recieverSocketId).emit("bid_accepted", {
      message: "Your bid has been accepted for the task",
      bid: updatedBid,
    })
  }

  return updatedBid
}

export const BidServices = {
  createBid,
  getAllBids,
  getMyBids,
  getAllUserBids,
  getSingleBid,
  updateBid,
  deleteBid,
  acceptBid,
}
