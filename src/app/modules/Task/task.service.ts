import { Task, TaskStatus, UserRole } from "@prisma/client"
import ApiError from "../../../errors/ApiErrors"
import prisma from "../../../shared/prisma"
import { getReciverSocketId, getSocketInstance } from "../../socketHandler"
import { sendEmail } from "../../utils/sendEmail"

const createTask = async (payload: Task) => {
  const { subjectId } = payload

  if (!subjectId) {
    throw new ApiError(400, "Subject ID is required")
  }

  const subject = await prisma.subject.findUnique({
    where: { id: subjectId },
  })
  if (!subject) {
    throw new ApiError(404, "Subject not found")
  }

  const task = await prisma.task.create({
    data: payload,
  })

  const teacherSubjects = await prisma.teacherSubjects.findMany({
    where: {
      subjectId: subjectId,
    },
  })

  const teacherIds = teacherSubjects.map(
    (teacherSubject) => teacherSubject.teacherId
  )

  const io = getSocketInstance()
  for (const teacherId of teacherIds) {
    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
      include: {
        user: true,
      },
    })
    if (teacher) {
      const mailTemplate = `
  <div style="
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background-color: #f4f6f8;
    padding: 30px;
  ">
    <div style="
      max-width: 600px;
      margin: auto;
      background-color: #ffffff;
      border-radius: 10px;
      padding: 24px;
      border: 1px solid #e0e0e0;
      box-shadow: 0 4px 12px rgba(0,0,0,0.08);
    ">
      <h1 style="
        color: #248178;
        font-size: 24px;
        margin-bottom: 16px;
        border-bottom: 2px solid #248178;
        padding-bottom: 8px;
      ">
        📌 New Task Created
      </h1>

      <p style="color: #333; font-size: 16px; line-height: 1.6; margin-bottom: 20px;">
        A new task has been created in your subject:
        <strong style="color: #248178;">${subject.name}</strong>.
        Please check the application for more details.
      </p>

      <a href="${process.env.FRONTEND_URL}/teacher/available-task" style="
        display: inline-block;
        background-color: #248178;
        color: #ffffff;
        padding: 12px 20px;
        text-decoration: none;
        font-size: 16px;
        border-radius: 6px;
        font-weight: bold;
        transition: background-color 0.2s ease;
      " onmouseover="this.style.backgroundColor='#1c655f'" onmouseout="this.style.backgroundColor='#248178'">
        🔗 View Task
      </a>

      <p style="color: #999; font-size: 13px; margin-top: 30px;">
        This is an automated message. Please do not reply.
      </p>
    </div>
  </div>
`

      await sendEmail(teacher.user.email, "New Task Created", mailTemplate)
      const teacherSocketId = getReciverSocketId(teacher.user.id)
      io.to(teacherSocketId).emit("new_task", task)
    }
  }

  return task
}

const getAllTasks = async (query: any) => {
  const { page = 1, limit = 10, subjectId, status } = query
  const skip = (Number(page) - 1) * Number(limit)
  const take = Number(limit)

  const whereConditions: any = {}
  if (subjectId) {
    whereConditions.subjectId = subjectId
  }
  if (status) {
    whereConditions.status = status
  }

  const tasksCount = await prisma.task.count({
    where: whereConditions,
  })

  const tasks = await prisma.task.findMany({
    where: whereConditions,
    skip: skip,
    take: take,
    orderBy: {
      createdAt: "desc",
    },
    include: {
      subject: true,
      teacher: {
        include: {
          user: true,
        },
      },
      Payment: {
        select: {
          intentId: true,
          amount: true,
        },
      },
    },
  })

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      total: tasksCount,
      totalPages: Math.ceil(tasksCount / limit),
    },
    data: tasks,
  }
}

const getAvailableTeacherTasks = async (userId: string, query: any) => {
  const { page = 1, limit = 10, status } = query
  const skip = (Number(page) - 1) * Number(limit)
  const take = Number(limit)

  const teacher = await prisma.teacher.findUnique({
    where: {
      userId,
    },
  })

  if (!teacher) {
    throw new ApiError(404, "Teacher not found")
  }

  const subjects = await prisma.teacherSubjects.findMany({
    where: {
      teacherId: teacher.id,
    },
  })

  const subjectIds = subjects.map((subject) => subject.subjectId)

  const whereConditions: any = {
    subjectId: {
      in: subjectIds,
    },
  }

  if (status) {
    whereConditions.status = status
  }

  const tasksCount = await prisma.task.count({
    where: whereConditions,
  })

  const tasks = await prisma.task.findMany({
    skip: skip,
    take: take,
    where: whereConditions,
    include: {
      subject: true,
      teacher: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  })

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      total: tasksCount,
      totalPages: Math.ceil(tasksCount / limit),
    },
    data: tasks,
  }
}

const getMyTasks = async (userId: string, query: any) => {
  const { page = 1, limit = 10, subjectId, taskStatus, taskId } = query
  const skip = (Number(page) - 1) * Number(limit)
  const take = Number(limit)

  const whereConditions: any = {
    // teacherId: userId,
  }

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  })

  if (!user) {
    throw new ApiError(404, "User not found")
  }

  if (user.role === UserRole.STUDENT) {
    whereConditions.userId = userId
  } else if (user.role === UserRole.TEACHER) {
    const teacher = await prisma.teacher.findUnique({
      where: {
        userId,
      },
    })

    if (!teacher) {
      throw new ApiError(404, "Teacher not found")
    }

    whereConditions.teacherId = teacher.id
  }

  if (subjectId) {
    whereConditions.subjectId = subjectId
  }
  if (taskStatus) {
    whereConditions.taskStatus = taskStatus
  }

  if (taskId) {
    whereConditions.id = taskId
  }

  const tasksCount = await prisma.task.count({
    where: whereConditions,
  })

  const tasks = await prisma.task.findMany({
    where: whereConditions,
    skip: skip,
    take: take,
    orderBy: {
      createdAt: "desc",
    },
    include: {
      subject: true,
      teacher: true,
    },
  })

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      total: tasksCount,
      totalPages: Math.ceil(tasksCount / limit),
    },
    data: tasks,
  }
}

const getAllUserTasks = async (userId: string, query: any) => {
  const { page = 1, limit = 10, subjectId, taskStatus } = query
  const skip = (Number(page) - 1) * Number(limit)
  const take = Number(limit)

  const whereConditions: any = {
    userId,
  }
  if (subjectId) {
    whereConditions.subjectId = subjectId
  }
  if (taskStatus) {
    whereConditions.taskStatus = taskStatus
  }

  const tasksCount = await prisma.task.count({
    where: whereConditions,
  })

  const tasks = await prisma.task.findMany({
    where: whereConditions,
    skip: skip,
    take: take,
    orderBy: {
      createdAt: "desc",
    },
    include: {
      subject: true,
      teacher: true,
      user: true,
    },
  })

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      total: tasksCount,
      totalPages: Math.ceil(tasksCount / limit),
    },
    data: tasks,
  }
}

const getSingleTask = async (id: string) => {
  const task = await prisma.task.findUnique({
    where: { id },
    include: {
      subject: true,
      teacher: true,
      user: true,
    },
  })
  if (!task) {
    throw new ApiError(404, "Task not found")
  }
  return task
}

const updateTask = async (
  id: string,
  payload: {
    title?: string
    description?: string
    subjectId?: string
    taskStatus?: TaskStatus
    dueDate?: Date
  }
) => {
  const task = await prisma.task.findUnique({
    where: { id },
  })
  if (!task) {
    throw new ApiError(404, "Task not found")
  }

  const updatedTask = await prisma.task.update({
    where: { id },
    data: payload,
  })

  return updatedTask
}

const updateTaskStatus = async (id: string, status: TaskStatus) => {
  const task = await prisma.task.findUnique({
    where: { id },
    include: {
      subject: true,
      teacher: true,
      Bid: true,
      user: true,
    },
  })
  if (!task) {
    throw new ApiError(404, "Task not found")
  }

  if (status === TaskStatus.REFUNDED) {
    //send refund email
  }
  const updatedTask = await prisma.task.update({
    where: { id },
    data: {
      status,
    },
  })

  return updatedTask
}

const deleteTask = async (id: string) => {
  const task = await prisma.task.findUnique({
    where: { id },
    include: {
      subject: true,
      teacher: true,
      Bid: true,
    },
  })
  if (!task) {
    throw new ApiError(404, "Task not found")
  }

  if (task.status !== TaskStatus.PENDING) {
    throw new ApiError(400, "Task is not pending")
  }

  await prisma.task.delete({
    where: { id },
  })

  return task
}

export const TaskServices = {
  createTask,
  getAllTasks,
  getAvailableTeacherTasks,
  getMyTasks,
  getAllUserTasks,
  getSingleTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
}
