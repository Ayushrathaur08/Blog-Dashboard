import { Activity } from "../models/Activity.js"

export const listActivity = async (req, res, next) => {
  try {
    const items = await Activity.find({ user: req.user.sub }).sort({ createdAt: -1 }).limit(100)
    res.json(items)
  } catch (e) {
    next(e)
  }
}
