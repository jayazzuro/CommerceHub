require("dotenv").config();
const connection = require("../config/db");
const axios = require("axios");

exports.getStoreByOwner = async (req, res) => {
  const { owner_id } = req.params;
  try {
    const result = await connection.query(
      `SELECT * FROM stores WHERE owner_id = $1`,
      [owner_id]
    );
    res.status(200).json({
      shops: result.rows,
      shopCount: result.rows.length,
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

exports.lockStoresByOwner = async (req, res) => {
  const { ownerId, isActive } = req.body;
  console.log("Nhận request:", req.body);

  if (ownerId === undefined || isActive === undefined) {
    return res
      .status(400)
      .json({ message: "Thiếu ownerId hoặc isActive trong request body" });
  }

  try {
    const result = await connection.query(
      "UPDATE stores SET is_active = $1 WHERE owner_id = $2",
      [isActive, ownerId]
    );

    console.log(
      `Đã cập nhật ${result.rowCount} cửa hàng của ownerId=${ownerId}`
    );

    res.status(200).json({
      message: `Đã cập nhật ${result.rowCount} store của owner ${ownerId} thành ${isActive}`,
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server khi cập nhật store" });
  }
};

exports.getStoreStatusById = async (req, res) => {
  const { id_store } = req.params;
  try {
    const { rows } = await connection.query(
      "SELECT is_active FROM stores WHERE id_store = $1",
      [id_store]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: "Store không tồn tại" });
    }
    res.status(200).json({ is_active: rows[0].is_active });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Lỗi server khi kiểm tra trạng thái store" });
  }
};

exports.createStore = async (req, res) => {
  const { name, owner } = req.body;
  const token = req.headers.authorization;

  if (!name || !owner?.name || !owner?.email) {
    return res.status(400).json({
      message: "Thiếu thông tin store hoặc owner",
    });
  }

  try {
    const ownerRes = await axios.post(process.env.AUTH_OWNER, owner, {
      headers: {
        Authorization: token,
      },
    });

    const ownerId = ownerRes.data.id_own;

    const result = await connection.query(
      `INSERT INTO stores (name, address, owner_id)
       VALUES ($1,$2,$3)
       RETURNING *`,
      [name, req.body.address || null, ownerId]
    );

    const store = result.rows[0];

    await axios.put(
      process.env.AUTH_SERVICE_UPDATE,
      {
        store_id: store.id_store,
      },
      {
        headers: {
          Authorization: token,
        },
      }
    );

    res.status(201).json({
      message: "Store & owner created",
      store,
    });
  } catch (error) {
    res.status(500).json({
      detail: error.message,
    });
  }
};
