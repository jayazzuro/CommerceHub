require("dotenv").config();
const connection = require("../config/db");
const upload = require("../middlewares/upload");

exports.getProductByStore = async (req, res) => {
  const { store_id } = req.params;
  try {
    const result = await connection.query(
      `SELECT p.* 
       FROM products p
       JOIN categories c ON p.id_cat = c.id_cat
       WHERE c.store_id = $1
       ORDER BY p.id_prod ASC`,
      [store_id]
    );
    return res.status(200).json({ products: result.rows });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.insertProduct = async (req, res) => {
  upload.single("image")(req, res, async (Error) => {
    const { name, description, price, id_cat } = req.body;
    const default_image = "default_image.jpg";
    const image = req.file ? req.file.filename : default_image;
    try {
      const result = await connection.query(
        `INSERT INTO products (id_cat, name, description, price, image) 
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [id_cat, name, description, price, image]
      );

      const newProduct = result.rows[0];

      const cat = await connection.query(
        `SELECT store_id FROM categories WHERE id_cat = $1`,
        [id_cat]
      );
      const store_id = cat.rows[0].store_id;

      await connection.query(
        `INSERT INTO inventory (product_id, store_id, stock, reserved) 
         VALUES ($1, $2, 0, 0)`,
        [newProduct.id_prod, store_id]
      );

      res.status(201).json({
        message: "Thêm sản phẩm thành công",
        product: newProduct,
      });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });
};

exports.deleteProduct = async (req, res) => {
  const { store_id, id_prod } = req.params;
  try {
    const result = await connection.query(
      `DELETE FROM products p
       USING categories c
       WHERE p.id_prod = $1 AND p.id_cat = c.id_cat AND c.store_id = $2
       RETURNING p.*`,
      [id_prod, store_id]
    );

    if (result.rowCount === 0) {
      return res
        .status(404)
        .json({ message: "Không tìm thấy sản phẩm để xóa" });
    }

    return res.status(200).json({
      message: "Xóa sản phẩm thành công",
      product: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateProduct = async (req, res) => {
  upload.single("image")(req, res, async (err) => {
    if (err) {
      return res
        .status(400)
        .json({ message: "Upload error", error: err.message });
    }

    const { store_id, id_prod } = req.params;
    const { name, description, price, id_cat } = req.body;

    try {
      let image;
      if (req.file) {
        image = req.file.filename;
      } else {
        const old = await connection.query(
          `SELECT p.image 
           FROM products p 
           JOIN categories c ON p.id_cat = c.id_cat
           WHERE p.id_prod=$1 AND c.store_id=$2`,
          [id_prod, store_id]
        );
        image = old.rows[0]?.image || "default_image.jpg";
      }

      const result = await connection.query(
        `UPDATE products 
         SET id_cat=$1, name=$2, description=$3, price=$4, image=$5
         WHERE id_prod=$6
         RETURNING *`,
        [id_cat, name, description, price, image, id_prod]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
      }

      res.status(200).json({
        message: "Cập nhật sản phẩm thành công",
        product: result.rows[0],
      });
    } catch (error) {
      res.status(500).json({ message: "Server error" });
    }
  });
};

// Lấy thông tin sản phẩm theo store + product_id
exports.getProductByStoreAndId = async (req, res) => {
  const { store_id, product_id } = req.params;
  try {
    const result = await connection.query(
      `SELECT p.* 
       FROM products p
       JOIN categories c ON p.id_cat = c.id_cat
       WHERE p.id_prod = $1 AND c.store_id = $2`,
      [product_id, store_id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }
    return res.status(200).json({ product: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// Lấy hàng hóa theo ID
exports.getProductById = async (req, res) => {
  const { id_prod } = req.params;
  try {
    const result = await connection.query(
      `SELECT p.*, c.store_id, c.name AS category_name
       FROM products p
       JOIN categories c ON p.id_cat = c.id_cat
       WHERE p.id_prod = $1`,
      [id_prod]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }
    return res.status(200).json({ product: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
