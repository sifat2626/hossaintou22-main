import { TaskStatus } from "@prisma/client"
import ApiError from "../../../errors/ApiErrors"
import prisma from "../../../shared/prisma"
import { stripe } from "../../utils/stripe"
import { sendEmail } from "../../utils/sendEmail"

const getAllPayments = async (query: any) => {
  const { limit = 10, page = 1, userId, status } = query
  const skip = (page - 1) * limit

  const whereConditions: any = {}
  if (userId) {
    whereConditions.userId = userId
  }

  if (status) {
    whereConditions.status = status
  }

  const totalPayments = await prisma.payment.count({
    where: whereConditions,
  })

  const payments = await prisma.payment.findMany({
    skip,
    take: Number(limit),
    where: whereConditions,
    include: {
      task: {
        include: {
          user: true,
          teacher: {
            include: {
              user: true,
            },
          },
        },
      },
    },
  })

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      total: totalPayments,
      totalPages: Math.ceil(totalPayments / limit),
    },
    data: payments,
  }
}

const markPaymentAsPaid = async (paymentId: string) => {
  const payment = await prisma.payment.update({
    where: { id: paymentId },
    data: { isPaid: true },
  })
  return payment
}

const getPaymentById = async (id: string) => {
  const payment = await prisma.payment.findUnique({
    where: { id },
  })
  if (!payment) {
    throw new Error("Payment not found")
  }
  return payment
}

const refundPayment = async (taskId: string, percentage: number) => {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      user: true,
      Payment: true,
    },
  })

  if (!task?.Payment) {
    throw new ApiError(404, "Payment not found")
  }

  if (!task) {
    throw new ApiError(404, "Task not found")
  }

  const payment = await prisma.payment.findUnique({
    where: { id: task.Payment.id },
  })
  if (!payment) {
    throw new Error("Payment not found")
  }

  const amountToRefund = Math.round(payment.amount * 100 * (percentage / 100))

  console.log(amountToRefund, payment.amount, percentage)
  const refund = await stripe.refunds.create({
    payment_intent: payment.intentId,
    amount: amountToRefund,
  })

  await prisma.task.update({
    where: { id: taskId },
    data: { status: TaskStatus.REFUNDED },
  })

  await prisma.payment.update({
    where: { id: task.Payment.id },
    data: { amount: payment.amount - amountToRefund },
  })

  const refundEmailTemplate = `
      <div style="
        font-family: Arial, sans-serif;
        border: 2px solid #f44336;
        background-color: #ffebee;
        padding: 20px;
        border-radius: 10px;
        max-width: 420px;
        color: #333;
      ">
        <h2 style="
          color: #f44336;
          margin-bottom: 15px;
          border-bottom: 2px solid #f44336;
          padding-bottom: 6px;
        ">
          💸 Refund Processed
        </h2>
        <p style="margin: 8px 0;"><strong>🧑 Name:</strong> ${
          task.user.name
        }</p>
        <p style="margin: 8px 0;"><strong>📧 Email:</strong> ${
          task.user.email
        }</p>
        <p style="margin: 8px 0;"><strong>🎓 Role:</strong> ${
          task.user.role
        }</p>
        <p style="margin: 8px 0;"><strong>🎓 Amount:</strong> ${amountToRefund}</p>
        <p style="margin: 8px 0;"><strong>📅 Task Created On:</strong> ${task.createdAt.toLocaleString()}</p>
        <p style="
          margin-top: 20px;
          color: #d32f2f;
          font-weight: bold;
          font-size: 1.1em;
        ">
          ✅ Your refund has been processed successfully.
        </p>
      </div>
    `

  await sendEmail(task.user.email, "Refund Processed", refundEmailTemplate)

  return refund
}

export const paymentService = {
  getAllPayments,
  markPaymentAsPaid,
  getPaymentById,
  refundPayment,
}
