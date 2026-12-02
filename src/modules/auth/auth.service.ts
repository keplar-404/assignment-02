import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool } from "../../config/db";
import { env } from "../../config/env";
import { AppError } from "../../utils/AppError";
import { User } from "./auth.interface";
import { LoginInput, SignupInput } from "./auth.validation";

const signup = async (data: SignupInput) => {
  const existing = await pool.query<User>("SELECT id FROM users WHERE email = $1", [data.email]);
  if (existing.rows.length > 0) {
    throw new AppError(409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);

  const result = await pool.query<User>(
    `INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [data.name, data.email, hashedPassword, data.role],
  );
  return result.rows[0];
};

const login = async (data: LoginInput) => {
  const result = await pool.query<User>("SELECT * FROM users WHERE email = $1", [data.email]);
  const user = result.rows[0];

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isMatch = await bcrypt.compare(data.password, user.password);
  if (!isMatch) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = jwt.sign({ id: user.id, role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });

  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
};

export const authService = { signup, login };
