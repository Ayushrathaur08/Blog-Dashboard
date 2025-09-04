import mongoose from "mongoose"

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    password: { type: String, required: true, minlength: 8 },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    settings: {
      darkMode: { type: Boolean, default: false },
      toggles: { type: Map, of: Boolean, default: {} },
    },
  },
  { timestamps: true },
)

export const User = mongoose.model("User", userSchema)
