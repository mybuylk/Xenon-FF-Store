import express from "express";
import dotenv from "dotenv";
import { connectDB } from "../server/db.js";
import apiRouter from "../server/routes.js";

// Load environmental variables
dotenv.config();

const app = express();

// Set limits and parse payloads
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

// Establish Database connection safely (Mongoose handles buffering, meaning requests can be processed immediately)
connectDB();

// Register e-commerce endpoints
app.use("/api", apiRouter);

// Export the Express serverless handler for Vercel
export default app;
