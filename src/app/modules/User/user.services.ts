import prisma from "../../../shared/prisma"
import ApiError from "../../../errors/ApiErrors"
import { IUser, IUserFilterRequest } from "./user.interface"
import * as bcrypt from "bcrypt"
import { IPaginationOptions } from "../../../interfaces/paginations"
import { paginationHelper } from "../../../helpers/paginationHelper"
import { Prisma, User, UserRole, UserStatus } from "@prisma/client"
import { userSearchAbleFields } from "./user.costant"
import config from "../../../config"
import httpStatus from "http-status"
import { jwtHelpers } from "../../../helpers/jwtHelpers"
import { Secret } from "jsonwebtoken"
import { sendEmail } from "../../utils/sendEmail"

// Create a new user in the database.
const createUserIntoDb = async (payload: User) => {
  const existingUser = await prisma.user.findFirst({
    where: {
      email: payload.email,
    },
  })

  if (existingUser) {
    if (existingUser.email === payload.email) {
      throw new ApiError(
        400,
        `User with this email ${payload.email} already exists`
      )
    }
  }

  if (payload.role === UserRole.ADMIN) {
    throw new ApiError(400, "You are not allowed to create an admin user")
  }
  const hashedPassword: string = await bcrypt.hash(
    payload.password,
    Number(config.bcrypt_salt_rounds)
  )

  const otp = Math.floor(100000 + Math.random() * 900000).toString()

  const user = await prisma.$transaction(async (prisma) => {
    const user = await prisma.user.create({
      data: { ...payload, password: hashedPassword },
    })

    await prisma.userOtp.deleteMany({
      where: {
        userId: user.id,
      },
    })

    await prisma.userOtp.create({
      data: {
        userId: user.id,
        otp,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000), // OTP expires in 10 minutes
      },
    })

    return user
  })

  const verificationUrl = `${config.FRONTEND_URL}/verify-email?email=${user.email}`

  //detailed message template
  const messageTemplate = `
  <div style="
    font-family: Arial, sans-serif;
    border: 2px solid #4a90e2;
    background-color: #f0f7ff;
    padding: 20px;
    border-radius: 10px;
    max-width: 420px;
    color: #333;
  ">
    <h2 style="
      color: #1a73e8;
      margin-bottom: 15px;
      border-bottom: 2px solid #1a73e8;
      padding-bottom: 6px;
    ">
      📢 New ${user.role} Registration
    </h2>
    <p style="margin: 8px 0;"><strong>🧑 Name:</strong> ${user.name}</p>
    <p style="margin: 8px 0;"><strong>📧 Email:</strong> ${user.email}</p>
    <p style="margin: 8px 0;"><strong>🎓 Role:</strong> ${user.role}</p>
    <p style="margin: 8px 0;"><strong>📅 Registered On:</strong> ${new Date().toLocaleString()}</p>
    <p style="
      margin-top: 20px;
      color: #2e7d32;
      font-weight: bold;
      font-size: 1.1em;
    ">
      ✅ Please review and approve if necessary.
    </p>
  </div>
`

  await sendEmail(config.brevo_email, "New User Registration", messageTemplate)

  //send welcome email
  const welcomeTemplate = `
  <div style="
    font-family: Arial, sans-serif;
    border: 2px solid #4caf50;
    background-color: #f0fff4;
    padding: 20px;
    border-radius: 10px;
    max-width: 420px;
    color: #333;
  ">
    <h2 style="
      color: #4caf50;
      margin-bottom: 15px;
      border-bottom: 2px solid #4caf50;
      padding-bottom: 6px;
    ">
      🎉 Welcome to Our Platform!
    </h2>
    <p style="margin: 8px 0;"><strong>🧑 Name:</strong> ${user.name}</p>
    <p style="margin: 8px 0;"><strong>📧 Email:</strong> ${user.email}</p>
    <p style="margin: 8px 0;"><strong>🎓 Role:</strong> ${user.role}</p>
    <p style="margin: 8px 0;"><strong>🔑 Verification Code:</strong> ${otp}</p>
    <button><a href="${verificationUrl}">Verify Email</a></button>
    <p style="margin: 8px 0;"><strong>🔒 Expires At:</strong> ${new Date(
      Date.now() + 10 * 60 * 1000
    ).toLocaleString()}</p>
    <p style="margin: 8px 0;"><strong>📅 Registered On:</strong> ${new Date().toLocaleString()}</p>
    <p style="
      margin-top: 20px;
      color: #2e7d32;
      font-weight: bold;
      font-size: 1.1em;
    ">
      ✅ We are excited to have you on board!
    </p>
  </div>
`

  await sendEmail(user.email, "Welcome to Our Platform!", welcomeTemplate)

  return {
    user,
  }
}

// reterive all users from the database also searcing anf filetering
const getUsersFromDb = async (query: any) => {
  const { page = 1, limit = 10, status, name, email } = query

  const skip = (Number(page) - 1) * Number(limit)
  const take = Number(limit)

  const whereConditions: any = {}

  if (status) {
    whereConditions.status = status
  }

  if (email) {
    whereConditions.email = {
      contains: email,
      mode: "insensitive",
    }
  }

  if (name) {
    whereConditions.name = {
      contains: name,
      mode: "insensitive",
    }
  }

  const totalUsers = await prisma.user.count({
    where: whereConditions,
  })

  const users = await prisma.user.findMany({
    where: whereConditions,
    skip: skip,
    take: take,
    orderBy: {
      createdAt: "desc",
    },
  })

  return {
    meta: {
      page,
      limit,
      total: totalUsers,
    },
    data: users,
  }
}

// update profile by user won profile uisng token or email and id
const updateProfile = async (userId: string, payload: Partial<User>) => {
  const { role, status } = payload

  if (role || status) {
    throw new ApiError(403, "Forbidden")
  }

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  })

  if (!user) {
    throw new ApiError(404, "User not found")
  }

  // Update the user profile with the new information
  const result = await prisma.user.update({
    where: {
      id: userId,
    },
    data: payload,
    select: {
      id: true,
      name: true,
      email: true,
      profileImage: true,
      phoneNumber: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  if (!result)
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Failed to update user profile"
    )

  return result
}

// update user data into database by id fir admin
const updateUserIntoDb = async (payload: IUser, id: string) => {
  const userInfo = await prisma.user.findUniqueOrThrow({
    where: {
      id: id,
    },
  })
  if (!userInfo)
    throw new ApiError(httpStatus.NOT_FOUND, "User not found with id: " + id)

  const result = await prisma.user.update({
    where: {
      id: userInfo.id,
    },
    data: payload,
    select: {
      id: true,
      name: true,
      email: true,
      profileImage: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  if (!result)
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      "Failed to update user profile"
    )

  return result
}

const blockUser = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  })

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found")
  }

  if (user.status === UserStatus.BLOCKED) {
    throw new ApiError(httpStatus.BAD_REQUEST, "User is already blocked")
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { status: UserStatus.BLOCKED },
  })

  return updatedUser
}

const unblockUser = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  })

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found")
  }

  if (user.status !== UserStatus.BLOCKED) {
    throw new ApiError(httpStatus.BAD_REQUEST, "User is not blocked")
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: { status: UserStatus.ACTIVE },
  })

  return updatedUser
}

const getUserById = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      profileImage: true,
      role: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found")
  }

  return user
}

const getVerificationToken = async (user: User) => {
  const verificationToken = await jwtHelpers.generateToken(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      isVerified: true,
    },
    config.jwt.jwt_secret as Secret,
    "30d" // token valid for 1 day
  )

  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`
  return verificationUrl
}

export const userService = {
  createUserIntoDb,
  getUsersFromDb,
  updateProfile,
  blockUser,
  unblockUser,
  updateUserIntoDb,
  getUserById,
  getVerificationToken,
}
