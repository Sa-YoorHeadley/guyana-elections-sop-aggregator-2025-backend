const express = require("express");
const fs = require("fs");
const cors = require("cors");
const scrapeSops = require("./scraper");

const app = express();
app.use(cors());

// Endpoint to get latest SOP data
app.get("/sops", (req, res) => {
  try {
    const raw = fs.readFileSync("sops.json", "utf-8");
    const sops = JSON.parse(raw);
    res.json(sops);
  } catch (err) {
    res.status(500).json({ error: "Unable to read SOP data" });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Scrape once immediately
scrapeSops();

// Scrape every 14 minutes
setInterval(scrapeSops, 1000 * 60 * 14);
