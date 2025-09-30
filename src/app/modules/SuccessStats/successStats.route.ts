import express from 'express';
import auth from '../../middlewares/auth';
import { UserRole } from '@prisma/client';
import { SuccessStatsControllers } from './successStats.controller';

const router = express.Router();

router.post('/', auth(UserRole.ADMIN), SuccessStatsControllers.createSuccessStats);
router.get('/', SuccessStatsControllers.getAllSuccessStatss);
router.get('/:id', SuccessStatsControllers.getSingleSuccessStats);
router.patch('/:id', auth(UserRole.ADMIN), SuccessStatsControllers.updateSuccessStats);
router.delete('/:id', auth(UserRole.ADMIN), SuccessStatsControllers.deleteSuccessStats);

export const SuccessStatsRoutes = router;
