require("dotenv").config();
const connection = require("../config/db");

exports.addCate = async (req, res) => {
  const { store_id } = req.params;
  const { name } = req.body;
  try {
    const result = await connection.query(
      `insert into categories (store_id , name) values ($1,$2) RETURNING * `,
      [store_id, name]
    );
    res
      .status(201)
      .json({ message: "Thêm thể loại thành công", category: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getCate = async (req, res) => {
  const { store_id } = req.params;
  try {
    const result = await connection.query(
      `select * from categories where store_id = $1 `,
      [store_id]
    );
    return res.status(200).json({ categories: result.rows });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteCate = async (req, res) => {
  const { store_id, id_cat } = req.params;
  try {
    const result = await connection.query(
      `delete from categories where store_id = $1 and id_cat = $2 `,
      [store_id, id_cat]
    );
    if (result.rowCount === 0) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy thể loại để xóa" });
    }

    return res.status(200).json({
      message: "Xóa thể loại thành công",
      categories: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateCate = async (req, res) => {
  const { store_id, id_cat } = req.params;
  const { name } = req.body;

  try {
    const result = await connection.query(
      `UPDATE categories 
       SET name = $1, updated_at = CURRENT_TIMESTAMP 
       WHERE store_id = $2 AND id_cat = $3 
       RETURNING *`,
      [name, store_id, id_cat]
    );

    if (result.rowCount === 0) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy thể loại để cập nhật" });
    }

    res.status(200).json({
      message: "Cập nhật thể loại thành công",
      category: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
