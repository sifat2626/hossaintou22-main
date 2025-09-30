import { Teacher, UserRole } from "@prisma/client"
import prisma from "../../../shared/prisma"
import ApiError from "../../../errors/ApiErrors"
import { TeacherTaskReviewServices } from "../TeacherTaskReview/teacherTaskReview.service"

const createTeacher = async (
  userId: string,
  subjectIds: string[],
  payload: Teacher
) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  })
  if (!user) {
    throw new ApiError(400, "User not found")
  }

  if (user.role !== UserRole.TEACHER) {
    throw new ApiError(400, "User is not a teacher")
  }

  // Check if the user is already a teacher
  const existingTeacher = await prisma.teacher.findUnique({
    where: {
      userId: userId,
    },
  })
  if (existingTeacher) {
    throw new ApiError(400, "User is already a teacher")
  }

  const result = await prisma.$transaction(
    async (prisma) => {
      const teacher = await prisma.teacher.create({
        data: {
          ...payload,
          userId: userId,
        },
      })

      if (subjectIds.length === 0) {
        throw new ApiError(400, "Subject IDs are required")
      }

      // Use Promise.all to wait for all the subject creations to finish
      await Promise.all(
        subjectIds.map(async (subjectId) => {
          const subject = await prisma.subject.findUnique({
            where: {
              id: subjectId,
            },
          })
          if (!subject) {
            throw new ApiError(400, "Subject not found")
          }

          await prisma.teacherSubjects.create({
            data: {
              subjectId: subjectId,
              teacherId: teacher.id,
            },
          })

          // io.to(`subject_${subjectId}`).emit("newTeacher", {
          //   teacherId: teacher.id,
          //   subjectId: subjectId,
          // })
        })
      )

      return teacher
    },
    {
      timeout: 10000, // 10 seconds
      maxWait: 10000, // optional: how long to wait for a free connection
    }
  )

  return result
}

const getAllTeachers = async (query: any) => {
  const { page = 1, limit = 10, subjectId } = query

  const skip = Number((page - 1) * limit)
  const take = Number(limit)

  const whereConditions: any = {}

  if (subjectId) {
    whereConditions.TeacherSubjects = {
      some: {
        subjectId: subjectId,
      },
    }
  }

  const total = await prisma.teacher.count({
    where: whereConditions,
  })

  const teachers = await prisma.teacher.findMany({
    where: whereConditions,
    skip: skip,
    take: take,
    include: {
      user: true,
      TeacherSubjects: true,
      TeacherTaskReview: true,
    },
  })

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      total: total,
      totalPages: Math.ceil(total / limit),
    },
    data: teachers,
  }
}

const getSingleTeacher = async (id: string) => {
  const teacher = await prisma.teacher.findUnique({
    where: {
      id,
    },
    include: {
      user: true,
      TeacherSubjects: {
        include: {
          subject: true,
        },
      },
      TeacherTaskReview: {
        include: {
          task: true,
          student: true,
        },
      },
    },
  })

  if (!teacher) {
    throw new ApiError(400, "Teacher not found")
  }

  const teacherStats = await TeacherTaskReviewServices.getTeacherReviewStats(
    teacher.id
  )

  return {
    ...teacher,
    stats: teacherStats,
  }
}

const updateTeacher = async (
  id: string,
  payload: Partial<Teacher>,
  subjectIds: string[] = []
) => {
  const teacherExists = await prisma.teacher.findUnique({
    where: {
      id,
    },
  })

  if (!teacherExists) {
    throw new ApiError(400, "Teacher not found")
  }

  const teacherSubjectIds = await prisma.teacherSubjects.findMany({
    where: {
      teacherId: id,
    },
    select: {
      subjectId: true,
    },
  })

  const existingSubjectIds = teacherSubjectIds.map((sub) => sub.subjectId)

  const newSubjectIds = subjectIds.filter(
    (id) => !existingSubjectIds.includes(id)
  )

  const removedSubjectIds = existingSubjectIds.filter(
    (id) => !subjectIds.includes(id)
  )

  if (newSubjectIds.length > 0) {
    await Promise.all(
      newSubjectIds.map(async (subjectId) => {
        const subject = await prisma.subject.findUnique({
          where: {
            id: subjectId,
          },
        })
        if (!subject) {
          throw new ApiError(400, "Subject not found")
        }

        await prisma.teacherSubjects.create({
          data: {
            subjectId: subjectId,
            teacherId: id,
          },
        })
      })
    )
  }

  const teacher = await prisma.teacher.update({
    where: {
      id,
    },
    data: payload,
  })

  return teacher
}

const deleteTeacher = async (id: string) => {
  const teacherExists = await prisma.teacher.findUnique({
    where: {
      id,
    },
  })

  if (!teacherExists) {
    throw new ApiError(400, "Teacher not found")
  }

  const teacher = await prisma.teacher.delete({
    where: {
      id,
    },
  })

  return teacher
}

const deleteTeacherSubject = async (userId: string, subjectId: string) => {
  const teacher = await prisma.teacher.findUnique({
    where: {
      userId,
    },
  })
  if (!teacher) {
    throw new ApiError(400, "Teacher not found")
  }

  const subjectExists = await prisma.subject.findUnique({
    where: {
      id: subjectId,
    },
  })
  if (!subjectExists) {
    throw new ApiError(400, "Subject not found")
  }

  const teacherSubjectExists = await prisma.teacherSubjects.findUnique({
    where: {
      teacherId_subjectId: {
        teacherId: teacher.id,
        subjectId,
      },
    },
  })
  if (!teacherSubjectExists) {
    throw new ApiError(400, "Teacher subject not found")
  }
  const teacherSubject = await prisma.teacherSubjects.delete({
    where: {
      teacherId_subjectId: {
        teacherId: teacher.id,
        subjectId,
      },
    },
  })
  return teacherSubject
}

const getAllTeacherSubjects = async (query: any) => {
  const { page = 1, limit = 10, teacherId } = query

  const skip = Number((page - 1) * limit)
  const take = Number(limit)

  if (!teacherId) {
    throw new ApiError(400, "Teacher ID is required")
  }

  const whereConditions: any = {
    teacherId,
  }

  if (teacherId) {
  }

  const total = await prisma.teacherSubjects.count({
    where: whereConditions,
  })

  const teacherSubjects = await prisma.teacherSubjects.findMany({
    where: whereConditions,
    skip: skip,
    take: take,
    include: {
      subject: true,
      teacher: true,
    },
  })

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      total: total,
      totalPages: Math.ceil(total / limit),
    },
    data: teacherSubjects,
  }
}

const createTeacherSubject = async (userId: string, subjectId: string) => {
  const teacher = await prisma.teacher.findUnique({
    where: {
      userId,
    },
  })
  if (!teacher) {
    throw new ApiError(400, "Teacher not found")
  }

  const subjectExists = await prisma.subject.findUnique({
    where: {
      id: subjectId,
    },
  })
  if (!subjectExists) {
    throw new ApiError(400, "Subject not found")
  }

  const teacherSubjectExists = await prisma.teacherSubjects.findUnique({
    where: {
      teacherId_subjectId: {
        teacherId: teacher.id,
        subjectId,
      },
    },
  })
  if (teacherSubjectExists) {
    throw new ApiError(400, "Teacher subject already exists")
  }

  const teacherSubject = await prisma.teacherSubjects.create({
    data: {
      teacherId: teacher.id,
      subjectId,
    },
  })

  return teacherSubject
}

const getMyTeacherId = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  })
  if (!user) {
    throw new ApiError(404, "User not found")
  }

  const teacher = await prisma.teacher.findUnique({
    where: { userId: user.id },
  })
  if (!teacher) {
    throw new ApiError(404, "Teacher not found")
  }

  return teacher.id
}

export const TeacherServices = {
  createTeacher,
  getAllTeachers,
  getSingleTeacher,
  updateTeacher,
  deleteTeacher,
  deleteTeacherSubject,
  getAllTeacherSubjects,
  createTeacherSubject,
  getMyTeacherId,
}
