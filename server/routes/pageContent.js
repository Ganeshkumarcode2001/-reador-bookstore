
import express from "express";

import {
  getAdminPages,
  getAdminPageBySlug,
  savePageContent,
  publishPage,
  unpublishPage,
  deletePageContent,
  getPublishedPage,
} from "../controllers/pageContentController.js";

import {
  protectAdmin,
  requireAdminRole,
} from "../middleware/adminAuthMiddleware.js";

const router = express.Router();


// ==========================================
// PUBLIC WEBSITE ROUTE
// Visitors can only view published pages
// ==========================================

router.get(
  "/public/:slug",
  getPublishedPage
);


// ==========================================
// ADMIN ROUTES
// All routes below require authentication
// ==========================================

router.use(protectAdmin);


// Only authorised admin roles can edit content
router.use(
  requireAdminRole("superadmin", "admin", "editor")
);


// GET ALL WEBSITE PAGES

router.get(
  "/",
  getAdminPages
);


// GET ONE WEBSITE PAGE

router.get(
  "/:slug",
  getAdminPageBySlug
);


// CREATE OR UPDATE PAGE

router.put(
  "/:slug",
  (req, res, next) => {
    // Ensure the URL slug and body slug match
    req.body.slug = req.params.slug;
    next();
  },
  savePageContent
);


// PUBLISH PAGE

router.patch(
  "/:slug/publish",
  publishPage
);


// UNPUBLISH PAGE

router.patch(
  "/:slug/unpublish",
  unpublishPage
);


// DELETE PAGE

router.delete(
  "/:slug",
  deletePageContent
);


export default router;
