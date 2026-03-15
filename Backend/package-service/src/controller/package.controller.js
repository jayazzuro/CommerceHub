require("dotenv").config();
const connection = require("../config/db");
const axios = require("axios");
const crypto = require("crypto");

function sha256(data) {
  return crypto.createHash("sha256").update(data).digest("hex");
}

exports.getAllPackages = async (req, res) => {
  try {
    const result = await connection.query(`
        SELECT 
          p.id,
          p.name,
          p.price_text,
          p.description,
          p.is_highlight,
          COALESCE(
            json_agg(f.feature_text) FILTER (WHERE f.feature_text IS NOT NULL),
            '[]'
          ) AS features
        FROM packages p
        LEFT JOIN package_features f ON p.id = f.package_id
        WHERE p.is_active = TRUE
        GROUP BY p.id
        ORDER BY p.price ASC NULLS LAST
      `);

    const packages = result.rows.map((pkg) => ({
      id: pkg.id,
      name: pkg.name,
      price: pkg.price_text,
      desc: pkg.description,
      highlight: pkg.is_highlight,
      features: pkg.features,
    }));

    res.status(200).json(packages);
  } catch (error) {
    res.status(500).json({
      message: "Lỗi server",
    });
  }
};

exports.registerPackage = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { packageId } = req.params;

    const existing = await connection.query(
      `SELECT 1 FROM user_packages 
       WHERE user_id=$1 
       AND status IN ('active','pending')`,
      [userId]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({
        message: "Bạn đã có gói đang hoạt động hoặc đang chờ thanh toán",
      });
    }

    // lấy thông tin gói
    const pkg = await connection.query(
      `SELECT name, price_text FROM packages WHERE id=$1`,
      [packageId]
    );

    if (pkg.rows.length === 0) {
      return res.status(404).json({ message: "Gói không tồn tại" });
    }

    // tạo nội dung hợp đồng
    const contractContent = `
HỢP ĐỒNG SỬ DỤNG DỊCH VỤ

Gói: ${pkg.rows[0].name}
Giá: ${pkg.rows[0].price_text}

Bên A: Blockchain Contract System
Bên B: Người dùng hệ thống
Ngày ký: ${new Date().toISOString().split("T")[0]}
`;

    const hash = sha256(contractContent);

    // gọi service blockchain
    let contractRes;
    try {
      contractRes = await axios.post(process.env.CONTRACT_SERVICE_URL, {
        userId,
        content: contractContent,
        hash,
      });
    } catch (err) {
      console.error("Blockchain error:", err.message);
      return res.status(500).json({
        message: "Không thể ký hợp đồng blockchain",
      });
    }

    const { contractId, txHash } = contractRes.data;

    // lưu DB với trạng thái pending
    await connection.query(
      `INSERT INTO user_packages 
       (user_id, package_id, contract_id, blockchain_tx, status)
       VALUES ($1,$2,$3,$4,'pending')`,
      [userId, packageId, contractId, txHash]
    );

    res.json({
      message: "Hợp đồng đã ký. Vui lòng thanh toán để kích hoạt.",
      contractId,
      txHash,
    });
  } catch (error) {
    res.status(500).json({ message: "Lỗi server" });
  }
};

exports.getPackageById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await connection.query(
      `
      SELECT 
        p.id,
        p.name,
        p.price_text,
        p.description,
        p.is_highlight,
        COALESCE(
          json_agg(f.feature_text) FILTER (WHERE f.feature_text IS NOT NULL),
          '[]'
        ) AS features
      FROM packages p
      LEFT JOIN package_features f ON p.id = f.package_id
      WHERE p.id = $1
      GROUP BY p.id
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Package not found" });
    }

    const pkg = result.rows[0];

    res.json({
      id: pkg.id,
      name: pkg.name,
      price: pkg.price_text,
      description: pkg.description,
      highlight: pkg.is_highlight,
      features: pkg.features,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getByContract = async (req, res) => {
  try {
    const { contractId } = req.params;

    const result = await connection.query(
      `
      SELECT p.name, p.price
      FROM user_packages up
      JOIN packages p ON p.id = up.package_id
      WHERE up.contract_id = $1
    `,
      [contractId]
    );

    res.json(result.rows[0] || null);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getUserPackages = async (req, res) => {
  try {
    const userId = req.user.userId;
    const result = await connection.query(
      `
      SELECT 
        up.id,
        up.status,
        up.start_date,
        up.end_date,
        up.blockchain_tx,
        p.name as package_name,
        p.price
      FROM user_packages up
      JOIN packages p ON up.package_id = p.id
      WHERE up.user_id = $1
      ORDER BY up.created_at DESC
      `,
      [userId]
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createPackage = async (req, res) => {
  const client = await connection.connect();

  try {
    const {
      name,
      price_text,
      description,
      is_highlight,
      is_active,
      features = [],
    } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Tên gói là bắt buộc" });
    }

    await client.query("BEGIN");

    const insertPackage = await client.query(
      `
      INSERT INTO packages (name, price_text, description, is_highlight, is_active)
      VALUES ($1,$2,$3,$4,$5)
      RETURNING id
      `,
      [name, price_text, description, is_highlight, is_active]
    );

    const packageId = insertPackage.rows[0].id;

    // insert features
    for (let feature of features) {
      await client.query(
        `
        INSERT INTO package_features (package_id, feature_text)
        VALUES ($1,$2)
        `,
        [packageId, feature]
      );
    }

    await client.query("COMMIT");

    res.status(201).json({
      message: "Tạo gói thành công",
      id: packageId,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  } finally {
    client.release();
  }
};

exports.updatePackage = async (req, res) => {
  const client = await connection.connect();

  try {
    const { id } = req.params;
    const {
      name,
      price_text,
      description,
      is_highlight,
      is_active,
      features = [],
    } = req.body;

    await client.query("BEGIN");

    const existing = await client.query(`SELECT id FROM packages WHERE id=$1`, [
      id,
    ]);

    if (existing.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ message: "Gói không tồn tại" });
    }

    await client.query(
      `
      UPDATE packages
      SET name=$1,
          price_text=$2,
          description=$3,
          is_highlight=$4,
          is_active=$5,
          updated_at=NOW()
      WHERE id=$6
      `,
      [name, price_text, description, is_highlight, is_active, id]
    );

    // Xoá feature cũ
    await client.query(`DELETE FROM package_features WHERE package_id=$1`, [
      id,
    ]);

    // Insert feature mới
    for (let feature of features) {
      await client.query(
        `INSERT INTO package_features (package_id, feature_text)
         VALUES ($1,$2)`,
        [id, feature]
      );
    }

    await client.query("COMMIT");

    res.json({ message: "Cập nhật thành công" });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  } finally {
    client.release();
  }
};

exports.deletePackage = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await connection.query(
      `DELETE FROM packages WHERE id=$1 RETURNING id`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Gói không tồn tại" });
    }

    res.json({ message: "Xóa thành công" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

exports.toggleActive = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    await connection.query(
      `
    UPDATE packages
    SET is_active=$1,
        updated_at=NOW()
    WHERE id=$2
    `,
      [is_active, id]
    );

    res.json({ message: "Cập nhật trạng thái thành công" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

exports.toggleHighlight = async (req, res) => {
  const client = await connection.connect();

  try {
    const { id } = req.params;
    const { is_highlight } = req.body;

    await client.query("BEGIN");

    if (is_highlight) {
      // bỏ highlight tất cả
      await client.query(`UPDATE packages SET is_highlight=false`);
    }

    await client.query(
      `
    UPDATE packages
    SET is_highlight=$1,
        updated_at=NOW()
    WHERE id=$2
    `,
      [is_highlight, id]
    );

    await client.query("COMMIT");

    res.json({ message: "Cập nhật highlight thành công" });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  } finally {
    client.release();
  }
};
