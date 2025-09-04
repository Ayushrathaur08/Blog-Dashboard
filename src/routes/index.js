import { Router } from "express";
import auth from "./auth.routes.js";
import users from "./users.routes.js";
import posts from "./posts.routes.js";
import activity from "./activity.routes.js";
import analytics from "./analytics.routes.js";

const router = Router();
router.use("/auth", auth);
router.use("/users", users);
router.use("/posts", posts);
router.use("/activity", activity);
router.use("/analytics", analytics);
export default router;
