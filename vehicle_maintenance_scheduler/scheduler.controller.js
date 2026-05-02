const axios = require("axios");
const { getToken } = require("../logging_middleware/authService");
const { log } = require("../logging_middleware/logger");
const { knapsack } = require("./scheduler.service");

async function schedule(req, res) {
  try {
    await log("backend", "info", "controller", "Schedule API called");

    const token = await getToken();

    const depotsRes = await axios.get(
      "http://20.207.122.201/evaluation-service/depots",
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const vehiclesRes = await axios.get(
      "http://20.207.122.201/evaluation-service/vehicles",
      { headers: { Authorization: `Bearer ${token}` } }
    );

    const depots = depotsRes.data;
    const vehicles = vehiclesRes.data;

    let result = [];

    for (let depot of depots) {
      const tasks = vehicles.filter(v => v.depotId === depot.id);

      const output = await knapsack(tasks, depot.mechanicHours);

      result.push({
        depotId: depot.id,
        selectedTasks: output.selectedTasks,
        totalImpact: output.totalImpact
      });
    }

    res.json(result);

  } catch (err) {
    await log("backend", "error", "controller", err.message);
    res.status(500).json({ error: err.message });
  }
}

module.exports = { schedule };