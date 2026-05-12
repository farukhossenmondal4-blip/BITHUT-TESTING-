import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import fs from "fs";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString(), environment: "localhost" });
  });

  // Mock Wallet API
  app.get("/api/wallet/stats", (req, res) => {
    res.json({
      balance: { value: 12450.50, currency: "USDT", sub: "+12.5%", isUp: true },
      profit: { value: 340.23, currency: "USDT", sub: "+5.2%", isUp: true },
      referral: { value: 2150.00, currency: "USDT", sub: "-1.2%", isUp: false },
      staking: { value: 85.42, currency: "NFT", sub: "+24.0%", isUp: true }
    });
  });

  app.get("/api/wallet/transactions", (req, res) => {
    const transactions = [
      { id: 1, type: "Withdrawal", amount: -450.00, time: "2 hours ago", status: "Success" },
      { id: 2, type: "Deposit", amount: 1200.00, time: "5 hours ago", status: "Success" },
      { id: 3, type: "Reward", amount: 25.50, time: "1 day ago", status: "Success" },
      { id: 4, type: "Transfer", amount: -120.00, time: "2 days ago", status: "Success" },
      { id: 5, type: "Staking", amount: 50.00, time: "3 days ago", status: "Success" }
    ];
    res.json(transactions);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
