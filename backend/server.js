const express = require('express');
const cors = require('cors');
require('dotenv').config();
const {connectDB} = require('./config/db');

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { connectDB } = require("./config/db");
const Routes = require("./routes/index.route");

const app = express();
const PORT = process.env.PORT || 5000;

// CORS configuration
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Middleware
app.use(express.json());

// Database connection
connectDB();

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true,
}));

app.use('/api',Routes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
