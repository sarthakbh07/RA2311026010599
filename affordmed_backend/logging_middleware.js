const axios = require("axios");

let token = null;

async function getToken() {
  try {
    if (token) return token;

    // REGISTER (example)
    const registerRes = await axios.post(
      "http://20.207.122.201/evaluation-service/register",
      {
        name: "your_name",
        email: "your_email"
      }
    );

    const { clientID, clientSecret } = registerRes.data;

    // AUTH
    const authRes = await axios.post(
      "http://20.207.122.201/evaluation-service/auth",
      { clientID, clientSecret }
    );

    token = authRes.data.access_token;
    return token;

  } catch (err) {
    throw err;
  }
}

module.exports = { getToken };