import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { Activity } from "../models/Activity.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.js";

function setRefreshCookie(res, token) {
  const isProd = process.env.NODE_ENV === "production";
  res.cookie("jid", token, {
    httpOnly: true,
    secure: isProd, // true only on HTTPS
    sameSite: isProd ? "none" : "lax",
    path: "/api/auth/refresh", // cookie only sent here
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
}

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists)
      return res.status(400).json({ message: "Email already registered" });

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hash });
    await Activity.create({
      user: user._id,
      action: "register",
      entity: "user",
      entityId: String(user._id),
      meta: { name: user.name, email: user.email },
    });

    res.status(201).json({ message: "Registered successfully" });
  } catch (e) {
    next(e);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    console.log("API_URL from env:", process.env.NEXT_PUBLIC_API_URL);
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ message: "Invalid credentials" });

    const accessToken = signAccessToken({
      sub: user._id,
      email: user.email,
      role: user.role,
    });
    const refreshToken = signRefreshToken({
      sub: user._id,
      email: user.email,
      role: user.role,
    });

    setRefreshCookie(res, refreshToken);
    await Activity.create({
      user: user._id,
      action: "login",
      entity: "user",
      entityId: String(user._id),
      meta: { name: user.name, email: user.email },
    });

    res.json({
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        settings: user.settings,
      },
    });
  } catch (e) {
    next(e);
  }
};

export const refresh = async (req, res, next) => {
  try {
    const token = req.cookies.jid;
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    const payload = verifyRefreshToken(token);
    const accessToken = signAccessToken({
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
    });

    // Also return user details so clients can repopulate session state
    const user = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    res.json({
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        settings: user.settings,
      },
    });
  } catch (e) {
    res.status(401).json({ message: "Invalid refresh token" });
  }
};

export const logout = async (req, res, next) => {
  try {
    res.clearCookie("jid", { path: "/api/auth/refresh" });
    if (req.user?.sub) {
      // include user meta for logout activity
      const u = await User.findById(req.user.sub);
      await Activity.create({
        user: req.user.sub,
        action: "logout",
        entity: "user",
        entityId: String(req.user.sub),
        meta: { name: u?.name, email: u?.email },
      });
    }
    res.json({ message: "Logged out" });
  } catch (e) {
    next(e);
  }
};
