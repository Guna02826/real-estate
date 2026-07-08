import prisma from '../utils/prisma.js';
import { z } from 'zod';

const propertySchema = z.object({
  title: z.string().min(5),
  description: z.string().min(10),
  property_type: z.enum(['apartment', 'house', 'villa', 'plot', 'commercial']),
  city: z.string().min(2),
  price: z.string().transform(Number),
  bedrooms: z.string().transform(Number).optional(),
});

export const createProperty = async (req, res) => {
  try {
    const validatedData = propertySchema.parse(req.body);
    
    let imageUrl = null;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const property = await prisma.property.create({
      data: {
        ...validatedData,
        owner_id: req.userId,
        image_url: imageUrl,
      }
    });

    res.status(201).json({ message: 'Property created successfully', property });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation failed', errors: error.errors });
    }
    console.error('Create property error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getProperties = async (req, res) => {
  try {
    const { city, minPrice, maxPrice, property_type, bedrooms, sort, page = 1, limit = 10 } = req.query;
    
    // Build dynamic query
    const query = {};
    if (city) query.city = { contains: city, mode: 'insensitive' };
    if (property_type) query.property_type = property_type;
    if (bedrooms) query.bedrooms = Number(bedrooms);
    
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.gte = Number(minPrice);
      if (maxPrice) query.price.lte = Number(maxPrice);
    }

    let sortObj = { id: 'desc' }; // default newest
    if (sort === 'price_asc') sortObj = { price: 'asc' };
    if (sort === 'price_desc') sortObj = { price: 'desc' };

    const limitNum = parseInt(limit, 10);
    const pageNum = parseInt(page, 10);
    const skipNum = (pageNum - 1) * limitNum;

    const properties = await prisma.property.findMany({
      where: query,
      orderBy: sortObj,
      skip: skipNum,
      take: limitNum + 1, // fetch one extra
      include: {
        owner: {
          select: { name: true, email: true }
        }
      }
    });

    let hasNextPage = false;
    if (properties.length > limitNum) {
      hasNextPage = true;
      properties.pop(); // Remove the extra item
    }

    res.json({ properties, hasNextPage });
  } catch (error) {
    console.error('Get properties error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getPropertyById = async (req, res) => {
  try {
    const property = await prisma.property.findUnique({
      where: { id: req.params.id },
      include: {
        owner: {
          select: { name: true, email: true }
        }
      }
    });
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Similar Properties Logic (Phase 5 requirement)
    // Same city, same type, +/- 20% budget
    const similarProperties = await prisma.property.findMany({
      where: {
        id: { not: property.id },
        city: property.city,
        property_type: property.property_type,
        price: {
          gte: property.price * 0.8,
          lte: property.price * 1.2
        }
      },
      take: 4
    });

    res.json({ property, similarProperties });
  } catch (error) {
    console.error('Get property by id error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const updateProperty = async (req, res) => {
  try {
    const property = await prisma.property.findUnique({ where: { id: req.params.id } });
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Ownership Check
    if (property.owner_id !== req.userId) {
      return res.status(403).json({ message: 'Unauthorized to edit this property' });
    }

    const validatedData = propertySchema.partial().parse(req.body);
    
    if (req.file) {
      validatedData.image_url = `/uploads/${req.file.filename}`;
    }

    const updatedProperty = await prisma.property.update({
      where: { id: req.params.id },
      data: validatedData
    });

    res.json({ message: 'Property updated successfully', property: updatedProperty });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation failed', errors: error.errors });
    }
    console.error('Update property error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const deleteProperty = async (req, res) => {
  try {
    const property = await prisma.property.findUnique({ where: { id: req.params.id } });
    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    if (property.owner_id !== req.userId) {
      return res.status(403).json({ message: 'Unauthorized to delete this property' });
    }

    await prisma.property.delete({ where: { id: req.params.id } });
    res.json({ message: 'Property deleted successfully' });
  } catch (error) {
    console.error('Delete property error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getMyProperties = async (req, res) => {
  try {
    const properties = await prisma.property.findMany({
      where: { owner_id: req.userId },
      orderBy: { createdAt: 'desc' },
      include: {
        owner: {
          select: { name: true, email: true }
        }
      }
    });
    res.json({ properties });
  } catch (error) {
    console.error('Get my properties error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
