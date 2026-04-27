import dotenv from "dotenv";

dotenv.config();

export const config = {
  port: Number(process.env.PORT || 8080),
  mongoUri: process.env.MONGODB_URI || "mongodb://localhost:27017",
  mongoDb: process.env.MONGODB_DB || "ticketing_db",
  jwtSecret: process.env.JWT_SECRET || "super-secret-change-this",
  adminEmail: process.env.ADMIN_EMAIL || "admin@ticketing.local",
  adminPassword: process.env.ADMIN_PASSWORD || "admin123",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000"
};
