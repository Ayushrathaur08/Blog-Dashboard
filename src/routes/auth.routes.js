import { Router } from "express"
import { authLimiter } from "../middlewares/rateLimit.js"
import { login, register, refresh, logout } from "../controllers/auth.controller.js"
import { requireAuth } from "../middlewares/auth.js"

const router = Router()
router.post("/register", authLimiter, register)
router.post("/login", authLimiter, login)
router.post("/refresh", refresh)
router.post("/logout", requireAuth, logout)

export default router
