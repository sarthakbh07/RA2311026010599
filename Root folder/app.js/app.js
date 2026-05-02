const express = require("express");
const app = express();

app.use(express.json());

const schedulerRoutes = require("./vehicle_maintenance_scheduler/scheduler.route");

app.use("/", schedulerRoutes);

app.listen(3000);