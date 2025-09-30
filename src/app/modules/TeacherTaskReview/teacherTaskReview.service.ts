import { TaskStatus, TeacherTaskReview } from "@prisma/client"
import prisma from "../../../shared/prisma"
import ApiError from "../../../errors/ApiErrors"

const createTeacherTaskReview = async (payload: TeacherTaskReview) => {
  const { taskId, teacherId, studentId } = payload
  if (!taskId) {
    throw new ApiError(400, "Task ID is required")
  }
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      teacher: true,
    },
  })
  if (!task) {
    throw new ApiError(404, "Task not found")
  }

  if (task.userId !== studentId) {
    throw new ApiError(400, "Task does not belong to the student")
  }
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
  if (!studentId) {
    throw new ApiError(400, "Student ID is required")
  }
  const student = await prisma.user.findUnique({
    where: { id: studentId },
  })
  if (!student) {
    throw new ApiError(404, "Student not found")
  }

  if (payload.rating < 1 || payload.rating > 5) {
    throw new ApiError(400, "Rating must be between 1 and 5")
  }
  const existingReview = await prisma.teacherTaskReview.findFirst({
    where: {
      taskId,
      teacherId,
      studentId,
    },
  })
  if (existingReview) {
    throw new ApiError(
      400,
      "Review already exists for this task, teacher, and student"
    )
  }

  if (task.status !== TaskStatus.COMPLETED) {
    throw new ApiError(400, "Task is not completed")
  }
  const teacherTaskReview = await prisma.teacherTaskReview.create({
    data: payload,
  })
  return teacherTaskReview
}

const getAllTeacherTaskReviews = async (query: any) => {
  const { page = 1, limit = 10, teacherId, taskId, studentId } = query

  const skip = (Number(page) - 1) * Number(limit)
  const take = Number(limit)

  const whereConditions: any = {}

  if (teacherId) {
    whereConditions.teacherId = teacherId
  }

  if (taskId) {
    whereConditions.taskId = taskId
  }

  if (studentId) {
    whereConditions.studentId = studentId
  }

  const totalCount = await prisma.teacherTaskReview.count({
    where: whereConditions,
  })

  const teacherTaskReviews = await prisma.teacherTaskReview.findMany({
    where: whereConditions,
    skip,
    take,
    include: {
      task: true,
      teacher: {
        include: {
          user: true,
          TeacherSubjects: {
            include: {
              subject: true,
            },
          },
        },
      },
      student: true,
    },
  })

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / Number(limit)),
    },
    data: teacherTaskReviews,
  }
}

const getSingleTeacherTaskReview = async (id: string) => {
  const teacherTaskReview = await prisma.teacherTaskReview.findUnique({
    where: {
      taskId: id,
    },
    include: {
      task: true,
      teacher: {
        include: {
          user: true,
        },
      },
      student: true,
    },
  })

  if (!teacherTaskReview) {
    throw new ApiError(400, "TeacherTaskReview not found")
  }

  return teacherTaskReview
}

const updateTeacherTaskReview = async (
  id: string,
  payload: Partial<TeacherTaskReview>
) => {
  const teacherTaskReview = await prisma.teacherTaskReview.update({
    where: {
      id,
    },
    data: payload,
  })

  return teacherTaskReview
}

const deleteTeacherTaskReview = async (id: string) => {
  const teacherTaskReview = await prisma.teacherTaskReview.findUnique({
    where: {
      id,
    },
  })

  if (!teacherTaskReview) {
    throw new ApiError(400, "TeacherTaskReview not found")
  }

  await prisma.teacherTaskReview.delete({
    where: {
      id,
    },
  })

  return teacherTaskReview
}

const getTeacherReviewStats = async (teacherId: string) => {
  const stats = await prisma.teacherTaskReview.groupBy({
    by: ["teacherId"],
    _avg: {
      rating: true,
    },
    _count: {
      id: true,
    },
    where: {
      teacherId,
    },
  })

  const totalTaskCompleted = await prisma.task.count({
    where: {
      teacherId,
      status: TaskStatus.COMPLETED,
    },
  })

  // Set default stats if none found
  const defaultStats = {
    _avg: { rating: 0 },
    _count: { id: 0 },
    teacherId,
  }

  const stat = stats.length > 0 ? stats[0] : defaultStats

  return {
    ...stat,
    totalTaskCompleted,
  }
}

export const TeacherTaskReviewServices = {
  createTeacherTaskReview,
  getAllTeacherTaskReviews,
  getSingleTeacherTaskReview,
  updateTeacherTaskReview,
  deleteTeacherTaskReview,
  getTeacherReviewStats,
}
