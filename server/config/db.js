
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

// Load .env from the server folder
dotenv.config({
    path: path.resolve(currentDirectory, "../.env")
});



export const pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "reador_db",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});
