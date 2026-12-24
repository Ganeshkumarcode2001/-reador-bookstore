
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import connectMongoDB from "../config/mongodb.js";
import Admin from "../models/Admin.js";

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

dotenv.config({
  path: path.resolve(currentDirectory, "../.env"),
});

async function createSuperAdmin() {
  try {
    const { ADMIN_SETUP_NAME, ADMIN_SETUP_EMAIL, ADMIN_SETUP_PASSWORD } =
      process.env;

    if (!ADMIN_SETUP_NAME || !ADMIN_SETUP_EMAIL || !ADMIN_SETUP_PASSWORD) {
      throw new Error(
        "Please configure ADMIN_SETUP_NAME, ADMIN_SETUP_EMAIL and ADMIN_SETUP_PASSWORD in server/.env"
      );
    }

    if (ADMIN_SETUP_PASSWORD.length < 12) {
      throw new Error("Admin password must contain at least 12 characters.");
    }

    await connectMongoDB();

    const email = ADMIN_SETUP_EMAIL.trim().toLowerCase();

    const existingAdmin = await Admin.findOne({ email });

    if (existingAdmin) {
      console.log("An admin account with this email already exists.");
      return;
    }

    const hashedPassword = await bcrypt.hash(
      ADMIN_SETUP_PASSWORD,
      12
    );

    await Admin.create({
      name: ADMIN_SETUP_NAME.trim(),
      email,
      password: hashedPassword,
      role: "superadmin",
      isActive: true,
    });

    console.log("Super Admin created successfully!");
    console.log("Admin email:", email);
    console.log("Role: superadmin");
  } catch (error) {
    console.error("Super Admin setup failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

createSuperAdmin();
