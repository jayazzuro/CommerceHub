require("dotenv").config();
const axios = require("axios");
const crypto = require("crypto");
const connection = require("../config/db");
const { sendContractSignedEmail } = require("../middlewares/email");
const { getUserEmail } = require("../services/userService");

exports.createMomoPayment = async (req, res) => {
  try {
    const { contractId, amount } = req.body;

    const partnerCode = process.env.MOMO_PARTNER_CODE;
    const accessKey = process.env.MOMO_ACCESS_KEY;
    const secretKey = process.env.MOMO_SECRET_KEY;

    const requestId = partnerCode + Date.now();
    const orderId = requestId;

    const orderInfo = `Thanh_toan_hop_dong_${contractId}`;

    const redirectUrl = process.env.MOMO_RETURN_URL.trim();
    const ipnUrl = process.env.MOMO_NOTIFY_URL.trim();

    const amountNumber = Number(amount);

    const rawSignature =
      `accessKey=${accessKey}` +
      `&amount=${amountNumber}` +
      `&extraData=` +
      `&ipnUrl=${ipnUrl}` +
      `&orderId=${orderId}` +
      `&orderInfo=${orderInfo}` +
      `&partnerCode=${partnerCode}` +
      `&redirectUrl=${redirectUrl}` +
      `&requestId=${requestId}` +
      `&requestType=captureWallet`;

    const signature = crypto
      .createHmac("sha256", secretKey)
      .update(rawSignature)
      .digest("hex");

    const body = {
      partnerCode,
      accessKey,
      requestId,
      amount: amountNumber,
      orderId,
      orderInfo,
      redirectUrl,
      ipnUrl,
      requestType: "captureWallet",
      extraData: "",
      signature,
      lang: "vi",
    };

    const response = await axios.post(process.env.MOMO_ENDPOINT, body);

    res.json({ payUrl: response.data.payUrl });
  } catch (err) {
    console.log("MOMO ERROR:", err.response?.data || err.message);

    res.status(500).json({
      error: "Payment creation failed",
      detail: err.response?.data || err.message,
    });
  }
};

exports.momoReturn = async (req, res) => {
  const { resultCode, orderId } = req.query;

  if (resultCode == 0) {
    return res.redirect(
      `http://localhost:3002/payment-success?orderId=${orderId}`
    );
  }

  res.redirect("http://localhost:3002/payment-fail");
};

exports.momoNotify = async (req, res) => {
  try {
    const secretKey = process.env.MOMO_SECRET_KEY;

    const {
      partnerCode,
      orderId,
      requestId,
      amount,
      orderInfo,
      orderType,
      transId,
      resultCode,
      message,
      payType,
      responseTime,
      extraData,
      signature,
    } = req.body;

    if (!orderInfo) {
      return res.status(400).json({ message: "Missing orderInfo" });
    }
    const rawSignature =
      `accessKey=${process.env.MOMO_ACCESS_KEY}` +
      `&amount=${amount}` +
      `&extraData=${extraData || ""}` +
      `&message=${message}` +
      `&orderId=${orderId}` +
      `&orderInfo=${orderInfo}` +
      `&orderType=${orderType || ""}` +
      `&partnerCode=${partnerCode}` +
      `&payType=${payType}` +
      `&requestId=${requestId}` +
      `&responseTime=${responseTime}` +
      `&resultCode=${resultCode}` +
      `&transId=${transId}`;

    const checkSignature = crypto
      .createHmac("sha256", secretKey)
      .update(rawSignature)
      .digest("hex");

    if (checkSignature !== signature) {
      return res.status(400).json({ message: "Invalid signature" });
    }

    const contractId = orderInfo.split("_").pop();

    if (resultCode == 0) {
      const result = await connection.query(
        `
        UPDATE contracts
        SET status = 'ACTIVE',
            created_at = NOW()
        WHERE id = $1
          AND status = 'PENDING'
        RETURNING *;
        `,
        [contractId]
      );

      if (result.rowCount === 0) {
        return res.status(200).json({ message: "Already processed" });
      }

      await connection.query(
        `INSERT INTO payments(order_id, contract_id, amount, status)
         VALUES ($1,$2,$3,$4)
         ON CONFLICT (order_id)
         DO UPDATE SET status = EXCLUDED.status`,
        [orderId, contractId, amount, "SUCCESS"]
      );

      const contract = result.rows[0];
      const userId = contract.created_by;

      const email = await getUserEmail(userId);

      await sendContractSignedEmail(email, contractId);
    }

    res.status(200).json({ message: "Notify received" });
  } catch (error) {
    res.status(500).json({
      message: "Notify error",
      detail: error.message,
    });
  }
};

exports.getInvoice = async (req, res) => {
  const { orderId } = req.params;

  const result = await connection.query(
    `SELECT * FROM payments WHERE order_id = $1`,
    [orderId]
  );

  res.json(result.rows[0]);
};
