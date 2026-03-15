const connection = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.registerUser = async (req, res) => {
  try {
    const { full_name, phone, email, password, confirm_password } = req.body;

    if (!full_name || !email || !password || !confirm_password) {
      return res.status(400).json({
        message: "Vui lòng nhập đầy đủ thông tin",
      });
    }

    if (password !== confirm_password) {
      return res.status(400).json({
        message: "Mật khẩu nhập lại không khớp",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Mật khẩu tối thiểu 6 ký tự",
      });
    }

    const emailLower = email.toLowerCase();
    const userExist = await connection.query(
      "SELECT id FROM users WHERE email = $1",
      [emailLower]
    );

    if (userExist.rows.length > 0) {
      return res.status(409).json({
        message: "Email đã được đăng ký",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await connection.query(
      `INSERT INTO users (full_name, phone, email, password_hash)
         VALUES ($1, $2, $3, $4)
         RETURNING id, email, created_at`,
      [full_name, phone, emailLower, passwordHash]
    );

    res.status(201).json({
      message: "Đăng ký thành công",
      user: newUser.rows[0],
    });
  } catch (error) {
    res.status(500).json({
      message: "Lỗi server",
    });
  }
};

exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Vui lòng nhập email và mật khẩu",
      });
    }

    const emailLower = email.toLowerCase();

    const result = await connection.query(
      "SELECT id, full_name, email, password_hash, is_active FROM users WHERE email = $1",
      [emailLower]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        message: "Email hoặc mật khẩu không đúng",
      });
    }

    const user = result.rows[0];

    if (!user.is_active) {
      return res.status(403).json({
        message: "Tài khoản đã bị khóa",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        message: "Email hoặc mật khẩu không đúng",
      });
    }

    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
      },
      process.env.JWT_SECRET || "secret_key",
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Đăng nhập thành công",
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      detail: error.message,
    });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await connection.query(
      `SELECT id, email, full_name 
         FROM users 
         WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({
      message: "Server error",
    });
  }
};
