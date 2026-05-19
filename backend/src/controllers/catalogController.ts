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
  seoTitle: z.string().optional().nullable(),
  seoDescription: z.string().optional().nullable(),
  seoKeywords: z.string().optional().nullable(),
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

export const updateGroup = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const parsed = createGroupSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
      return next(new AppError(`Validation failed: ${errors}`, 400));
    }
    
    // Check if group exists
    const existingGroup = await prisma.group.findUnique({ where: { id } });
    if (!existingGroup) {
      return next(new AppError(`Group not found`, 404));
    }

    const { name, description } = parsed.data;

    const updatedGroup = await prisma.group.update({
      where: { id },
      data: { name, description },
    });

    res.status(200).json({ success: true, message: "Group updated successfully", data: updatedGroup });
  } catch (error) {
    next(error);
  }
};

export const deleteGroup = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    
    const existingGroup = await prisma.group.findUnique({ where: { id } });
    
    if (!existingGroup) {
      return next(new AppError(`Group not found`, 404));
    }

    const categoriesCount = await prisma.category.count({ where: { group: id } });
    if (categoriesCount > 0) {
      return next(new AppError(`Cannot delete group. It contains ${categoriesCount} categories. Reassign them first.`, 400));
    }

    await prisma.group.delete({ where: { id } });
    res.status(200).json({ success: true, message: "Group deleted successfully" });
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

export const updateCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { slug } = req.params;
    const parsed = createCategorySchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
      return next(new AppError(`Validation failed: ${errors}`, 400));
    }

    // Check if category exists
    const existingCategory = await prisma.category.findUnique({ where: { slug } });
    if (!existingCategory) {
      return next(new AppError(`Category not found`, 404));
    }

    const { name, image, group } = parsed.data;

    // Verify if mapping group exists
    const existingGroup = await prisma.group.findUnique({ where: { id: group } });
    if (!existingGroup) {
      return next(new AppError(`Target Group mapping "${group}" does not exist in groups registry.`, 400));
    }

    const updatedCategory = await prisma.category.update({
      where: { slug },
      data: { name, image, group },
    });

    res.status(200).json({ success: true, message: "Category updated successfully", data: updatedCategory });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { slug } = req.params;
    
    const existingCategory = await prisma.category.findUnique({ 
      where: { slug }, 
      include: { _count: { select: { products: true } } } 
    });
    
    if (!existingCategory) {
      return next(new AppError(`Category not found`, 404));
    }
    if (existingCategory._count.products > 0) {
      return next(new AppError(`Cannot delete category. It contains ${existingCategory._count.products} products.`, 400));
    }

    await prisma.category.delete({ where: { slug } });
    res.status(200).json({ success: true, message: "Category deleted successfully" });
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
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        seoKeywords: data.seoKeywords,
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

export const getProductBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { slug } = req.params;
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: {
          select: { name: true, group: true },
        },
      },
    });

    if (!product) {
      return next(new AppError("Product not found", 404));
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { slug } = req.params;
    const parsed = createProductSchema.safeParse(req.body);
    if (!parsed.success) {
      const errors = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(", ");
      return next(new AppError(`Validation failed: ${errors}`, 400));
    }

    const existingProduct = await prisma.product.findUnique({ where: { slug } });
    if (!existingProduct) {
      return next(new AppError(`Product not found`, 404));
    }

    const data = parsed.data;

    // Verify target category exists
    const existingCat = await prisma.category.findUnique({ where: { slug: data.categorySlug } });
    if (!existingCat) {
      return next(new AppError(`Category mapping "${data.categorySlug}" does not exist.`, 400));
    }

    const updatedProduct = await prisma.product.update({
      where: { slug },
      data: {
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
        seoTitle: data.seoTitle,
        seoDescription: data.seoDescription,
        seoKeywords: data.seoKeywords,
      },
    });

    res.status(200).json({ success: true, message: "Product updated successfully", data: updatedProduct });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { slug } = req.params;
    
    const existingProduct = await prisma.product.findUnique({ where: { slug } });
    if (!existingProduct) {
      return next(new AppError(`Product not found`, 404));
    }

    await prisma.product.delete({ where: { slug } });
    res.status(200).json({ success: true, message: "Product deleted successfully" });
  } catch (error) {
    next(error);
  }
};// ====================================================
// GENERIC ATTRIBUTES CRUD (Brands, Colors, Light Colors, etc.)
// ====================================================

// Generic helper to get current array
const getAttributeArray = async (type: string): Promise<any[]> => {
  const config = await prisma.cmsConfig.findUnique({ where: { key: type } });
  if (!config || !config.value) return [];
  if (Array.isArray(config.value)) return config.value;
  return [];
};

export const getAttributeItems = (type: string) => async (_req: Request, res: Response): Promise<void> => {
  try {
    const items = await getAttributeArray(type);
    res.json({ success: true, count: items.length, data: items });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createAttributeItem = (type: string) => async (req: Request, res: Response): Promise<void> => {
  try {
    const items = await getAttributeArray(type);
    const newItem = { id: crypto.randomUUID(), ...req.body };
    items.push(newItem);

    await prisma.cmsConfig.upsert({
      where: { key: type },
      update: { value: items as any },
      create: { key: type, value: items as any }
    });

    res.status(201).json({ success: true, message: `${type} item created successfully`, data: newItem });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateAttributeItem = (type: string) => async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    let items = await getAttributeArray(type);
    const index = items.findIndex((i) => i.id === id);
    
    if (index === -1) {
      res.status(404).json({ success: false, message: "Item not found" });
      return;
    }

    items[index] = { ...items[index], ...req.body, id }; // Ensure ID is preserved
    await prisma.cmsConfig.update({
      where: { key: type },
      data: { value: items as any }
    });

    res.json({ success: true, message: `${type} item updated successfully`, data: items[index] });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteAttributeItem = (type: string) => async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    let items = await getAttributeArray(type);
    const newItems = items.filter((i) => i.id !== id);

    if (items.length === newItems.length) {
      res.status(404).json({ success: false, message: "Item not found" });
      return;
    }

    await prisma.cmsConfig.update({
      where: { key: type },
      data: { value: newItems as any }
    });

    res.json({ success: true, message: `${type} item deleted successfully` });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
