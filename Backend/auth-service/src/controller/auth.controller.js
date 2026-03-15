const connection = require("../config/db");
const { CraterToken } = require("../utils/jwt");
const bcrypt = require("bcrypt");
const axios = require("axios");
const jwt = require("jsonwebtoken");

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await connection.query(
      `SELECT * FROM super_admins WHERE email = $1 LIMIT 1`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ message: "Tài Khoản Không Tồn Tại" });
    }

    const superAdmin = result.rows[0];

    const match = await bcrypt.compare(password, superAdmin.password);
    if (!match) {
      return res.status(400).json({ message: "Mật Khẩu Không Đúng" });
    }

    if (superAdmin.role === "admin") {
      try {
        const ownerRes = await axios.get(
          process.env.STORE_SERVICE_URL.replace(
            ":id_store",
            superAdmin.store_id
          )
        );

        if (!ownerRes.data.is_active) {
          return res.status(403).json({
            message:
              "Tài khoản đã bị tạm khóa, vui lòng liên hệ cho quản trị viên",
          });
        }
      } catch (err) {
        return res.status(503).json({
          message: "Không thể kiểm tra trạng thái tài khoản cửa hàng",
        });
      }
    }

    const payload = {
      id: superAdmin.id_SuperAdmin,
      email: superAdmin.email,
      role: superAdmin.role,
      store_id: superAdmin.store_id,
    };

    const token = CraterToken(payload);

    return res.status(200).json({
      message: "Login success",
      token,
      user: payload,
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error" });
  }
};

exports.createUser = async (req, res) => {
  const { name, email, password, role, store_id } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await connection.query(
      `INSERT INTO super_admins (name, email, password, role ,store_id)
        VALUES ($1, $2, $3, $4 ,$5)
        RETURNING *`,
      [name, email, hashedPassword, role, store_id]
    );

    res.status(201).json({
      message: "User created successfully",
      user: result.rows[0],
    });
  } catch (err) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

exports.updateStoreForAdmin = async (req, res) => {
  try {
    const adminId = req.user.id;
    const { store_id } = req.body;

    await connection.query(
      `UPDATE super_admins
       SET store_id = $1
       WHERE "id_SuperAdmin" = $2`,
      [store_id, adminId]
    );

    res.json({ message: "Store assigned to admin" });
  } catch (err) {
    res.status(500).json({ message: "Cannot update store" });
  }
};
