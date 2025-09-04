import { Post } from "../models/Post.js"
import { Activity } from "../models/Activity.js"

export const getAnalytics = async (req, res, next) => {
  try {
    const now = new Date()
    const last30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    const [postsCount, recentPosts, activities] = await Promise.all([
      Post.countDocuments({ author: req.user.sub }),
      Post.find({ author: req.user.sub, createdAt: { $gte: last30 } }),
      Activity.find({ user: req.user.sub, createdAt: { $gte: last30 } }),
    ])

    // Example simple aggregates for charts
    const dailyActivity = {}
    activities.forEach((a) => {
      const d = a.createdAt.toISOString().slice(0, 10)
      dailyActivity[d] = (dailyActivity[d] || 0) + 1
    })
    const activitySeries = Object.entries(dailyActivity)
      .sort()
      .map(([date, count]) => ({ date, count }))

    const tagCounts = {}
    recentPosts.forEach((p) =>
      (p.tags || []).forEach((t) => {
        tagCounts[t] = (tagCounts[t] || 0) + 1
      }),
    )
    const tagsSeries = Object.entries(tagCounts).map(([name, value]) => ({ name, value }))

    res.json({
      totals: { postsCount, activities: activities.length },
      activitySeries,
      tagsSeries,
    })
  } catch (e) {
    next(e)
  }
}
