require("dotenv").config();
const axios = require("axios");

exports.getUserEmail = async (userId) => {
  const res = await axios.get(`${process.env.USER_SERVICE_URL}/${userId}`);

  return res.data.email;
};
