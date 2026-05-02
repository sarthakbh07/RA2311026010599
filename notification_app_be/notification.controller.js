const { log } = require("../logging_middleware/logger");

let notifications = [];

async function getNotifications(req, res) {
  await log("backend", "info", "controller", "Fetch notifications");

  const { studentId } = req.query;
  res.json(notifications.filter(n => n.student_id == studentId));
}

async function createNotification(req, res) {
  await log("backend", "info", "controller", "Create notification");

  const newNotif = {
    ...req.body,
    id: Date.now(),
    is_read: false,
    created_at: new Date()
  };

  notifications.push(newNotif);
  res.json(newNotif);
}

module.exports = { getNotifications, createNotification };
