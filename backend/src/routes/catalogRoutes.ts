import { Router } from "express";
import {
  createGroup,
  getGroups,
  updateGroup,
  deleteGroup,
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory,
  createProduct,
  getProducts,
  getProductBySlug,
  updateProduct,
  deleteProduct,
  getAttributeItems,
  createAttributeItem,
  updateAttributeItem,
  deleteAttributeItem,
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

/**
 * @swagger
 * /api/v1/catalog/groups/{id}:
 *   put:
 *     summary: Update an existing catalog group
 *     tags: [Catalog]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Group ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Group updated successfully
 *   delete:
 *     summary: Delete a catalog group
 *     tags: [Catalog]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Group ID
 *     responses:
 *       200:
 *         description: Group deleted successfully
 */
router.put("/groups/:id", authenticateJWT, requireAdmin, updateGroup);
router.delete("/groups/:id", authenticateJWT, requireAdmin, deleteGroup);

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

/**
 * @swagger
 * /api/v1/catalog/categories/{slug}:
 *   put:
 *     summary: Update an existing category
 *     tags: [Catalog]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: Category slug
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               image:
 *                 type: string
 *               group:
 *                 type: string
 *     responses:
 *       200:
 *         description: Category updated successfully
 *   delete:
 *     summary: Delete a category
 *     tags: [Catalog]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: Category slug
 *     responses:
 *       200:
 *         description: Category deleted successfully
 */
router.put("/categories/:slug", authenticateJWT, requireAdmin, updateCategory);
router.delete("/categories/:slug", authenticateJWT, requireAdmin, deleteCategory);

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
router.get("/products/:slug", getProductBySlug);

/**
 * @swagger
 * /api/v1/catalog/products/{slug}:
 *   put:
 *     summary: Update an existing product
 *     tags: [Catalog]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: Product slug
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               brand:
 *                 type: string
 *               categorySlug:
 *                 type: string
 *               price:
 *                 type: number
 *               oldPrice:
 *                 type: number
 *               image:
 *                 type: string
 *               color:
 *                 type: string
 *               material:
 *                 type: string
 *               style:
 *                 type: string
 *               fitting:
 *                 type: string
 *               inStock:
 *                 type: boolean
 *               description:
 *                 type: string
 *               specs:
 *                 type: object
 *     responses:
 *       200:
 *         description: Product updated successfully
 *   delete:
 *     summary: Delete a product
 *     tags: [Catalog]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: Product slug
 *     responses:
 *       200:
 *         description: Product deleted successfully
 */
router.put("/products/:slug", authenticateJWT, requireAdmin, updateProduct);
router.delete("/products/:slug", authenticateJWT, requireAdmin, deleteProduct);

// ====================================================
// BRANDS ENDPOINTS
// ====================================================

/**
 * @swagger
 * /api/v1/catalog/brands:
 *   get:
 *     summary: Fetch all brands
 *     tags: [Catalog Attributes]
 *     responses:
 *       200:
 *         description: List retrieved successfully
 *   post:
 *     summary: Create a new brand
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Item created successfully
 * 
 * /api/v1/catalog/brands/{id}:
 *   put:
 *     summary: Update a brand
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Item updated successfully
 *   delete:
 *     summary: Delete a brand
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item deleted successfully
 */
router.get("/brands", getAttributeItems("brands"));
router.post("/brands", authenticateJWT, requireAdmin, createAttributeItem("brands"));
router.put("/brands/:id", authenticateJWT, requireAdmin, updateAttributeItem("brands"));
router.delete("/brands/:id", authenticateJWT, requireAdmin, deleteAttributeItem("brands"));

// ====================================================
// COLORS ENDPOINTS
// ====================================================

/**
 * @swagger
 * /api/v1/catalog/colors:
 *   get:
 *     summary: Fetch all colors
 *     tags: [Catalog Attributes]
 *     responses:
 *       200:
 *         description: List retrieved successfully
 *   post:
 *     summary: Create a new color
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               hex:
 *                 type: string
 *     responses:
 *       201:
 *         description: Item created successfully
 * 
 * /api/v1/catalog/colors/{id}:
 *   put:
 *     summary: Update a color
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Item updated successfully
 *   delete:
 *     summary: Delete a color
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item deleted successfully
 */
router.get("/colors", getAttributeItems("colors"));
router.post("/colors", authenticateJWT, requireAdmin, createAttributeItem("colors"));
router.put("/colors/:id", authenticateJWT, requireAdmin, updateAttributeItem("colors"));
router.delete("/colors/:id", authenticateJWT, requireAdmin, deleteAttributeItem("colors"));

// ====================================================
// LIGHT COLORS ENDPOINTS
// ====================================================

/**
 * @swagger
 * /api/v1/catalog/light-colors:
 *   get:
 *     summary: Fetch all light colors
 *     tags: [Catalog Attributes]
 *     responses:
 *       200:
 *         description: List retrieved successfully
 *   post:
 *     summary: Create a new light color
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               hex:
 *                 type: string
 *     responses:
 *       201:
 *         description: Item created successfully
 * 
 * /api/v1/catalog/light-colors/{id}:
 *   put:
 *     summary: Update a light color
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Item updated successfully
 *   delete:
 *     summary: Delete a light color
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item deleted successfully
 */
router.get("/light-colors", getAttributeItems("light-colors"));
router.post("/light-colors", authenticateJWT, requireAdmin, createAttributeItem("light-colors"));
router.put("/light-colors/:id", authenticateJWT, requireAdmin, updateAttributeItem("light-colors"));
router.delete("/light-colors/:id", authenticateJWT, requireAdmin, deleteAttributeItem("light-colors"));

// ====================================================
// MATERIALS ENDPOINTS
// ====================================================

/**
 * @swagger
 * /api/v1/catalog/materials:
 *   get:
 *     summary: Fetch all materials
 *     tags: [Catalog Attributes]
 *     responses:
 *       200:
 *         description: List retrieved successfully
 *   post:
 *     summary: Create a new material
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Item created successfully
 * 
 * /api/v1/catalog/materials/{id}:
 *   put:
 *     summary: Update a material
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Item updated successfully
 *   delete:
 *     summary: Delete a material
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item deleted successfully
 */
router.get("/materials", getAttributeItems("materials"));
router.post("/materials", authenticateJWT, requireAdmin, createAttributeItem("materials"));
router.put("/materials/:id", authenticateJWT, requireAdmin, updateAttributeItem("materials"));
router.delete("/materials/:id", authenticateJWT, requireAdmin, deleteAttributeItem("materials"));

// ====================================================
// ROOMS ENDPOINTS
// ====================================================

/**
 * @swagger
 * /api/v1/catalog/rooms:
 *   get:
 *     summary: Fetch all rooms
 *     tags: [Catalog Attributes]
 *     responses:
 *       200:
 *         description: List retrieved successfully
 *   post:
 *     summary: Create a new room
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Item created successfully
 * 
 * /api/v1/catalog/rooms/{id}:
 *   put:
 *     summary: Update a room
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Item updated successfully
 *   delete:
 *     summary: Delete a room
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item deleted successfully
 */
router.get("/rooms", getAttributeItems("rooms"));
router.post("/rooms", authenticateJWT, requireAdmin, createAttributeItem("rooms"));
router.put("/rooms/:id", authenticateJWT, requireAdmin, updateAttributeItem("rooms"));
router.delete("/rooms/:id", authenticateJWT, requireAdmin, deleteAttributeItem("rooms"));

// ====================================================
// STYLES ENDPOINTS
// ====================================================

/**
 * @swagger
 * /api/v1/catalog/styles:
 *   get:
 *     summary: Fetch all styles
 *     tags: [Catalog Attributes]
 *     responses:
 *       200:
 *         description: List retrieved successfully
 *   post:
 *     summary: Create a new style
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Item created successfully
 * 
 * /api/v1/catalog/styles/{id}:
 *   put:
 *     summary: Update a style
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Item updated successfully
 *   delete:
 *     summary: Delete a style
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item deleted successfully
 */
router.get("/styles", getAttributeItems("styles"));
router.post("/styles", authenticateJWT, requireAdmin, createAttributeItem("styles"));
router.put("/styles/:id", authenticateJWT, requireAdmin, updateAttributeItem("styles"));
router.delete("/styles/:id", authenticateJWT, requireAdmin, deleteAttributeItem("styles"));

// ====================================================
// FORMS ENDPOINTS
// ====================================================

/**
 * @swagger
 * /api/v1/catalog/forms:
 *   get:
 *     summary: Fetch all forms
 *     tags: [Catalog Attributes]
 *     responses:
 *       200:
 *         description: List retrieved successfully
 *   post:
 *     summary: Create a new form
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Item created successfully
 * 
 * /api/v1/catalog/forms/{id}:
 *   put:
 *     summary: Update a form
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Item updated successfully
 *   delete:
 *     summary: Delete a form
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item deleted successfully
 */
router.get("/forms", getAttributeItems("forms"));
router.post("/forms", authenticateJWT, requireAdmin, createAttributeItem("forms"));
router.put("/forms/:id", authenticateJWT, requireAdmin, updateAttributeItem("forms"));
router.delete("/forms/:id", authenticateJWT, requireAdmin, deleteAttributeItem("forms"));

// ====================================================
// FITTINGS ENDPOINTS
// ====================================================

/**
 * @swagger
 * /api/v1/catalog/fittings:
 *   get:
 *     summary: Fetch all fittings
 *     tags: [Catalog Attributes]
 *     responses:
 *       200:
 *         description: List retrieved successfully
 *   post:
 *     summary: Create a new fitting
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Item created successfully
 * 
 * /api/v1/catalog/fittings/{id}:
 *   put:
 *     summary: Update a fitting
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Item updated successfully
 *   delete:
 *     summary: Delete a fitting
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item deleted successfully
 */
router.get("/fittings", getAttributeItems("fittings"));
router.post("/fittings", authenticateJWT, requireAdmin, createAttributeItem("fittings"));
router.put("/fittings/:id", authenticateJWT, requireAdmin, updateAttributeItem("fittings"));
router.delete("/fittings/:id", authenticateJWT, requireAdmin, deleteAttributeItem("fittings"));

// ====================================================
// LAMP TYPES ENDPOINTS
// ====================================================

/**
 * @swagger
 * /api/v1/catalog/lamp-types:
 *   get:
 *     summary: Fetch all lamp types
 *     tags: [Catalog Attributes]
 *     responses:
 *       200:
 *         description: List retrieved successfully
 *   post:
 *     summary: Create a new lamp type
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Item created successfully
 * 
 * /api/v1/catalog/lamp-types/{id}:
 *   put:
 *     summary: Update a lamp type
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Item updated successfully
 *   delete:
 *     summary: Delete a lamp type
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item deleted successfully
 */
router.get("/lamp-types", getAttributeItems("lamp-types"));
router.post("/lamp-types", authenticateJWT, requireAdmin, createAttributeItem("lamp-types"));
router.put("/lamp-types/:id", authenticateJWT, requireAdmin, updateAttributeItem("lamp-types"));
router.delete("/lamp-types/:id", authenticateJWT, requireAdmin, deleteAttributeItem("lamp-types"));

// ====================================================
// IP RATINGS ENDPOINTS
// ====================================================

/**
 * @swagger
 * /api/v1/catalog/ip-ratings:
 *   get:
 *     summary: Fetch all ip ratings
 *     tags: [Catalog Attributes]
 *     responses:
 *       200:
 *         description: List retrieved successfully
 *   post:
 *     summary: Create a new ip rating
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Item created successfully
 * 
 * /api/v1/catalog/ip-ratings/{id}:
 *   put:
 *     summary: Update an ip rating
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Item updated successfully
 *   delete:
 *     summary: Delete an ip rating
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item deleted successfully
 */
router.get("/ip-ratings", getAttributeItems("ip-ratings"));
router.post("/ip-ratings", authenticateJWT, requireAdmin, createAttributeItem("ip-ratings"));
router.put("/ip-ratings/:id", authenticateJWT, requireAdmin, updateAttributeItem("ip-ratings"));
router.delete("/ip-ratings/:id", authenticateJWT, requireAdmin, deleteAttributeItem("ip-ratings"));

// ====================================================
// DIMMERS ENDPOINTS
// ====================================================

/**
 * @swagger
 * /api/v1/catalog/dimmers:
 *   get:
 *     summary: Fetch all dimmers
 *     tags: [Catalog Attributes]
 *     responses:
 *       200:
 *         description: List retrieved successfully
 *   post:
 *     summary: Create a new dimmer
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Item created successfully
 * 
 * /api/v1/catalog/dimmers/{id}:
 *   put:
 *     summary: Update a dimmer
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Item updated successfully
 *   delete:
 *     summary: Delete a dimmer
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item deleted successfully
 */
router.get("/dimmers", getAttributeItems("dimmers"));
router.post("/dimmers", authenticateJWT, requireAdmin, createAttributeItem("dimmers"));
router.put("/dimmers/:id", authenticateJWT, requireAdmin, updateAttributeItem("dimmers"));
router.delete("/dimmers/:id", authenticateJWT, requireAdmin, deleteAttributeItem("dimmers"));

// ====================================================
// SWITCHES ENDPOINTS
// ====================================================

/**
 * @swagger
 * /api/v1/catalog/switches:
 *   get:
 *     summary: Fetch all switches
 *     tags: [Catalog Attributes]
 *     responses:
 *       200:
 *         description: List retrieved successfully
 *   post:
 *     summary: Create a new switch
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Item created successfully
 * 
 * /api/v1/catalog/switches/{id}:
 *   put:
 *     summary: Update a switch
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Item updated successfully
 *   delete:
 *     summary: Delete a switch
 *     tags: [Catalog Attributes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item deleted successfully
 */
router.get("/switches", getAttributeItems("switches"));
router.post("/switches", authenticateJWT, requireAdmin, createAttributeItem("switches"));
router.put("/switches/:id", authenticateJWT, requireAdmin, updateAttributeItem("switches"));
router.delete("/switches/:id", authenticateJWT, requireAdmin, deleteAttributeItem("switches"));

export default router;
