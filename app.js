dotenv.config();
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { connectToDatabase } from "./databaseConnection/connection.js";
const app = express();
const port = process.env.PORT || 3000;

// Middleware to parse JSON requests
app.use(express.json());

// Connect to MongoDB
connectToDatabase();
app.get("/", (req, res) => {
  res.send("MongoDB Connection Successful!");
});

app.listen(port, (req, res) => {
  console.log(`Server is running on port ${port}`);
});