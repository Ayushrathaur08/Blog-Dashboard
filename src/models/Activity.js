import mongoose from "mongoose"

const activitySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    action: { type: String, required: true }, // 'login', 'create_post', 'update_post' etc.
    entity: { type: String }, // 'post', 'user'
    entityId: { type: String },
    meta: { type: Object },
  },
  { timestamps: true },
)

export const Activity = mongoose.model("Activity", activitySchema)
