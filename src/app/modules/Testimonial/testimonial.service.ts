import { Testimonial } from "@prisma/client";
import prisma from "../../../shared/prisma";
import ApiError from "../../../errors/ApiErrors"

const createTestimonial = async (payload: Testimonial) => {
  const testimonial = await prisma.testimonial.create({
    data: payload,
  });
  return testimonial;
};

const getAllTestimonials = async (query: any) => {
  const { page = 1, limit = 10 } = query;

  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const whereConditions: any = {};

  const totalCount = await prisma.testimonial.count({
    where: whereConditions,
  });

  const testimonials = await prisma.testimonial.findMany({
    where: whereConditions,
    skip,
    take,
  });

  return {
    meta: {
      page: Number(page),
      limit: Number(limit),
      totalCount,
      totalPages: Math.ceil(totalCount / Number(limit)),
    },
    data: testimonials,
  };
};

const getSingleTestimonial = async (id: string) => {
  const testimonial = await prisma.testimonial.findUnique({
    where: {
      id,
    },
  });

  if (!testimonial) {
    throw new ApiError(400, "Testimonial not found");
  }

  return testimonial;
};

const updateTestimonial = async (id: string, payload: Partial<Testimonial>) => {
  const testimonial = await prisma.testimonial.update({
    where: {
      id,
    },
    data: payload,
  });

  return testimonial;
};

const deleteTestimonial = async (id: string) => {
  const testimonial = await prisma.testimonial.findUnique({
    where: {
      id,
    },
  });

  if (!testimonial) {
    throw new ApiError(400, "Testimonial not found");
  }

  await prisma.testimonial.delete({
    where: {
      id,
    },
  });

  return testimonial;
};

export const TestimonialServices = {
  createTestimonial,
  getAllTestimonials,
  getSingleTestimonial,
  updateTestimonial,
  deleteTestimonial,
};