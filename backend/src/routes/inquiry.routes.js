import express from 'express';
import { createInquiry, getInquiries } from '../controllers/inquiry.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import rateLimit from 'express-rate-limit';

const router = express.Router();

// Rate limiter for inquiry submission
const inquiryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // Limit each IP to 5 requests per `window` (here, per hour)
  message: { message: 'Too many inquiries sent from this IP, please try again after an hour' },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * @swagger
 * /api/inquiries/{propertyId}/inquire:
 *   post:
 *     summary: Send an inquiry for a property
 *     tags: [Inquiries]
 *     parameters:
 *       - in: path
 *         name: propertyId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [sender_name, sender_email, message]
 *             properties:
 *               sender_name:
 *                 type: string
 *               sender_email:
 *                 type: string
 *               message:
 *                 type: string
 *     responses:
 *       201:
 *         description: Inquiry sent successfully
 *       400:
 *         description: Validation failed or duplicate inquiry
 */
router.post('/:propertyId/inquire', inquiryLimiter, createInquiry);
/**
 * @swagger
 * /api/inquiries:
 *   get:
 *     summary: Get all inquiries received for properties owned by the current user
 *     tags: [Inquiries]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of inquiries
 */
router.get('/', authenticate, getInquiries);

export default router;
