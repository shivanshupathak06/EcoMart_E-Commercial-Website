
import dotenv from "dotenv";
import pkg from "pg";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const { Client } = pkg;

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from config/config.env
dotenv.config({
    path: resolve(__dirname, "..", "config", "config.env")
});

const database = new Client({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT),
});

try {
    await database.connect();
    console.log("Connected to the database successfully");
} catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
}

export default database;
