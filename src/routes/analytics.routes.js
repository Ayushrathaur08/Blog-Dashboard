import { Router } from "express"
import { requireAuth } from "../middlewares/auth.js"
import { getAnalytics } from "../controllers/analytics.controller.js"

const router = Router()
router.get("/", requireAuth, getAnalytics)
export default router
