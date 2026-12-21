const puppeteer = require("puppeteer");
const path = require("path");
const fs = require("fs");

(async () => {
  const browser = await puppeteer.launch({
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    const htmlPath = path.join(__dirname, "index.html");

    await page.goto(`file://${htmlPath}`, {
      waitUntil: "networkidle0",
    });

    // Ensure web fonts are fully loaded before rendering
    await page.evaluateHandle("document.fonts.ready");
    await page.emulateMediaType("print");

    await page.pdf({
      path: "resume.pdf",
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      margin: {
        top: "0.45in",
        right: "0.45in",
        bottom: "0.4in",
        left: "0.45in",
      },
      displayHeaderFooter: false,
    });

    const stats = fs.statSync(path.join(__dirname, "resume.pdf"));
    console.log(`Generated resume.pdf (${Math.round(stats.size / 1024)} KB)`);
  } finally {
    await browser.close();
  }
})();
