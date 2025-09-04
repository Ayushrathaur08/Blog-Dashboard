import { Router } from "express"
import { requireAuth } from "../middlewares/auth.js"
import { listPosts, createPost, updatePost, deletePost } from "../controllers/posts.controller.js"

const router = Router()
router.get("/", requireAuth, listPosts)
router.post("/", requireAuth, createPost)
router.put("/:id", requireAuth, updatePost)
router.delete("/:id", requireAuth, deletePost)
export default router
