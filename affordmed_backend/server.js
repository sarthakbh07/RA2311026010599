const express = require('express');
const axios = require('axios');
const loggingMiddleware = require('./logging_middleware');

const app = express(); // MUST BE BEFORE app.get
app.use(express.json());
app.use(loggingMiddleware); 

const BASE_URL = "http://20.207.122.201/evaluation-service";

// Test route to prove the connection works
app.get('/test', (req, res) => {
    res.send("If you see this, Postman and Terminal are connected!");
});

// Main route
app.get('/get-schedule/:depotId', async (req, res) => {
    try {
        const depotId = parseInt(req.params.depotId);
        const [depotRes, vehicleRes] = await Promise.all([
            axios.get(`${BASE_URL}/depots`),
            axios.get(`${BASE_URL}/vehicles`)
        ]);

        const depot = depotRes.data.depots.find(d => d.ID === depotId);
        if (!depot) return res.status(404).json({ error: "Depot not found" });

        // (Your solveScheduling logic goes here)
        
        res.json({ status: "Success", depotID: depotId, budget: depot.MechanicHours });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.listen(3000, () => console.log("Server live on port 3000"));