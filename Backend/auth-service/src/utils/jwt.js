require("dotenv").config();
const jwt = require("jsonwebtoken");

exports.CraterToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1d" });
};

exports.verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader) {
    return res
      .status(401)
      .json({ message: "Không có mã thông báo nào được cung cấp" });
  }
  const token = authHeader.split(" ")[1];
  jwt.verify(token, process.env.JWT_SECRET, (err, decode) => {
    if (err) {
      return res.status(403).json({ message: "Token Không Hợp Lệ" });
    }
    req.user = decode;
    next();
  });
};
