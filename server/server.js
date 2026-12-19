import { setServers } from 'node:dns';

setServers(['8.8.8.8', '8.8.4.4']);

import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import connectDB from "./config/db.js";
import startPriceChecker from "./jobs/priceChecker.js";
import { verifyEmailConfiguration } from "./services/emailService.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is required");
  }
  await connectDB();
  await verifyEmailConfiguration();
  startPriceChecker();

  app.listen(PORT, () => {
    console.log(`PricePulse running on port ${PORT}`);
  });
};

startServer();
