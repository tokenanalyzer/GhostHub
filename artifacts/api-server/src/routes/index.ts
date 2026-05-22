import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import councilRouter from "./council.js";
import patchRouter from "./patch.js";
import diffRouter from "./diff.js";
import releaseRouter from "./release.js";
import settingsRouter from "./settings.js";
import memoryRouter from "./memory.js";
import dashboardRouter from "./dashboard.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(councilRouter);
router.use(patchRouter);
router.use(diffRouter);
router.use(releaseRouter);
router.use(settingsRouter);
router.use(memoryRouter);
router.use(dashboardRouter);

export default router;
