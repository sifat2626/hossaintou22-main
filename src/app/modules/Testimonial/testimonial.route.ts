import express from 'express';
import auth from '../../middlewares/auth';
import { UserRole } from '@prisma/client';
import { TestimonialControllers } from './testimonial.controller';

const router = express.Router();

router.post('/', auth(UserRole.ADMIN), TestimonialControllers.createTestimonial);
router.get('/', TestimonialControllers.getAllTestimonials);
router.get('/:id', TestimonialControllers.getSingleTestimonial);
router.patch('/:id', auth(UserRole.ADMIN), TestimonialControllers.updateTestimonial);
router.delete('/:id', auth(UserRole.ADMIN), TestimonialControllers.deleteTestimonial);

export const TestimonialRoutes = router;
