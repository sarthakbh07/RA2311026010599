const { log } = require("../logging_middleware/logger");

async function knapsack(tasks, capacity) {
  await log("backend", "info", "service", "Running knapsack");

  const n = tasks.length;
  const dp = Array(n + 1)
    .fill()
    .map(() => Array(capacity + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    const { duration, impact } = tasks[i - 1];

    for (let w = 0; w <= capacity; w++) {
      if (duration <= w) {
        dp[i][w] = Math.max(
          dp[i - 1][w],
          dp[i - 1][w - duration] + impact
        );
      } else {
        dp[i][w] = dp[i - 1][w];
      }
    }
  }

  let w = capacity;
  let selected = [];

  for (let i = n; i > 0; i--) {
    if (dp[i][w] !== dp[i - 1][w]) {
      selected.push(tasks[i - 1].taskId);
      w -= tasks[i - 1].duration;
    }
  }

  return {
    selectedTasks: selected,
    totalImpact: dp[n][capacity]
  };
}

module.exports = { knapsack };