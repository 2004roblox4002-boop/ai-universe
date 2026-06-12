import { Router, type IRouter } from "express";
import healthRouter from "./health";
import aiModelsRouter from "./ai-models";
import openaiRouter from "./openai";

const router: IRouter = Router();

router.use(healthRouter);
router.use(aiModelsRouter);
router.use(openaiRouter);

export default router;
