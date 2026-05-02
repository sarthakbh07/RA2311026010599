console.log("NEW CODE RUNNING");
const axios = require("axios");

let token = null;
let tokenExpiry = 0;

async function getToken() {
  try {
    // reuse token if still valid
    if (token && Date.now() < tokenExpiry) {
      return token;
    }

    // 🔐 REGISTER (only once ideally)
    const registerRes = await axios.post(
      "http://20.207.122.201/evaluation-service/register",
      {
        name: "Sarthak Bhardwaj",
        email: "sb4930@srmist.edu.in",
        rollNo: "RA2311026010599",           // IMPORTANT
        collegeName: "SRM Institute of Science and Technology", // IMPORTANT
        accessCode: "QkbpxH"      // ⚠️ use correct one given in test
      }
    );

    const { clientID, clientSecret } = registerRes.data;

    // 🔐 AUTH
    const authRes = await axios.post(
      "http://20.207.122.201/evaluation-service/auth",
      {
        clientID,
        clientSecret
      }
    );

    token = authRes.data.access_token;

    // assume token valid for some time
    tokenExpiry = Date.now() + 1000 * 60 * 10;

    return token;

  } catch (err) {
    throw new Error("Auth failed: " + err.message);
  }
}

module.exports = { getToken };