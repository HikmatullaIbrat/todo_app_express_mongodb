// taskRoutes.js is a file that contains the routes for the task API. It imports the task controller and defines the routes for creating, getting, updating, and deleting tasks.
//  The routes are defined using the Express router and are exported for use in the main app.js file.
const taskRoutes = require("./src/routes/task.routes");
// app.js is the main entry point for the application. It imports the Express framework and the task routes, 
// sets up the middleware for parsing JSON requests, and defines a simple GET route to check if the API is running. 
// The task routes are mounted on the /api/tasks path, allowing clients to interact with the task API.
// Finally, the app is exported for use in server.js.
const express = require("express");
const app = express();
const cors = require("cors");

// app.use(cors({
//   origin: "http://localhost:3000",
//   methods: ["GET", "POST", "PATCH", "PUT", "DELETE"]
// }));

// const cors = require("cors");

app.use(cors());
//this route is used to check if the API is running or not. It is a simple GET request that returns a message "API Running" when the API is running. 
app.get("/", (req, res) => {
  res.send("API Running");
});
// This allows your server to read JSON from requests.
app.use(express.json());
// “Whenever request starts with /api/tasks, use taskRoutes file”Example: If inside task.routes.js you have:router.get("/", getTasks);
// it becomes: GET /api/tasks/ => getTasks
// app.use("/api/tasks", taskRoutes);

module.exports = app;

const authRoutes = require("./src/routes/auth.routes");

app.use(express.json());

// we should mount or register both the auth routes and task routes in the app.js file.
//  This allows the application to handle requests related to authentication and tasks.
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

// so we did these in current file:
// 1. We imported the task routes from the task.routes.js file.
// 2. We created an Express application using the express() function.
// 3. We defined a simple GET route at the root path ("/") that returns a message "API Running" when the API is running.
// 4. We added middleware to parse JSON requests using express.json().
// 5. We mounted the task routes on the "/api/tasks" path, allowing clients to interact with the task API.
// 6. Finally, we exported the app for use in server.js.

