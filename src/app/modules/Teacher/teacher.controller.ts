import { send } from "process"
import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../../shared/sendResponse"
import { TeacherServices } from "./teacher.service"
import prisma from "../../../shared/prisma"
import ApiError from "../../../errors/ApiErrors"
import { query } from "express"
import { UserRole } from "@prisma/client"

const createTeacher = catchAsync(async (req, res) => {
  const userId = req.user.id
  const { subjectIds, ...teacherData } = req.body
  const teacher = await TeacherServices.createTeacher(
    userId,
    subjectIds,
    teacherData
  )

  sendResponse(res, {
    statusCode: 200,
    message: "Teacher created successfully",
    data: teacher,
  })
})

const getAllTeachers = catchAsync(async (req, res) => {
  const teachers = await TeacherServices.getAllTeachers(req.query)
  sendResponse(res, {
    statusCode: 200,
    message: "Teachers retrieved successfully",
    data: teachers,
  })
})

const getSingleTeacher = catchAsync(async (req, res) => {
  const teacherId = req.params.id
  const teacher = await TeacherServices.getSingleTeacher(teacherId)
  sendResponse(res, {
    statusCode: 200,
    message: "Teacher retrieved successfully",
    data: teacher,
  })
})

const updateTeacher = catchAsync(async (req, res) => {
  const userId = req.user.id
  const user = await prisma.user.findUnique({
    where: { id: userId },
  })

  if (!user) {
    throw new ApiError(404, "User not found")
  }

  const teacher = await prisma.teacher.findUnique({
    where: { userId: userId },
  })

  if (!teacher) {
    throw new ApiError(404, "Teacher not found!")
  }

  const { subjectIds, ...teacherData } = req.body
  const updatedTeacher = await TeacherServices.updateTeacher(
    teacher.id,
    teacherData,
    subjectIds
  )
  sendResponse(res, {
    statusCode: 200,
    message: "Teacher updated successfully",
    data: updatedTeacher,
  })
})

const deleteTeacher = catchAsync(async (req, res) => {
  const teacherId = req.params.id
  const teacher = await TeacherServices.deleteTeacher(teacherId)
  sendResponse(res, {
    statusCode: 200,
    message: "Teacher deleted successfully",
    data: teacher,
  })
})

const deleteTeacherSubject = catchAsync(async (req, res) => {
  const userId = req.user.id
  const subjectId = req.params.subjectId
  const teacherSubject = await TeacherServices.deleteTeacherSubject(
    userId,
    subjectId
  )
  sendResponse(res, {
    statusCode: 200,
    message: "Teacher subject deleted successfully",
    data: teacherSubject,
  })
})

const getAllTeacherSubjects = catchAsync(async (req, res) => {
  const teacherSubjects = await TeacherServices.getAllTeacherSubjects(req.query)
  sendResponse(res, {
    statusCode: 200,
    message: "Teacher subjects retrieved successfully",
    data: teacherSubjects,
  })
})

const createTeacherSubject = catchAsync(async (req, res) => {
  const userId = req.user.id
  const subjectId = req.params.subjectId
  const teacherSubject = await TeacherServices.createTeacherSubject(
    userId,
    subjectId
  )
  sendResponse(res, {
    statusCode: 200,
    message: "Teacher subject created successfully",
    data: teacherSubject,
  })
})

const getAllteachersWithoutTeacherId = async (query: any) => {
  const { page = 1, limit = 10 } = query
  const skip = Number((page - 1) * limit)
  const take = Number(limit)

  const usersWithTeacherRole = await prisma.user.findMany({
    where: {
      role: UserRole.TEACHER,
    },
  })

  const usersWithoutTeacherId = []

  for (const user of usersWithTeacherRole) {
    const teacher = await TeacherServices.getSingleTeacher(user.id)
    if (!teacher) {
      usersWithoutTeacherId.push(user)
    }
  }
  return {
    meta: {
      total: usersWithoutTeacherId.length,
      page,
      limit,
    },
    data: usersWithoutTeacherId,
  }
}

const getMyTeacherId = catchAsync(async (req, res) => {
  const userId = req.user.id
  const teacherId = await TeacherServices.getMyTeacherId(userId)
  sendResponse(res, {
    statusCode: 200,
    message: "Teacher ID retrieved successfully",
    data: teacherId,
  })
})

export const TeacherControllers = {
  createTeacher,
  getAllTeachers,
  getSingleTeacher,
  updateTeacher,
  deleteTeacher,
  deleteTeacherSubject,
  getAllTeacherSubjects,
  createTeacherSubject,
  getAllteachersWithoutTeacherId,
  getMyTeacherId,
}
