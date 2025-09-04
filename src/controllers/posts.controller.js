import { Post } from "../models/Post.js";
import { Activity } from "../models/Activity.js";

export const listPosts = async (req, res, next) => {
  try {
    const { q = "", page = 1, limit = 10 } = req.query;
    const filter = q
      ? {
          $or: [
            { title: { $regex: q, $options: "i" } },
            { content: { $regex: q, $options: "i" } },
          ],
        }
      : {};
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Post.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .populate("author", "name email"),
      Post.countDocuments(filter),
    ]);
    res.json({
      items,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (e) {
    next(e);
  }
};

export const createPost = async (req, res, next) => {
  try {
    const { title, content, tags = [] } = req.body;
    const post = await Post.create({
      title,
      content,
      tags,
      author: req.user.sub,
    });
    await Activity.create({
      user: req.user.sub,
      action: "create_post",
      entity: "post",
      entityId: String(post._id),
      meta: { title: post.title },
    });
    res.status(201).json(post);
  } catch (e) {
    next(e);
  }
};

export const updatePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, content, tags } = req.body;
    const post = await Post.findOneAndUpdate(
      { _id: id, author: req.user.sub },
      { $set: { title, content, tags } },
      { new: true }
    );
    if (!post) return res.status(404).json({ message: "Post not found" });
    await Activity.create({
      user: req.user.sub,
      action: "update_post",
      entity: "post",
      entityId: String(id),
      meta: { title: post.title },
    });
    res.json(post);
  } catch (e) {
    next(e);
  }
};

export const deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const post = await Post.findOneAndDelete({ _id: id, author: req.user.sub });
    if (!post) return res.status(404).json({ message: "Post not found" });
    await Activity.create({
      user: req.user.sub,
      action: "delete_post",
      entity: "post",
      entityId: String(id),
      meta: { title: post.title },
    });
    res.json({ message: "Deleted" });
  } catch (e) {
    next(e);
  }
};
