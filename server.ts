import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { connectDB } from "./server/db.js";
import apiRouter from "./server/routes.js";

// Load local environmental variables
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Express JSON parser limit configuration
  app.use(express.json({ limit: "15mb" }));
  app.use(express.urlencoded({ extended: true, limit: "15mb" }));

  // Establish Database connection safely
  await connectDB();

  // Register E-commerce API routes
  app.use("/api", apiRouter);

  // Vite development vs production compiler modes
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting backend server in DEVELOPMENT mode. Initializing Vite HMR proxy middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting backend server in PRODUCTION mode. Serving pre-compiled static assets...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Bind listener to port 3000
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`-------------------------------------------------------------`);
    console.log(`🚀 GAMING R4D DIAMOND STORE runs on: http://0.0.0.0:${PORT}`);
    console.log(`🎮 Dashboard Admin Login: username: admin | password: admin123`);
    console.log(`-------------------------------------------------------------`);
  });
}

startServer();
