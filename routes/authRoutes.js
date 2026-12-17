const express = require("express");
const User = require("../models/User");
const {
  signToken,
  setAuthCookie,
  clearAuthCookie,
  optionalAuth,
} = require("../middleware/auth");

const router = express.Router();

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body || {};

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "กรุณากรอกชื่อ อีเมล และรหัสผ่านให้ครบถ้วน" });
    }

    if (String(password).length < 6) {
      return res
        .status(400)
        .json({ message: "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: "อีเมลนี้ถูกใช้งานแล้ว" });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: String(password),
      phone: phone ? String(phone).trim() : "",
      role: "customer",
    });

    const token = signToken(user);
    setAuthCookie(res, token);

    return res.status(201).json({
      message: "สมัครสมาชิกสำเร็จ",
      user: user.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "กรุณากรอกอีเมลและรหัสผ่าน" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select(
      "+password"
    );

    if (!user) {
      return res
        .status(401)
        .json({ message: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" });
    }

    const isMatch = await user.comparePassword(String(password));
    if (!isMatch) {
      return res
        .status(401)
        .json({ message: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" });
    }

    const token = signToken(user);
    setAuthCookie(res, token);

    return res.json({
      message: "เข้าสู่ระบบสำเร็จ",
      user: user.toJSON(),
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/auth/logout
router.post("/logout", (_req, res) => {
  clearAuthCookie(res);
  return res.json({ message: "ออกจากระบบสำเร็จ" });
});

// GET /api/auth/me
router.get("/me", optionalAuth, (req, res) => {
  return res.json({ user: req.user ? req.user.toJSON() : null });
});

module.exports = router;
