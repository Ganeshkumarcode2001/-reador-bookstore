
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

async function resetAdminPassword() {
  try {
    const email = process.env.ADMIN_RESET_EMAIL;
    const newPassword = process.env.ADMIN_RESET_PASSWORD;

    if (!email || !newPassword || newPassword.length < 12) {
      throw new Error("Check reset email and password in .env. Password must be at least 12 characters.");
    }

    await connectMongoDB();

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!admin) {
      throw new Error("Admin account not found. Check the email.");
    }

    admin.password = await bcrypt.hash(newPassword, 12);
    await admin.save();

    console.log("Admin password reset successfully!");
    console.log("Admin email:", admin.email);
    console.log("Admin role:", admin.role);
  } catch (error) {
    console.error("Password reset failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

resetAdminPassword();
