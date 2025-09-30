import ApiError from "../../../errors/ApiErrors"
import prisma from "../../../shared/prisma"
import { StripeOneTimePayment } from "../../utils/stripeOneTime"

const giveTip = async (
  amount: number,
  teacherId: string,
  userId: string,
  paymentMethodId: string
) => {
  const tipPayment = await StripeOneTimePayment(amount, userId, paymentMethodId)
  if (!tipPayment) {
    throw new ApiError(400, "Payment failed")
  }

  const teacher = await prisma.teacher.findUnique({
    where: { id: teacherId },
  })
  if (!teacher) {
    throw new ApiError(404, "Teacher not found")
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
  })
  if (!user) {
    throw new ApiError(404, "User not found")
  }

  await prisma.tip.create({
    data: {
      amount,
      teacherId,
      userId,
    },
  })
}

const getAllTips = async (query: any) => {
  const {
    limit = 10,
    page = 1,
    teacherId,
    isPaid = false,
    teacherEmail,
  } = query
  const skip = (page - 1) * limit

  const whereConditions: any = {}
  if (teacherId) {
    whereConditions.teacherId = teacherId
  }

  if (isPaid) {
    whereConditions.isPaid = isPaid
  }

  if (teacherEmail) {
    whereConditions.teacher = {
      email: {
        contains: teacherEmail,
        mode: "insensitive",
      },
    }
  }

  const totalTips = await prisma.tip.count({
    where: whereConditions,
  })

  const tips = await prisma.tip.findMany({
    skip,
    take: Number(limit),
    where: whereConditions,
    include: {
      teacher: {
        include: {
          user: true,
        },
      },
      user: true,
    },
  })

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      total: totalTips,
      totalPages: Math.ceil(totalTips / limit),
    },
    data: tips,
  }
}

const markTipAsPaid = async (tipId: string) => {
  const tip = await prisma.tip.findUnique({
    where: { id: tipId },
  })
  if (!tip) {
    throw new ApiError(404, "Tip not found")
  }

  if (tip.isPaid) {
    throw new ApiError(400, "Tip is already marked as paid")
  }

  const updatedTip = await prisma.tip.update({
    where: { id: tipId },
    data: { isPaid: true },
    include: {
      teacher: true,
      user: true,
    },
  })

  return updatedTip
}

const getTipById = async (id: string) => {
  const tip = await prisma.tip.findUnique({
    where: { id },
    include: {
      teacher: true,
      user: true,
    },
  })
  if (!tip) {
    throw new ApiError(404, "Tip not found")
  }
  return tip
}

export const TipServices = {
  giveTip,
  getAllTips,
  markTipAsPaid,
  getTipById,
}
