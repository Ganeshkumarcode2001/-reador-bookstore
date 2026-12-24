
import express from "express";

import { adminLogin } from "../controllers/adminController.js";

import {
  protectAdmin,
} from "../middleware/adminAuthMiddleware.js";

const router = express.Router();

// ADMIN LOGIN
router.post("/login", adminLogin);

// GET LOGGED-IN ADMIN DETAILS
router.get("/me", protectAdmin, (req, res) => {
  res.status(200).json({
    success: true,
    admin: req.admin,
  });
});

export default router;
