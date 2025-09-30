import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../../shared/sendResponse"
import { SubjectServices } from "./subject.service"

const createSubject = catchAsync(async (req, res) => {
  const subject = await SubjectServices.createSubject(req.body)
  sendResponse(res, {
    statusCode: 200,
    message: "Subject created successfully",
    data: subject,
  })
})

const getAllSubjects = catchAsync(async (req, res) => {
  const subjects = await SubjectServices.getAllSubjects(req.query)
  sendResponse(res, {
    statusCode: 200,
    message: "Subjects retrieved successfully",
    data: subjects,
  })
})

const getSingleSubject = catchAsync(async (req, res) => {
  const subjectId = req.params.id
  const subject = await SubjectServices.getSingleSubject(subjectId)
  sendResponse(res, {
    statusCode: 200,
    message: "Subject retrieved successfully",
    data: subject,
  })
})

const updateSubject = catchAsync(async (req, res) => {
  const subjectId = req.params.id
  const subject = await SubjectServices.updateSubject(subjectId, req.body)
  sendResponse(res, {
    statusCode: 200,
    message: "Subject updated successfully",
    data: subject,
  })
})

const deleteSubject = catchAsync(async (req, res) => {
  const subjectId = req.params.id
  const subject = await SubjectServices.deleteSubject(subjectId)
  sendResponse(res, {
    statusCode: 200,
    message: "Subject deleted successfully",
    data: subject,
  })
})

export const SubjectControllers = {
  createSubject,
  getAllSubjects,
  getSingleSubject,
  updateSubject,
  deleteSubject,
}
