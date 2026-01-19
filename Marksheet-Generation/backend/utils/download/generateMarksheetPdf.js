import fs from "fs";
import path from "path";
import puppeteer from "puppeteer-core";

/* ======================================================
   TEMPLATE
====================================================== */
const TEMPLATE_PATH_FIRST = path.join(
  process.cwd(),
  "utils/download/student.html"
);
const STUDENT_TEMPLATE = fs.readFileSync(TEMPLATE_PATH_FIRST, "utf-8");

const TEMPLATE_PATH_SECOND = path.join(
  process.cwd(),
  "utils/download/template.html"
);
const TEMPLATE_HTML = fs.readFileSync(TEMPLATE_PATH_SECOND, "utf-8");

const getTemplate = (isStudent) => {
  return isStudent ? STUDENT_TEMPLATE : TEMPLATE_HTML;
};

/* ======================================================
   BROWSER SINGLETON + LOCK
====================================================== */
let browser = null;
let browserLaunching = null;
let idleTimer = null;
let lastUsedAt = null;

const IDLE_TIMEOUT = 5 * 60 * 1000;

/* ======================================================
   GET / LAUNCH BROWSER
====================================================== */
async function getBrowser() {
  const chromePath = `${process.env.CHROME_PATH}`;

  if (!chromePath) {
    throw new Error(
      "CHROME_PATH is not defined. Puppeteer-core requires a valid Chrome executable path."
    );
  }

  if (browser) {
    touch();
    return browser;
  }

  if (browserLaunching) {
    await browserLaunching;
    touch();
    return browser;
  }

  browserLaunching = (async () => {
    console.log("🚀 Launching Puppeteer browser...");
    browser = await puppeteer.launch({
      headless: "new",
      executablePath: chromePath,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
  })();

  await browserLaunching;
  browserLaunching = null;
  touch();

  return browser;
}

/* ======================================================
   IDLE MANAGEMENT
====================================================== */
function touch() {
  lastUsedAt = Date.now();
  resetIdleTimer();
}

function resetIdleTimer() {
  if (idleTimer) clearTimeout(idleTimer);

  idleTimer = setTimeout(async () => {
    if (browser && Date.now() - lastUsedAt >= IDLE_TIMEOUT) {
      console.log("🕔 Browser idle. Closing...");
      await browser.close();
      browser = null;
    }
  }, IDLE_TIMEOUT);
}

/* ======================================================
   TEMPLATE FILLER
====================================================== */
function fillTemplate(template, student) {
  const subjectsHTML = student.subjects
    .map(
      (sub) => `
<tr>
  <td class="left">${sub.title ?? "-"}</td>
  <td>${sub.theory?.fa?.max ?? "-"}</td>
  <td>${sub.theory?.fa?.obt ?? "-"}</td>
  <td>${sub.theory?.sa?.max ?? "-"}</td>
  <td>${sub.theory?.sa?.obt ?? "-"}</td>
  <td>${sub.theory?.total?.max ?? "-"}</td>
  <td>${sub.theory?.total?.obt ?? "-"}</td>
  <td>${sub.practical?.fa?.max ?? "-"}</td>
  <td>${sub.practical?.fa?.obt ?? "-"}</td>
  <td>${sub.practical?.sa?.max ?? "-"}</td>
  <td>${sub.practical?.sa?.obt ?? "-"}</td>
  <td>${sub.sla?.max ?? "-"}</td>
  <td>${sub.sla?.obt ?? "-"}</td>
  <td>${sub.credits ?? "-"}</td>
</tr>`
    )
    .join("");

  let html = template;
  html = html.replace(/{{studentName}}/g, student.studentName ?? "-");
  html = html.replace(/{{enrollmentNumber}}/g, student.enrollmentNumber ?? "-");
  html = html.replace(/{{seatNumber}}/g, student.seatNumber ?? "-");
  html = html.replace(/{{branch}}/g, student.branch ?? "-");
  html = html.replace(/{{semester}}/g, student.semester ?? "-");
  html = html.replace(/{{examination}}/g, student.examination ?? "-");
  html = html.replace(/{{declaredOn}}/g, student.declaredOn ?? "-");
  html = html.replace(/{{resultStatus}}/g, student.resultStatus ?? "-");
  html = html.replace(/{{totals.maxMarks}}/g, student.totals?.maxMarks ?? "-");
  html = html.replace(
    /{{totals.obtainedMarks}}/g,
    student.totals?.obtainedMarks ?? "-"
  );
  html = html.replace(
    /{{totals.percentage}}/g,
    student.totals?.percentage ?? "-"
  );
  html = html.replace(
    /{{totals.obtainedCredits}}/g,
    student.totals?.obtainedCredits ?? "-"
  );
  html = html.replace(/{{subjects}}/g, subjectsHTML);

  return html;
}

/* ======================================================
   PDF GENERATOR
====================================================== */
export async function generateMarksheetPDF(resultObject, isStudent = false) {
  const browserInstance = await getBrowser();
  const page = await browserInstance.newPage();

  try {
    page.setDefaultTimeout(0);
    page.setDefaultNavigationTimeout(0);

    const template = getTemplate(isStudent);
    const html = fillTemplate(template, resultObject);

    await page.setContent(html, {
      waitUntil: "domcontentloaded",
      timeout: 0,
    });

    await new Promise((r) => setTimeout(r, 300));
    await page.emulateMediaType("screen");

    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
    });

    return Buffer.from(pdf);
  } finally {
    await page.close();
  }
}
