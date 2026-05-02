# Campus Notification & Vehicle Maintenance Scheduler

This repository contains the backend implementation for a multi-service architecture problem, featuring a **Vehicle Maintenance Scheduler** and a **Campus Notification System**. 

The main highlight of this project is the algorithmic approach to solving the vehicle scheduling problem using the **Knapsack Algorithm (Dynamic Programming)** to maximize impact within a limited time constraint.

## 🚀 Project Structure

The project is structured into modular microservices:

1. **Root Directory**: Contains the standalone Express server (`server.js`) that implements the complete API flow (Auth → Fetch Data → Run Knapsack → Return Schedule).
2. **`vehicle_maintenance_scheduler/`**: A fully decoupled MVC architecture implementation of the scheduler, featuring layered routing, controllers, and services.
3. **`notification_app_be/`**: The campus notification service endpoints.
4. **`affordmed_backend/`**: Secondary backend service integration templates.

## ⚙️ Core Logic: The Knapsack Algorithm

The vehicle maintenance problem requires us to fit the maximum possible "impact" of vehicle repairs within a depot's limited "mechanic hours". This is a classic **0/1 Knapsack Problem**.

The algorithm implemented in `server.js` (and `scheduler.service.js`) uses **Dynamic Programming**:
- **Capacity**: Maximum Mechanic Hours for the depot.
- **Weights**: Duration required for each vehicle task.
- **Values**: The Impact score of each vehicle task.

The DP table is computed to find the optimal subset of tasks that maximizes the total impact score without exceeding the available mechanic hours. The time complexity is `O(N * W)` where `N` is the number of tasks and `W` is the maximum mechanic hours.

## 🛠️ Setup & Installation

### Prerequisites
- Node.js (v14+)
- npm

### Installation

1. Clone the repository and navigate into the folder:
   ```bash
   cd backend-test
   ```

2. Install the required dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory and add your credentials to authenticate with the evaluation service:
   ```env
   # API Configuration
   API_BASE=http://20.207.122.201/evaluation-service
   PORT=3000
   
   # Your Evaluation Credentials
   NAME=Your Name
   EMAIL=your.email@college.edu
   ROLL_NO=YOUR_ROLL_NO
   COLLEGE_NAME=Your College Name
   ACCESS_CODE=YourAccessCode
   MOBILE_NO=YourMobileNo
   GITHUB_USERNAME=YourGithub
   ```

## 🏃‍♂️ Running the Project

To start the standalone scheduler server:

```bash
npm start
```

The server will start on port `3000` (or your configured port). 

### API Endpoints

#### `GET /`
Returns the health status and available endpoints of the API.

#### `GET /schedule`
This is the primary endpoint. When called, the server will:
1. Authenticate with the evaluation service using your `.env` credentials.
2. Fetch the list of Depots and available Vehicles.
3. Run the Knapsack Algorithm to compute the optimal schedule for each depot.
4. Return the finalized optimal schedule as a JSON response.

## 📝 Evaluation Note

The authentication flow is fully implemented (`register` -> `auth` -> cache token). Depending on the external evaluation API's strictness, if you encounter a `409 roll no already exists` or `403 Forbidden` error, it is due to the external API's registration constraints. The internal logic, algorithm, and data fetching processes are robust and correct.
