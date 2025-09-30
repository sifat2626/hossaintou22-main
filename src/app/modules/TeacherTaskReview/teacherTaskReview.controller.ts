import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../../shared/sendResponse"
import { TeacherTaskReviewServices } from "./teacherTaskReview.service"

const createTeacherTaskReview = catchAsync(async (req, res) => {
  const studentId = req.user.id
  const payload = { studentId, ...req.body }
  const teacherTaskReview =
    await TeacherTaskReviewServices.createTeacherTaskReview(payload)

  sendResponse(res, {
    statusCode: 200,
    message: "TeacherTaskReview created successfully",
    data: teacherTaskReview,
  })
})

const getAllTeacherTaskReviews = catchAsync(async (req, res) => {
  const teacherTaskReviews =
    await TeacherTaskReviewServices.getAllTeacherTaskReviews(req.query)

  sendResponse(res, {
    statusCode: 200,
    message: "TeacherTaskReviews retrieved successfully",
    data: teacherTaskReviews,
  })
})

const getSingleTeacherTaskReview = catchAsync(async (req, res) => {
  const teacherTaskReview =
    await TeacherTaskReviewServices.getSingleTeacherTaskReview(req.params.id)

  sendResponse(res, {
    statusCode: 200,
    message: "TeacherTaskReview retrieved successfully",
    data: teacherTaskReview,
  })
})

const updateTeacherTaskReview = catchAsync(async (req, res) => {
  const teacherTaskReview =
    await TeacherTaskReviewServices.updateTeacherTaskReview(
      req.params.id,
      req.body
    )

  sendResponse(res, {
    statusCode: 200,
    message: "TeacherTaskReview updated successfully",
    data: teacherTaskReview,
  })
})

const deleteTeacherTaskReview = catchAsync(async (req, res) => {
  const teacherTaskReview =
    await TeacherTaskReviewServices.deleteTeacherTaskReview(req.params.id)

  sendResponse(res, {
    statusCode: 200,
    message: "TeacherTaskReview deleted successfully",
    data: teacherTaskReview,
  })
})

const getTeacherReviewStats = catchAsync(async (req, res) => {
  const stats = await TeacherTaskReviewServices.getTeacherReviewStats(
    req.params.teacherId
  )
  sendResponse(res, {
    statusCode: 200,
    message: "Teacher review stats retrieved successfully",
    data: stats,
  })
})

export const TeacherTaskReviewControllers = {
  createTeacherTaskReview,
  getAllTeacherTaskReviews,
  getSingleTeacherTaskReview,
  updateTeacherTaskReview,
  deleteTeacherTaskReview,
  getTeacherReviewStats,
}
