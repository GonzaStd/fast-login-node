import { Router } from "express";
import { authRouter } from "./authRoutes";

export const rootRouter = Router();

rootRouter.use("/auth", authRouter);
