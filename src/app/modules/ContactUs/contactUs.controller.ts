import config from "../../../config"
import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../../shared/sendResponse"
import { sendEmail } from "../../utils/sendEmail"

const ContactUs = catchAsync(async (req, res) => {
  const { name, email, message, subject } = req.body
  const emailContent = `
    <h1>Contact Us Form Submission</h1>
    <p><strong>Name:</strong> ${name}</p>
    <p><strong>Email:</strong> ${email}</p>
    <p><strong>Subject:</strong> ${subject}</p>
    <p><strong>Message:</strong></p>
    <p>${message}</p>
  `

  await sendEmail(config.email!, "ContactUs Form Submission", emailContent)

  sendResponse(res, {
    statusCode: 200,
    message: "Contact Us form submitted successfully",
    data: null,
  })
})

export const contactUsController = {
  ContactUs,
}
