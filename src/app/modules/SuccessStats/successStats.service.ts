import { SuccessStats } from "@prisma/client";
import prisma from "../../../shared/prisma";
import ApiError from "../../../errors/ApiErrors"

const createSuccessStats = async (payload: SuccessStats) => {
  const successStats = await prisma.successStats.create({
    data: payload,
  });
  return successStats;
};

const getAllSuccessStatss = async (query: any) => {
  const { page = 1, limit = 10 } = query;

  const skip = (Number(page) - 1) * Number(limit);
  const take = Number(limit);

  const whereConditions: any = {};

  const totalCount = await prisma.successStats.count({
    where: whereConditions,
  });

  const successStatss = await prisma.successStats.findMany({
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
    data: successStatss,
  };
};

const getSingleSuccessStats = async (id: string) => {
  const successStats = await prisma.successStats.findUnique({
    where: {
      id,
    },
  });

  if (!successStats) {
    throw new ApiError(400, "SuccessStats not found");
  }

  return successStats;
};

const updateSuccessStats = async (id: string, payload: Partial<SuccessStats>) => {
  const successStats = await prisma.successStats.update({
    where: {
      id,
    },
    data: payload,
  });

  return successStats;
};

const deleteSuccessStats = async (id: string) => {
  const successStats = await prisma.successStats.findUnique({
    where: {
      id,
    },
  });

  if (!successStats) {
    throw new ApiError(400, "SuccessStats not found");
  }

  await prisma.successStats.delete({
    where: {
      id,
    },
  });

  return successStats;
};

export const SuccessStatsServices = {
  createSuccessStats,
  getAllSuccessStatss,
  getSingleSuccessStats,
  updateSuccessStats,
  deleteSuccessStats,
};