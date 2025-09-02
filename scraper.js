const fs = require("fs");
const axios = require("axios");
const cheerio = require("cheerio");

async function scrapeSops() {
  try {
    const url =
      "https://www.stabroeknews.com/2025/09/02/news/guyana/guyana-elections-results-2025-statements-of-poll/";
    const { data } = await axios.get(url);
    const $ = cheerio.load(data);

    const sops = [];

    // Grab each region heading
    $("p strong").each((i, el) => {
      const regionText = $(el).text().trim(); // "Region 3 – Essequibo Islands/West Demerara"
      const regionMatch = regionText.match(/Region (\d+) – (.+)/);
      if (!regionMatch) return;

      const region = regionMatch[1];
      const regionName = regionMatch[2];

      // The nearest table after this heading
      let table = $(el).parent().nextAll("table").first();
      table.find("tr").each((_, row) => {
        const cells = $(row).find("td");
        if (cells.length < 8) return; // skip headers or malformed rows

        const sopId = $(cells[0]).text().trim();
        const station = $(cells[1]).text().trim();
        const votes = {
          APNU: parseInt($(cells[2]).text().trim()) || 0,
          AFC: parseInt($(cells[3]).text().trim()) || 0,
          FGM: parseInt($(cells[4]).text().trim()) || 0,
          ALP: parseInt($(cells[5]).text().trim()) || 0,
          PPP: parseInt($(cells[6]).text().trim()) || 0,
          WIN: parseInt($(cells[7]).text().trim()) || 0,
        };

        sops.push({ sopId, region, regionName, station, votes });
      });
    });

    const output = {
      count: sops.length,
      lastUpdated: new Date().toISOString(),
      sops,
    };

    fs.writeFileSync("sops.json", JSON.stringify(output, null, 2));
    console.log(`Scraped ${sops.length} SOPs at ${output.lastUpdated}`);
  } catch (err) {
    console.error("Error scraping SOPs:", err.message);
  }
}

module.exports = scrapeSops;
