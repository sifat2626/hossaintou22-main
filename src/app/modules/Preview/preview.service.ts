import { PreviewFile, TaskStatus } from "@prisma/client"
import prisma from "../../../shared/prisma"
import ApiError from "../../../errors/ApiErrors"

const createPreview = async (payload: PreviewFile, userId: string) => {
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

  if (task.status !== TaskStatus.IN_PROGRESS) {
    throw new ApiError(400, "Task is not in progress")
  }

  if (task.teacherId !== teacher.id) {
    throw new ApiError(
      403,
      "You are not authorized to create a preview for this task"
    )
  }

  const preview = await prisma.$transaction(async (prisma) => {
    const preview = await prisma.previewFile.create({
      data: payload,
    })

    await prisma.task.update({
      where: { id: taskId },
      data: {
        status: TaskStatus.IN_REVIEW,
      },
    })
    return preview
  })

  return preview
}

const getTaskPreview = async (taskId: string) => {
  const preview = await prisma.previewFile.findUnique({
    where: {
      taskId: taskId,
    },
  })

  if (!preview) {
    throw new ApiError(404, "Preview not found")
  }

  return preview
}

const updatePreview = async (previewId: string, payload: PreviewFile) => {
  const { taskId } = payload
  if (taskId) {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
    })
    if (!task) {
      throw new ApiError(404, "Task not found")
    }
  }

  const preview = await prisma.previewFile.update({
    where: {
      id: previewId,
    },
    data: payload,
  })

  if (!preview) {
    throw new ApiError(404, "Preview not found")
  }

  return preview
}

const deletePreview = async (previewId: string) => {
  const preview = await prisma.previewFile.findUnique({
    where: {
      id: previewId,
    },
  })

  if (!preview) {
    throw new ApiError(404, "Preview not found")
  }

  await prisma.previewFile.delete({
    where: {
      id: previewId,
    },
  })

  return preview
}

const acceptPreview = async (previewId: string) => {
  const preview = await prisma.previewFile.findUnique({
    where: {
      id: previewId,
    },
  })
  if (!preview) {
    throw new ApiError(404, "Preview not found")
  }
  if (preview.isAccepted) {
    throw new ApiError(400, "Preview already accepted")
  }

  const updatedPreview = await prisma.$transaction(async (prisma) => {
    const updatedPreview = await prisma.previewFile.update({
      where: {
        id: previewId,
      },
      data: {
        isAccepted: true,
      },
    })
    if (!updatedPreview) {
      throw new ApiError(404, "Preview not found")
    }

    await prisma.task.update({
      where: {
        id: preview.taskId,
      },
      data: {
        status: TaskStatus.COMPLETED,
      },
    })

    return updatedPreview
  })

  return updatedPreview
}

const rejectPreview = async (previewId: string) => {
  const preview = await prisma.previewFile.findUnique({
    where: {
      id: previewId,
    },
  })
  if (!preview) {
    throw new ApiError(404, "Preview not found")
  }
  if (preview.isAccepted) {
    throw new ApiError(400, "Preview already accepted")
  }

  const updatedPreview = await prisma.$transaction(async (prisma) => {
    const updatedPreview = await prisma.previewFile.update({
      where: {
        id: previewId,
      },
      data: {
        isAccepted: false,
      },
    })
    if (!updatedPreview) {
      throw new ApiError(404, "Preview not found")
    }
    await prisma.task.update({
      where: {
        id: preview.taskId,
      },
      data: {
        status: TaskStatus.REJECTED,
      },
    })
    return updatedPreview
  })
  return updatedPreview
}

export const PreviewServices = {
  createPreview,
  getTaskPreview,
  updatePreview,
  deletePreview,
  acceptPreview,
  rejectPreview,
}
