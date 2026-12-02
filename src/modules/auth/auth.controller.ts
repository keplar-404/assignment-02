import { Request, Response } from "express";
import { sendResponse } from "../../utils/http";
import { authService } from "./auth.service";
import { validateLogin, validateSignup } from "./auth.validation";


const signup = async (req: Request, res: Response) => {
  const data = validateSignup(req.body || {});
  const user = await authService.signup(data);
  sendResponse(res, 201, "User registered successfully", user);
};


const login = async (req: Request, res: Response) => {
  const data = validateLogin(req.body || {});
  const result = await authService.login(data);
  sendResponse(res, 200, "Login successful", result);
};


export const authController = { signup, login };
