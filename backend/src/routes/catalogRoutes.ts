import { Router } from "express";
import {
  createGroup,
  getGroups,
  createCategory,
  getCategories,
  createProduct,
  getProducts,
} from "../controllers/catalogController";
import { authenticateJWT, requireAdmin } from "../middlewares/authMiddleware";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Catalog
 *   description: E-Commerce Product Catalog Management APIs (Groups, Categories, Products)
 */

// ====================================================
// GROUPS ENDPOINTS
// ====================================================

/**
 * @swagger
 * /api/v1/catalog/groups:
 *   post:
 *     summary: Create a new high-level catalog group
 *     description: Admins can register a new group (e.g. "industrial" for Industrial Lighting).
 *     tags: [Catalog]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - id
 *               - name
 *             properties:
 *               id:
 *                 type: string
 *                 description: Unique string ID code for the group (will be slugified)
 *                 example: seasonal
 *               name:
 *                 type: string
 *                 description: Human-readable display label
 *                 example: Seasonal Lighting
 *               description:
 *                 type: string
 *                 description: Optional summary of group catalog items
 *                 example: Festive, autumn, and summer lighting designs
 *     responses:
 *       201:
 *         description: Group created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Group created successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: seasonal
 *                     name:
 *                       type: string
 *                       example: Seasonal Lighting
 *                     description:
 *                       type: string
 *                       example: Festive, autumn, and summer lighting designs
 *       400:
 *         description: Validation failed (missing required parameters)
 *       401:
 *         description: Unauthorized (Token is invalid or missing)
 *       403:
 *         description: Forbidden (Admin privileges required)
 *       409:
 *         description: Conflict (Group ID already exists)
 */
router.post("/groups", authenticateJWT, requireAdmin, createGroup);

/**
 * @swagger
 * /api/v1/catalog/groups:
 *   get:
 *     summary: Fetch all registered catalog groups
 *     tags: [Catalog]
 *     responses:
 *       200:
 *         description: List of catalog groups retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 count:
 *                   type: integer
 *                   example: 6
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: indoor
 *                       name:
 *                         type: string
 *                         example: Indoor lighting
 *                       description:
 *                         type: string
 *                         example: null
 */
router.get("/groups", getGroups);

// ====================================================
// CATEGORIES ENDPOINTS
// ====================================================

/**
 * @swagger
 * /api/v1/catalog/categories:
 *   post:
 *     summary: Create a new category
 *     description: Admins can register a new category under a parent group (group must exist).
 *     tags: [Catalog]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - slug
 *               - name
 *               - image
 *               - group
 *             properties:
 *               slug:
 *                 type: string
 *                 description: Unique category slug (e.g. "garden-spots")
 *                 example: garden-spots
 *               name:
 *                 type: string
 *                 description: Display name of the category
 *                 example: Garden Spots
 *               image:
 *                 type: string
 *                 description: Static asset image path or absolute URL
 *                 example: /assets/cat-outdoor.jpg
 *               group:
 *                 type: string
 *                 description: Mapped Group ID code (must exist in groups table)
 *                 example: outdoor
 *     responses:
 *       201:
 *         description: Category created successfully
 *       400:
 *         description: Validation failed or parent group mapping does not exist
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       409:
 *         description: Conflict (Category slug already exists)
 */
router.post("/categories", authenticateJWT, requireAdmin, createCategory);

/**
 * @swagger
 * /api/v1/catalog/categories:
 *   get:
 *     summary: Fetch all categories
 *     description: Retrieve all categories, optionally filtered by a specific group ID.
 *     tags: [Catalog]
 *     parameters:
 *       - in: query
 *         name: group
 *         schema:
 *           type: string
 *         description: Optional Group ID to filter categories by
 *         example: indoor
 *     responses:
 *       200:
 *         description: Categories retrieved successfully
 */
router.get("/categories", getCategories);

// ====================================================
// PRODUCTS ENDPOINTS
// ====================================================

/**
 * @swagger
 * /api/v1/catalog/products:
 *   post:
 *     summary: Create a new product
 *     description: Admins can register a product under a category (categorySlug must exist).
 *     tags: [Catalog]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - brand
 *               - categorySlug
 *               - price
 *               - image
 *               - description
 *             properties:
 *               name:
 *                 type: string
 *                 example: Brass Halo Chandelier
 *               brand:
 *                 type: string
 *                 example: Lumio
 *               categorySlug:
 *                 type: string
 *                 description: Target category slug (must exist in categories table)
 *                 example: chandeliers
 *               price:
 *                 type: number
 *                 format: float
 *                 example: 189.95
 *               oldPrice:
 *                 type: number
 *                 format: float
 *                 example: 249.95
 *               image:
 *                 type: string
 *                 example: /assets/cat-chandelier.jpg
 *               color:
 *                 type: string
 *                 example: Brass
 *               material:
 *                 type: string
 *                 example: Metal
 *               style:
 *                 type: string
 *                 example: Modern
 *               fitting:
 *                 type: string
 *                 example: E27
 *               inStock:
 *                 type: boolean
 *                 example: true
 *               description:
 *                 type: string
 *                 example: High-quality luxury metal framing chandelier with ambient glow.
 *               specs:
 *                 type: object
 *                 example: { "warranty": "3 years", "dimmable": "Yes" }
 *     responses:
 *       201:
 *         description: Product created successfully
 *       400:
 *         description: Validation failed or mapped category does not exist
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.post("/products", authenticateJWT, requireAdmin, createProduct);

/**
 * @swagger
 * /api/v1/catalog/products:
 *   get:
 *     summary: Fetch products list
 *     description: Retrieve all catalog products, optionally filtered by category or searched by text query terms.
 *     tags: [Catalog]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Category slug to filter products by
 *         example: chandeliers
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Free text term search (searches name, brand, description)
 *         example: Brass
 *     responses:
 *       200:
 *         description: List of products retrieved successfully
 */
router.get("/products", getProducts);

export default router;
