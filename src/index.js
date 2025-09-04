import { ENV } from "./config/env.js"
import app from "./app.js"
import { connectDB } from "./config/db.js"

connectDB().then(() => {
  app.listen(ENV.PORT, () => console.log(`[server] listening on ${ENV.PORT}`))
})
