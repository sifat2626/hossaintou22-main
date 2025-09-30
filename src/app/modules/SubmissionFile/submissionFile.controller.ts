import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../../shared/sendResponse"
import { SubmissionFileServices } from "./submissionFile.service"

const createSubmissionFile = catchAsync(async (req, res) => {
  const userId = req.user.id
  const submissionFile = await SubmissionFileServices.createSubmissionFile(
    req.body,
    userId
  )

  sendResponse(res, {
    statusCode: 200,
    message: "Submission file created successfully",
    data: submissionFile,
  })
})

const getTaskSubmissionFile = catchAsync(async (req, res) => {
  const submissionFile = await SubmissionFileServices.getTaskSubmissionFile(
    req.params.id
  )
  sendResponse(res, {
    statusCode: 200,
    message: "Submission file retrieved successfully",
    data: submissionFile,
  })
})

const updateSubmissionFile = catchAsync(async (req, res) => {
  const submissionFile = await SubmissionFileServices.updateSubmissionFile(
    req.params.id,
    req.body
  )

  sendResponse(res, {
    statusCode: 200,
    message: "Submission file updated successfully",
    data: submissionFile,
  })
})

const deleteSubmissionFile = catchAsync(async (req, res) => {
  const submissionFile = await SubmissionFileServices.deleteSubmissionFile(
    req.params.id
  )

  sendResponse(res, {
    statusCode: 200,
    message: "Submission file deleted successfully",
    data: submissionFile,
  })
})

const viewSubmissionFile = catchAsync(async (req, res) => {
  const submissionFile = await SubmissionFileServices.viewSubmissionFile(
    req.params.id,
    req.user.id
  )

  sendResponse(res, {
    statusCode: 200,
    message: "Submission file viewed successfully",
    data: submissionFile,
  })
})

export const SubmissionFileControllers = {
  createSubmissionFile,
  getTaskSubmissionFile,
  updateSubmissionFile,
  deleteSubmissionFile,
  viewSubmissionFile,
}
