require("dotenv").config();
const connection = require("../config/db");
//lấy ds
exports.getEmployeesByStore = async (req, res) => {
  const { storeId } = req.params;

  try {
    const result = await connection.query(
      `SELECT id_employee, full_name, email, phone, position, image, created_at
       FROM employees
       WHERE store_id = $1
       ORDER BY created_at DESC`,
      [storeId]
    );

    res.status(200).json({
      employees: result.rows,
      count: result.rows.length,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};
//thêm
exports.insertEmployee = async (req, res) => {
  const { storeId } = req.params;
  const { full_name, email, phone, position } = req.body;
  const image = req.file ? req.file.filename : null;

  if (!full_name || !phone || !position) {
    return res.status(400).json({ message: "Thiếu dữ liệu bắt buộc" });
  }

  try {
    const result = await connection.query(
      `INSERT INTO employees (store_id, full_name, email, phone, position, image)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [storeId, full_name, email, phone, position, image]
    );

    res.status(201).json({
      message: "Thêm nhân viên thành công",
      employee: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};
//cập nhật
exports.updateEmployee = async (req, res) => {
  const { storeId, id_employee } = req.params;
  const { full_name, email, phone, position } = req.body;
  const image = req.file ? req.file.filename : null;

  try {
    const result = await connection.query(
      `UPDATE employees
       SET full_name = $1,
           email = $2,
           phone = $3,
           position = $4,
           image = COALESCE($5, image),
           updated_at = CURRENT_TIMESTAMP
       WHERE id_employee = $6 AND store_id = $7
       RETURNING *`,
      [full_name, email, phone, position, image, id_employee, storeId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Nhân viên không tồn tại" });
    }

    res.status(200).json({
      message: "Cập nhật nhân viên thành công",
      employee: result.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};
//xóa
exports.deleteEmployee = async (req, res) => {
  const { storeId, id_employee } = req.params;

  try {
    const result = await connection.query(
      `DELETE FROM employees
       WHERE id_employee = $1 AND store_id = $2
       RETURNING *`,
      [id_employee, storeId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Nhân viên không tồn tại" });
    }

    res.status(200).json({ message: "Xóa nhân viên thành công" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi server" });
  }
};
