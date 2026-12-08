
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// ========================================
// LOAD ENVIRONMENT VARIABLES
// ========================================

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

dotenv.config({
  path: path.resolve(currentDirectory, "../.env"),
});

// ========================================
// MYSQL DATABASE CONFIGURATION
// ========================================

// Supports MYSQL_URL or individual DB variables
const databaseUrl = process.env.MYSQL_URL;

let databaseConfig;

if (databaseUrl) {
  databaseConfig = {
    uri: databaseUrl,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
    ssl:
      process.env.DB_SSL === "true"
        ? { rejectUnauthorized: true }
        : undefined,
  };
} else {
  databaseConfig = {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "reador_db",

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,

    enableKeepAlive: true,
    keepAliveInitialDelay: 0,

    ssl:
      process.env.DB_SSL === "true"
        ? { rejectUnauthorized: true }
        : undefined,
  };
}

// ========================================
// CREATE MYSQL CONNECTION POOL
// ========================================

export const pool = mysql.createPool(databaseConfig);

// ========================================
// TEST DATABASE CONNECTION
// ========================================

export async function testDatabaseConnection() {
  let connection;

  try {
    connection = await pool.getConnection();

    const [rows] = await connection.query(
      "SELECT DATABASE() AS database_name"
    );

    console.log(
      "Reador MySQL connected successfully:",
      rows[0].database_name
    );

    return true;
  } catch (error) {
    console.error(
      "Reador MySQL connection failed:",
      error.message
    );

    return false;
  } finally {
    if (connection) {
      connection.release();
    }
  }
}
