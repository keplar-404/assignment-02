import { SignOptions } from "jsonwebtoken";

try {
  process.loadEnvFile();
} catch {
  console.log("No .env file found.");
}

if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
  throw new Error("DATABASE_URL and JWT_SECRET is not found.");
}

export const env = {
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: (process.env.JWT_EXPIRES_IN || "7d") as SignOptions["expiresIn"],
  PORT: Number(process.env.PORT) || 5000,
};
