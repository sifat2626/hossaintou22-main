import { Subject } from "@prisma/client"
import prisma from "../../../shared/prisma"

const createSubject = async (payload: Subject) => {
  const subject = await prisma.subject.create({
    data: payload,
  })

  return subject
}

const getAllSubjects = async (query: any) => {
  const { page = 1, limit = 10 } = query
  const skip = (page - 1) * limit

  const subjects = await prisma.subject.findMany({
    skip: Number(skip),
    take: Number(limit),
    include: {
      TeacherSubjects: {
        include: {
          teacher: true,
        },
      },
    },
  })

  const totalSubjects = await prisma.subject.count()

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      total: totalSubjects,
    },
    data: subjects,
  }
}

const getSingleSubject = async (subjectId: string) => {
  const subject = await prisma.subject.findUnique({
    where: {
      id: subjectId,
    },
    include: {
      TeacherSubjects: {
        include: {
          teacher: true,
        },
      },
    },
  })

  return subject
}

const updateSubject = async (subjectId: string, payload: Subject) => {
  const subject = await prisma.subject.update({
    where: {
      id: subjectId,
    },
    data: payload,
  })

  return subject
}

const deleteSubject = async (subjectId: string) => {
  const subject = await prisma.subject.delete({
    where: {
      id: subjectId,
    },
  })

  return subject
}

export const SubjectServices = {
  createSubject,
  getAllSubjects,
  getSingleSubject,
  updateSubject,
  deleteSubject,
}
