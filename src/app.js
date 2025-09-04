import express from "express"
import cookieParser from "cookie-parser"
import cors from "cors"
import helmet from "helmet"
import morgan from "morgan"
import { ENV } from "./config/env.js"
import apiRoutes from "./routes/index.js"
import { errorHandler, notFound } from "./middlewares/error.js"

const app = express()
app.use(helmet())
app.use(morgan("dev"))
app.use(express.json({ limit: "1mb" }))
app.use(cookieParser())
app.use(
  cors({
    origin: ENV.CORS_ORIGIN,
    credentials: true,
  }),
)

app.get("/api/health", (req, res) => res.json({ ok: true }))
app.use("/api", apiRoutes)
app.use(notFound)
app.use(errorHandler)

export default app
