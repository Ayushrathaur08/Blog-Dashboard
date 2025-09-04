import jwt from "jsonwebtoken"
import { ENV } from "../config/env.js"

export function requireAuth(req, res, next) {
  const auth = req.headers.authorization || ""
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : null
  if (!token) return res.status(401).json({ message: "Unauthorized" })
  try {
    const payload = jwt.verify(token, ENV.JWT_ACCESS_SECRET)
    req.user = payload
    next()
  } catch (e) {
    return res.status(401).json({ message: "Unauthorized" })
  }
}
