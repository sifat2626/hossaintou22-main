import catchAsync from "../../../shared/catchAsync"
import sendResponse from "../../../shared/sendResponse"
import { TestimonialServices } from "./testimonial.service"

const createTestimonial = catchAsync(async (req, res) => {
  const testimonial = await TestimonialServices.createTestimonial(req.body)

  sendResponse(res, {
    statusCode: 200,
    message: "Testimonial created successfully",
    data: testimonial,
  })
})

const getAllTestimonials = catchAsync(async (req, res) => {
  const testimonials = await TestimonialServices.getAllTestimonials(req.query)

  sendResponse(res, {
    statusCode: 200,
    message: "Testimonials retrieved successfully",
    data: testimonials,
  })
})

const getSingleTestimonial = catchAsync(async (req, res) => {
  const testimonial = await TestimonialServices.getSingleTestimonial(req.params.id)

  sendResponse(res, {
    statusCode: 200,
    message: "Testimonial retrieved successfully",
    data: testimonial,
  })
})

const updateTestimonial = catchAsync(async (req, res) => {
  const testimonial = await TestimonialServices.updateTestimonial(req.params.id, req.body)

  sendResponse(res, {
    statusCode: 200,
    message: "Testimonial updated successfully",
    data: testimonial,
  })
})

const deleteTestimonial = catchAsync(async (req, res) => {
  const testimonial = await TestimonialServices.deleteTestimonial(req.params.id)

  sendResponse(res, {
    statusCode: 200,
    message: "Testimonial deleted successfully",
    data: testimonial,
  })
})

export const TestimonialControllers = {
  createTestimonial,
  getAllTestimonials,
  getSingleTestimonial,
  updateTestimonial,
  deleteTestimonial,
}
