import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

// load env
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "..", ".env") });

import { Activity } from "../src/models/Activity.js";
import { Post } from "../src/models/Post.js";
import { User } from "../src/models/User.js";

async function main() {
  const mongo =
    process.env.MONGO_URI ||
    process.env.DATABASE_URL ||
    "mongodb://localhost:27017/flo";
  console.log("Connecting to", mongo);
  await mongoose.connect(mongo, { autoIndex: false });

  try {
    let updated = 0;
    // Backfill post meta
    const postActivities = await Activity.find({
      entity: "post",
      $or: [{ "meta.title": { $exists: false } }, { meta: { $exists: false } }],
    }).limit(1000);
    for (const act of postActivities) {
      const post = await Post.findById(act.entityId).select("title");
      if (post) {
        act.meta = act.meta || {};
        act.meta.title = post.title;
        await act.save();
        updated++;
      }
    }

    // Backfill user meta
    const userActivities = await Activity.find({
      entity: "user",
      $or: [{ "meta.name": { $exists: false } }, { meta: { $exists: false } }],
    }).limit(1000);
    for (const act of userActivities) {
      const user = await User.findById(act.entityId).select("name email");
      if (user) {
        act.meta = act.meta || {};
        act.meta.name = user.name;
        act.meta.email = user.email;
        await act.save();
        updated++;
      }
    }

    console.log("Backfill complete, updated", updated);
  } catch (e) {
    console.error(e);
  } finally {
    mongoose.disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
