require("dotenv").config();
const express = require("express");
const axios = require("axios");
const app = express();
app.use(express.json());

const API_BASE = process.env.API_BASE || "http://20.207.122.201/evaluation-service";

// ─── Auth Token Management ────────────────────────────────────────────
let token = null;
let tokenExpiry = 0;

async function getToken() {
  // Reuse token if still valid
  if (token && Date.now() < tokenExpiry) {
    return token;
  }

  // Register
  const registerRes = await axios.post(`${API_BASE}/register`, {
    name: process.env.NAME || "Sarthak Bhardwaj",
    email: process.env.EMAIL || "sb4930@srmist.edu.in",
    rollNo: process.env.ROLL_NO || "RA2311026010599",
    collegeName: process.env.COLLEGE_NAME || "SRM Institute of Science and Technology",
    accessCode: process.env.ACCESS_CODE || "QkbpxH",
    mobileNo: process.env.MOBILE_NO || 9801703446,
    githubUsername: process.env.GITHUB_USERNAME || "sarthakb07",
  });

  const { clientID, clientSecret } = registerRes.data;
  console.log("✅ Registered successfully");

  // Auth
  const authRes = await axios.post(`${API_BASE}/auth`, {
    clientID,
    clientSecret,
  });

  token = authRes.data.access_token;
  tokenExpiry = Date.now() + 1000 * 60 * 10; // cache for 10 minutes
  console.log("✅ Got auth token");

  return token;
}

// ─── Knapsack Algorithm ───────────────────────────────────────────────
function knapsack(vehicles, maxHours) {
  const n = vehicles.length;
  // dp[w] = max impact achievable with w hours
  const dp = new Array(maxHours + 1).fill(0);
  const selected = new Array(maxHours + 1).fill(null).map(() => []);

  for (let i = 0; i < n; i++) {
    const { TaskID, Duration, Impact } = vehicles[i];
    // Traverse backwards to avoid using same item twice
    for (let w = maxHours; w >= Duration; w--) {
      if (dp[w - Duration] + Impact > dp[w]) {
        dp[w] = dp[w - Duration] + Impact;
        selected[w] = [...selected[w - Duration], TaskID];
      }
    }
  }

  return {
    maxScore: dp[maxHours],
    selectedTasks: selected[maxHours],
  };
}

// ─── Root Route ───────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({
    message: "Vehicle Maintenance Scheduler API",
    endpoints: {
      schedule: "GET /schedule - Compute optimal maintenance schedule",
    },
  });
});

// ─── Main Schedule Route ──────────────────────────────────────────────
app.get("/schedule", async (req, res) => {
  try {
    const authToken = await getToken();
    const headers = {
      Authorization: `Bearer ${authToken}`,
    };

    // Fetch depots and vehicles in parallel
    const [depotsRes, vehiclesRes] = await Promise.all([
      axios.get(`${API_BASE}/depots`, { headers }),
      axios.get(`${API_BASE}/vehicles`, { headers }),
    ]);

    const depots = depotsRes.data.depots;     // [{ ID, MechanicHours }]
    const vehicles = vehiclesRes.data.vehicles; // [{ TaskID, Duration, Impact }]

    console.log(`Depots: ${depots.length}, Vehicles: ${vehicles.length}`);

    // Run knapsack for each depot using its own MechanicHours budget
    const schedule = depots.map((depot) => {
      const { maxScore, selectedTasks } = knapsack(vehicles, depot.MechanicHours);
      return {
        depotID: depot.ID,
        mechanicHoursAvailable: depot.MechanicHours,
        maxImpactScore: maxScore,
        selectedTaskIDs: selectedTasks,
        totalTasksSelected: selectedTasks.length,
      };
    });

    res.json({
      message: "Schedule computed successfully!",
      totalDepots: depots.length,
      schedule,
    });
  } catch (err) {
    console.error("Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});