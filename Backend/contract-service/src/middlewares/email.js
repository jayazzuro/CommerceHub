const nodemailer = require("nodemailer");
require("dotenv").config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

exports.sendContractSignedEmail = async (to, contractId) => {
  await transporter.sendMail({
    from: `"Contract System" <${process.env.MAIL_USER}>`,
    to,
    subject: "Contract Signed Successfully",
    html: `
      <h2>Contract Signed</h2>
      <p>Your contract has been signed successfully.</p>

      <p><b>Contract ID:</b> ${contractId}</p>

      <a href="http://localhost:3002/verify/${contractId}">
        Verify Contract
      </a>

      <p>Thank you.</p>
    `,
  });
};
