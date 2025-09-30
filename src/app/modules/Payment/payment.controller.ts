import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../../shared/sendResponse"
import { paymentService } from "./payment.service"

const getAllPayments = catchAsync(async (req, res) => {
  const payments = await paymentService.getAllPayments(req.query)
  sendResponse(res, {
    statusCode: 200,
    message: "Payments retrieved successfully",
    data: payments,
  })
})

const markPaymentAsPaid = catchAsync(async (req, res) => {
  const { id } = req.params
  const payment = await paymentService.markPaymentAsPaid(id)
  sendResponse(res, {
    statusCode: 200,
    message: "Payment marked as paid successfully",
    data: payment,
  })
})

const getPaymentById = catchAsync(async (req, res) => {
  const { id } = req.params
  const payment = await paymentService.getPaymentById(id)
  sendResponse(res, {
    statusCode: 200,
    message: "Payment retrieved successfully",
    data: payment,
  })
})

const refundPayment = catchAsync(async (req, res) => {
  const { taskId } = req.params
  const { percentage } = req.body
  const refund = await paymentService.refundPayment(taskId, percentage)
  sendResponse(res, {
    statusCode: 200,
    message: "Payment refunded successfully",
    data: refund,
  })
})

export const paymentController = {
  getAllPayments,
  markPaymentAsPaid,
  getPaymentById,
  refundPayment,
}
