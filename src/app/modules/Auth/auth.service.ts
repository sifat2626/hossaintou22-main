import { Secret } from "jsonwebtoken"
import config from "../../../config"
import { jwtHelpers } from "../../../helpers/jwtHelpers"
import prisma from "../../../shared/prisma"
import * as bcrypt from "bcrypt"
import ApiError from "../../../errors/ApiErrors"
import { UserStatus } from "@prisma/client"
import httpStatus from "http-status"
import { sendEmail } from "../../utils/sendEmail"
import { userService } from "../User/user.services"

// user login
const loginUser = async (payload: { email: string; password: string }) => {
  const userData = await prisma.user.findUnique({
    where: {
      email: payload.email,
      status: UserStatus.ACTIVE, // Ensure the user is active
    },
  })

  if (!userData?.email) {
    throw new ApiError(
      httpStatus.NOT_FOUND,
      "User not found! with this email " + payload.email
    )
  }
  const isCorrectPassword: boolean = await bcrypt.compare(
    payload.password,
    userData.password
  )

  if (!isCorrectPassword) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Password incorrect!")
  }

  let accessToken

  if (userData.isVerified) {
    accessToken = jwtHelpers.generateToken(
      {
        id: userData.id,
        email: userData.email,
        role: userData.role,
        isVerified: userData.isVerified,
      },
      config.jwt.jwt_secret as Secret,
      config.jwt.expires_in as string
    )
  } else {
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    await prisma.userOtp.deleteMany({
      where: {
        userId: userData.id,
      },
    })

    await prisma.userOtp.create({
      data: {
        userId: userData.id,
        otp,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000), // OTP expires in 10 minutes
      },
    })

    const verificationUrl = `${config.FRONTEND_URL}/verify-email?email=${userData.email}`
    await sendEmail(
      userData.email,
      "Verify Your Email",
      `
      <div style="font-family: Arial, sans-serif; background-color: #f4f6f8; padding: 30px;">
        <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 10px; padding: 30px; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">
          
          <h2 style="color: #333333; text-align: center;">Email Verification</h2>
          
          <p style="font-size: 16px; color: #555555;">Dear <strong>${
            userData.name
          }</strong>,</p>
          <p style="font-size: 16px; color: #555555;">
            Please verify your email by entering the following code:
          </p>
          
          <div style="text-align: center; margin: 20px 0;">
            <span style="font-size: 24px; font-weight: bold; letter-spacing: 3px; color: #2c3e50; background: #f1f1f1; padding: 12px 25px; border-radius: 6px; display: inline-block;">
              ${otp}
            </span>
          </div>
          
          <p style="font-size: 16px; color: #555555; text-align: center;">
            Or click the button below to verify your email:
          </p>
          
          <div style="text-align: center; margin: 25px 0;">
            <a href="${verificationUrl}" 
              style="background: #4CAF50; color: #ffffff; padding: 12px 25px; text-decoration: none; font-size: 16px; border-radius: 6px; display: inline-block;">
              Verify Email
            </a>
          </div>
          
          <p style="font-size: 14px; color: #777777;">
            This code will expire in <strong>10 minutes</strong>.
          </p>
          <p style="font-size: 14px; color: #777777;">
            If you did not request this email, please ignore it.
          </p>
          
          <hr style="border: none; border-top: 1px solid #eeeeee; margin: 25px 0;">
          <p style="font-size: 12px; color: #999999; text-align: center;">
            © ${new Date().getFullYear()} Your Company. All rights reserved.
          </p>
        </div>
      </div>

    `
    )

    throw new ApiError(
      httpStatus.UNAUTHORIZED,
      "A verification email has been sent to your email address. Please verify your email to log in."
    )
  }

  return { token: accessToken }
}

const verifyUser = async (email: string, otp: string) => {
  const user = await prisma.user.findUnique({
    where: { email },
  })

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found")
  }

  const otpRecord = await prisma.userOtp.findFirst({
    where: {
      userId: user.id,
      expiresAt: {
        gte: new Date(),
      },
    },
  })

  if (!otpRecord || otpRecord.otp !== otp) {
    throw new ApiError(httpStatus.FORBIDDEN, "Forbidden!")
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { isVerified: true },
  })

  return { message: "Email verified successfully" }
}

// get user profile
const getMyProfile = async (userId: string) => {
  const userProfile = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    include: {
      teacher: true, // Include teacher relation if needed
    },
  })

  return userProfile
}

// change password

const changePassword = async (
  userToken: string,
  newPassword: string,
  oldPassword: string
) => {
  const decodedToken = jwtHelpers.verifyToken(userToken, config.jwt.jwt_secret!)

  const user = await prisma.user.findUnique({
    where: { id: decodedToken?.id },
  })

  if (!user) {
    throw new ApiError(404, "User not found")
  }

  const isPasswordValid = await bcrypt.compare(oldPassword, user?.password)

  if (!isPasswordValid) {
    throw new ApiError(401, "Incorrect old password")
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12)

  const result = await prisma.user.update({
    where: {
      id: decodedToken.id,
    },
    data: {
      password: hashedPassword,
    },
  })
  return { message: "Password changed successfully" }
}

const forgotPassword = async (payload: { email: string }) => {
  const userData = await prisma.user.findUniqueOrThrow({
    where: {
      email: payload.email,
    },
  })

  const resetPassToken = jwtHelpers.generateToken(
    { email: userData.email, role: userData.role, id: userData.id },
    config.jwt.reset_pass_secret as Secret,
    config.jwt.reset_pass_token_expires_in as string
  )

  const resetPassLink =
    config.reset_pass_link + `?userId=${userData.id}&token=${resetPassToken}`

  await sendEmail(
    userData.email,
    "Reset Your Password",
    `
     <div style="font-family: Arial, sans-serif; line-height: 1.6;">
          <p>Dear ${userData.name},</p>
          
          <p>We received a request to reset your password. Click the button below to reset your password:</p>
          
          <a href="${resetPassLink}" style="text-decoration: none;">
            <button style="background-color: #007BFF; color: white; padding: 10px 20px; border: none; border-radius: 5px; font-size: 16px; cursor: pointer;">
              Reset Password
            </button>
          </a>
          
          <p>If you did not request a password reset, please ignore this email or contact support if you have any concerns.</p>
          
          <p>Thank you</p>
</div>

      `
  )
  return { message: "Reset password link sent via your email successfully" }
}

// reset password
const resetPassword = async (token: string, payload: { password: string }) => {
  const isValidToken = jwtHelpers.verifyToken(
    token,
    config.jwt.reset_pass_secret as Secret
  )

  if (!isValidToken) {
    throw new ApiError(httpStatus.FORBIDDEN, "Forbidden!")
  }

  const userData = await prisma.user.findUniqueOrThrow({
    where: {
      id: isValidToken.id,
    },
  })

  // hash password
  const password = await bcrypt.hash(payload.password, 12)

  // update into database
  await prisma.user.update({
    where: {
      id: userData.id,
    },
    data: {
      password,
    },
  })
  return { message: "Password reset successfully" }
}

export const AuthServices = {
  loginUser,
  getMyProfile,
  changePassword,
  forgotPassword,
  resetPassword,
  verifyUser,
}
