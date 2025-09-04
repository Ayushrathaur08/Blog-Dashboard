import { User } from "../models/User.js";
import bcrypt from "bcryptjs";
import { Activity } from "../models/Activity.js";

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.sub).select("-password");
    res.json(user);
  } catch (e) {
    next(e);
  }
};

export const updateMe = async (req, res, next) => {
  try {
    const { name, settings } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.user.sub,
      { $set: { name, settings } },
      { new: true }
    ).select("-password");
    res.json(updated);
  } catch (e) {
    next(e);
  }
};

export const updateMyPassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword)
      return res.status(400).json({ message: "Missing fields" });
    const user = await User.findById(req.user.sub);
    if (!user) return res.status(404).json({ message: "User not found" });
    const ok = await bcrypt.compare(currentPassword, user.password);
    if (!ok)
      return res.status(400).json({ message: "Current password is incorrect" });
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    await Activity.create({
      user: user._id,
      action: "change_password",
      entity: "user",
      entityId: String(user._id),
      meta: { name: user.name, email: user.email },
    });
    res.json({ message: "Password updated" });
  } catch (e) {
    next(e);
  }
};
