const axios = require("axios");
const { getToken } = require("./authService");

async function log(stack, level, pkg, message, retry = true) {
  try {
    const token = await getToken();

    await axios.post(
      "http://20.207.122.201/evaluation-service/logs",
      {
        stack,
        level,
        package: pkg,
        message
      },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

  } catch (err) {
    if (retry) {
      await log(stack, level, pkg, message, false);
    }
  }
}

module.exports = { log };