import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { prisma } from "../config/db";
import { AppError } from "../middlewares/errorMiddleware";

// Helper to generate unique product slugs
const generateUniqueProductSlug = async (name: string): Promise<string> => {
  const baseSlug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  let slug = baseSlug;
  let counter = 1;
  while (true) {
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (!existing) return slug;
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
};

// ==========================================
// 1. ZOD VALIDATION SCHEMAS
// ==========================================

const createGroupSchema = z.object({
  id: z
    .string()
    .min(1, "Group ID is required")
    .toLowerCase()
    .transform((s) => s.trim().replace(/[^a-z0-9]+/g, "-")),
  name: z.string().min(1, "Group name is required").trim(),
  description: z.string().optional().nullable(),
});

const createCategorySchema = z.object({
  slug: z
    .string()
    .min(1, "Category slug is required")
    .toLowerCase()
    .transform((s) => s.trim().replace(/[^a-z0-9]+/g, "-")),
  name: z.string().min(1, "Category name is required").trim(),
  image: z.string().min(1, "Category image path/URL is required").trim(),
  group: z.string().min(1, "Group mapping is required").trim().toLowerCase(),
});

const createProductSchema = z.object({
  name: z.string().min(1, "Product name is required").trim(),
  brand: z.string().min(1, "Brand name is required").trim(),
  categorySlug: z.string().min(1, "Category slug is required").trim(),
  price: z.number().positive("Price must be a positive number"),
  oldPrice: z.number().positive("Old price must be positive").optional().nullable(),
  image: z.string().min(1, "Product image path/URL is required").trim(),
  color: z.string().optional().nullable(),
  material: z.string().optional().nullable(),
  style: z.string().optional().nullable(),
  fitting: z.string().optional().nullable(),
  inStock: z.boolean().default(true),
  description: z.string().min(1, "Product description is required").trim(),
  specs: z.record(z.any()).optional().default({}),
});

// ==========================================
// 2. GROUPS CONTROLLERS
// ==========================================

export const createGroup = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = createGroupSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
      return next(new AppError(`Validation failed: ${errors}`, 400));
    }

    const { id, name, description } = parsed.data;

    // Check if group ID already exists
    const existingGroup = await prisma.group.findUnique({ where: { id } });
    if (existingGroup) {
      return next(new AppError(`Group with ID/Code "${id}" already exists`, 409));
    }

    const newGroup = await prisma.group.create({
      data: {
        id,
        name,
        description,
      },
    });

    res.status(201).json({
      success: true,
      message: "Group created successfully",
      data: newGroup,
    });
  } catch (error) {
    next(error);
  }
};

export const getGroups = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const groups = await prisma.group.findMany({
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
      success: true,
      count: groups.length,
      data: groups,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 3. CATEGORIES CONTROLLERS
// ==========================================

export const createCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = createCategorySchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
      return next(new AppError(`Validation failed: ${errors}`, 400));
    }

    const { slug, name, image, group } = parsed.data;

    // Check if category slug already exists
    const existingCategory = await prisma.category.findUnique({ where: { slug } });
    if (existingCategory) {
      return next(new AppError(`Category with slug "${slug}" already exists`, 409));
    }

    // Verify if mapping group exists in the groups table
    const existingGroup = await prisma.group.findUnique({ where: { id: group } });
    if (!existingGroup) {
      return next(new AppError(`Target Group mapping "${group}" does not exist in groups registry. Please create the group first.`, 400));
    }

    const newCategory = await prisma.category.create({
      data: {
        slug,
        name,
        image,
        group,
      },
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: newCategory,
    });
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { group } = req.query;

    const categories = await prisma.category.findMany({
      where: group ? { group: String(group) } : undefined,
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 4. PRODUCTS CONTROLLERS
// ==========================================

export const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const parsed = createProductSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
      return next(new AppError(`Validation failed: ${errors}`, 400));
    }

    const data = parsed.data;

    // Verify target category exists
    const existingCat = await prisma.category.findUnique({ where: { slug: data.categorySlug } });
    if (!existingCat) {
      return next(new AppError(`Category mapping "${data.categorySlug}" does not exist.`, 400));
    }

    // Generate unique slug
    const uniqueSlug = await generateUniqueProductSlug(data.name);

    const newProduct = await prisma.product.create({
      data: {
        slug: uniqueSlug,
        name: data.name,
        brand: data.brand,
        categorySlug: data.categorySlug,
        price: data.price,
        oldPrice: data.oldPrice,
        image: data.image,
        color: data.color,
        material: data.material,
        style: data.style,
        fitting: data.fitting,
        inStock: data.inStock,
        description: data.description,
        specs: data.specs,
      },
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: newProduct,
    });
  } catch (error) {
    next(error);
  }
};

export const getProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { category, search } = req.query;

    const where: any = {};
    if (category) {
      where.categorySlug = String(category);
    }
    if (search) {
      where.OR = [
        { name: { contains: String(search), mode: "insensitive" } },
        { brand: { contains: String(search), mode: "insensitive" } },
        { description: { contains: String(search), mode: "insensitive" } },
      ];
    }

    const productsList = await prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        category: {
          select: { name: true, group: true },
        },
      },
    });

    res.status(200).json({
      success: true,
      count: productsList.length,
      data: productsList,
    });
  } catch (error) {
    next(error);
  }
};
