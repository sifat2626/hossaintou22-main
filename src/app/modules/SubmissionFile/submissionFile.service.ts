import { SubmissionFile } from "@prisma/client"
import ApiError from "../../../errors/ApiErrors"
import prisma from "../../../shared/prisma"
import { get } from "http"

const createSubmissionFile = async (
  payload: SubmissionFile,
  userId: string
) => {
  const { taskId } = payload
  if (!taskId) {
    throw new ApiError(400, "Task ID is required")
  }

  const teacher = await prisma.teacher.findUnique({
    where: { userId },
  })

  if (!teacher) {
    throw new ApiError(404, "Teacher not found")
  }

  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      subject: true,
      teacher: true,
      Bid: true,
    },
  })

  if (!task) {
    throw new ApiError(404, "Task not found")
  }

  if (task.status !== "IN_REVIEW") {
    throw new ApiError(400, "Task is not in review")
  }

  if (task.teacherId !== teacher.id) {
    throw new ApiError(
      403,
      "You are not authorized to create a submission for this task"
    )
  }

  const existingSubmission = await prisma.submissionFile.findUnique({
    where: {
      taskId,
    },
  })

  if (existingSubmission) {
    throw new ApiError(400, "Submission already exists for this task")
  }
  const existingPreview = await prisma.previewFile.findUnique({
    where: {
      taskId,
    },
  })

  if (!existingPreview) {
    throw new ApiError(404, "Preview not found")
  }

  const submissionFile = await prisma.submissionFile.create({
    data: payload,
  })

  return submissionFile
}

const getTaskSubmissionFile = async (taskId: string) => {
  const submissionFile = await prisma.submissionFile.findUnique({
    where: {
      taskId,
    },
  })

  if (!submissionFile) {
    throw new ApiError(404, "Submission not found")
  }

  const previewFile = await prisma.previewFile.findUnique({
    where: {
      taskId: submissionFile.taskId,
    },
  })

  if (!previewFile) {
    throw new ApiError(404, "Preview not found")
  }

  if (!previewFile.isAccepted) {
  }

  return submissionFile
}

const updateSubmissionFile = async (
  submissionId: string,
  payload: SubmissionFile
) => {
  const { taskId } = payload
  if (taskId) {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
    })
    if (!task) {
      throw new ApiError(404, "Task not found")
    }
  }

  const submissionFile = await prisma.submissionFile.update({
    where: {
      id: submissionId,
    },
    data: payload,
  })

  if (!submissionFile) {
    throw new ApiError(404, "Submission not found")
  }

  return submissionFile
}

const deleteSubmissionFile = async (submissionId: string) => {
  const submissionFile = await prisma.submissionFile.findUnique({
    where: {
      id: submissionId,
    },
  })

  if (!submissionFile) {
    throw new ApiError(404, "Submission not found")
  }

  await prisma.submissionFile.delete({
    where: {
      id: submissionId,
    },
  })

  return submissionFile
}

const viewSubmissionFile = async (submissionId: string, userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  })
  if (!user) {
    throw new ApiError(404, "User not found")
  }

  const submissionFile = await prisma.submissionFile.findUnique({
    where: {
      id: submissionId,
    },
    include: {
      task: {
        include: {
          subject: true,
          teacher: true,
          user: true,
          Bid: true,
        },
      },
    },
  })

  if (!submissionFile) {
    throw new ApiError(404, "Submission not found")
  }

  if (submissionFile.task.userId !== user.id) {
    throw new ApiError(403, "You are not authorized to view this submission")
  }

  if (
    submissionFile.task.status !== "PENDING" &&
    submissionFile.task.status !== "IN_REVIEW"
  ) {
    throw new ApiError(400, "Task is not pending or in review")
  }

  const previewFile = await prisma.previewFile.findUnique({
    where: {
      taskId: submissionFile.taskId,
    },
  })

  if (!previewFile) {
    throw new ApiError(404, "Preview not found")
  }

  if (!previewFile.isAccepted) {
    throw new ApiError(400, "Preview is not accepted")
  }

  return submissionFile
}

export const SubmissionFileServices = {
  createSubmissionFile,
  getTaskSubmissionFile,
  updateSubmissionFile,
  deleteSubmissionFile,
  viewSubmissionFile,
}
