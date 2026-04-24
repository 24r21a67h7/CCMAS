import { Router, type IRouter } from "express";
import healthRouter from "./health";
import missingChildrenRouter from "./missing-children";
import subscribersRouter from "./subscribers";

const router: IRouter = Router();

router.use(healthRouter);
router.use(missingChildrenRouter);
router.use(subscribersRouter);

export default router;
