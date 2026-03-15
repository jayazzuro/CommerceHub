require("dotenv").config();
const connection = require("../config/db");
const axios = require("axios");

exports.getAllOwner = async (req, res) => {
  try {
    const result = await connection.query(`
      SELECT id_own, name, email, phone, created_at, is_active
      FROM store_owners
      ORDER BY id_own ASC
    `);

    res.status(200).json({
      owner: result.rows,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.createOwner = async (req, res) => {
  const { name, email, phone } = req.body;

  if (!name || !email) {
    return res.status(400).json({
      message: "Name và email là bắt buộc",
    });
  }

  const emailRegex = /\S+@\S+\.\S+/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      message: "Email không hợp lệ",
    });
  }

  try {
    const result = await connection.query(
      `
      INSERT INTO store_owners (name, email, phone)
      VALUES ($1,$2,$3)
      ON CONFLICT (email)
      DO UPDATE SET
        name = EXCLUDED.name,
        phone = EXCLUDED.phone
      RETURNING *;
      `,
      [name.trim(), email.toLowerCase(), phone || null]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({
      message: "Không thể tạo owner",
    });
  }
};
exports.getOwnDetail = async (req, res) => {
  const { owner_id } = req.params;
  try {
    const result = await connection.query(
      `SELECT * FROM store_owners WHERE id_own = $1`,
      [owner_id]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ message: "Chủ cửa hàng chưa tồn tại" });

    const storeOwner = await axios.get(
      process.env.AUTH_STORE.replace(":owner_id", owner_id),
      { headers: { Authorization: req.headers.authorization } }
    );

    const shops = storeOwner.data.shops || [];

    const isValid = shops.every((shop) => shop.owner_id === parseInt(owner_id));

    res.status(200).json({
      owner: result.rows[0],
      shops,
      shopCount: shops.length,
      isValidOwnerId: isValid,
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi lấy chi tiết chủ cửa hàng" });
  }
};

exports.capNhatTrangThaiOwner = async (req, res) => {
  const { id_own } = req.params;
  try {
    // Lấy trạng thái hiện tại của owner
    const { rows } = await connection.query(
      "SELECT is_active FROM store_owners WHERE id_own = $1",
      [id_own]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Owner not found" });
    }

    const newStatus = !rows[0].is_active;

    await connection.query(
      "UPDATE store_owners SET is_active = $1 WHERE id_own = $2",
      [newStatus, id_own]
    );

    try {
      await axios.put(
        `${process.env.STORE_SERVICE_URL}`,
        { ownerId: id_own, isActive: newStatus },
        { headers: { Authorization: req.headers.authorization } }
      );
    } catch (err) {
      console.error("Lỗi khi gọi Store Service:", err.message);
    }
    res.status(200).json({
      id_own,
      is_active: newStatus,
      message: `Owner đã được ${
        newStatus ? "kích hoạt" : "khóa"
      } và stores đã đồng bộ`,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};
