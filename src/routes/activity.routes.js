import { Router } from "express"
import { requireAuth } from "../middlewares/auth.js"
import { listActivity } from "../controllers/activity.controller.js"

const router = Router()
router.get("/", requireAuth, listActivity)
export default router
