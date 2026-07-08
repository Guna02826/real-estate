import prisma from '../utils/prisma.js';
import { z } from 'zod';

const inquirySchema = z.object({
  sender_email: z.string().email(),
  sender_name: z.string().min(2),
  message: z.string().min(10),
});

export const createInquiry = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const validatedData = inquirySchema.parse(req.body);

    const property = await prisma.property.findUnique({ where: { id: propertyId } });
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Check if inquiry already exists
    const existing = await prisma.inquiry.findUnique({
      where: {
        property_id_sender_email: {
          property_id: propertyId,
          sender_email: validatedData.sender_email
        }
      }
    });

    if (existing) {
      return res.status(400).json({ message: 'You have already sent an inquiry for this property.' });
    }

    const inquiry = await prisma.inquiry.create({
      data: {
        property_id: propertyId,
        sender_name: validatedData.sender_name,
        sender_email: validatedData.sender_email,
        message: validatedData.message
      }
    });

    res.status(201).json({ message: 'Inquiry sent successfully', inquiry });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation failed', errors: error.errors });
    }
    console.error('Create inquiry error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getInquiries = async (req, res) => {
  try {
    const inquiries = await prisma.inquiry.findMany({
      where: {
        property: {
          owner_id: req.userId
        }
      },
      include: {
        property: {
          select: { title: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ inquiries });
  } catch (error) {
    console.error('Get inquiries error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
