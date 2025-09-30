import httpStatus from "http-status"
import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../../shared/sendResponse"
import { TaskServices } from "./task.service"

const createTask = catchAsync(async (req, res) => {
  const userId = req.user.id
  const taskData = { ...req.body, userId }
  const task = await TaskServices.createTask(taskData)

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    message: "Task created successfully",
    data: task,
  })
})

const getAllTasks = catchAsync(async (req, res) => {
  const tasks = await TaskServices.getAllTasks(req.query)

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Tasks retrieved successfully",
    data: tasks,
  })
})

const getAvailableTeacherTasks = catchAsync(async (req, res) => {
  const userId = req.user.id
  const tasks = await TaskServices.getAvailableTeacherTasks(userId, req.query)

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Available teacher tasks retrieved successfully",
    data: tasks,
  })
})

const getAllUserTasks = catchAsync(async (req, res) => {
  const userId = req.user.id
  const tasks = await TaskServices.getAllUserTasks(userId, req.query)

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "User tasks retrieved successfully",
    data: tasks,
  })
})

const getMyTasks = catchAsync(async (req, res) => {
  const userId = req.user.id
  const tasks = await TaskServices.getMyTasks(userId, req.query)

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "My tasks retrieved successfully",
    data: tasks,
  })
})

const getSingleTask = catchAsync(async (req, res) => {
  const task = await TaskServices.getSingleTask(req.params.id)

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Task retrieved successfully",
    data: task,
  })
})

const updateTask = catchAsync(async (req, res) => {
  const task = await TaskServices.updateTask(req.params.id, req.body)

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Task updated successfully",
    data: task,
  })
})

const updateTaskStatus = catchAsync(async (req, res) => {
  const task = await TaskServices.updateTaskStatus(
    req.params.id,
    req.body.status
  )

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Task status updated successfully",
    data: task,
  })
})

const deleteTask = catchAsync(async (req, res) => {
  const task = await TaskServices.deleteTask(req.params.id)

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: "Task deleted successfully",
    data: task,
  })
})

export const TaskControllers = {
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
