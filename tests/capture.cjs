const { chromium } = require("playwright"),
  fs = require("node:fs");
const ref = process.argv.includes("--reference"),
  dir = ".qa/" + (ref ? "reference" : "final");
fs.mkdirSync(dir, { recursive: true });
const sizes = [
  [1920, 1080],
  [1440, 900],
  [1366, 768],
  [1280, 800],
  [1024, 768],
  [768, 1024],
  [430, 932],
  [390, 844],
  [375, 812],
  [360, 800],
];
(async () => {
  const b = await chromium.launch({ channel: "chrome" }),
    c = await b.newContext();
  const paths = ref
    ? [
        "",
        "projects",
        "experience",
        "stack",
        "certifications",
        "blog",
        "recommendations",
        "affiliations",
      ]
    : [
        "",
        "projects",
        "projects/popcorn",
        "experience",
        "stack",
        "education",
        "contact",
      ];
  async function capture(path) {
    const p = await c.newPage();
    await p.goto(
      (ref ? "https://bryllim.com/" : "http://127.0.0.1:3210/") + path,
      { waitUntil: "domcontentloaded" },
    );
    await p
      .locator("nav:visible,header:visible")
      .first()
      .waitFor({ timeout: 25000 });
    await p.waitForTimeout(ref ? 2400 : 500);
    await p
      .getByRole("button", { name: /no thanks/i })
      .click({ timeout: 1000 })
      .catch(() => {});
    console.log(path, await p.title());
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(230);
      let base = dir + "/" + (path.replace("/", "-") || "home") + "-" + width;
      let geometry = await p.evaluate(() =>
        [...document.querySelectorAll("header,nav,nav a,h1,p,img,h2,h3,footer")]
          .filter((e) => e.offsetWidth)
          .slice(0, 32)
          .map((e) => {
            let { x, y, width, height } = e.getBoundingClientRect(),
              s = getComputedStyle(e);
            return [e.tagName, x, y, width, height, s.font, s.color];
          }),
      );
      fs.writeFileSync(base + ".json", JSON.stringify(geometry));
      for (const fullPage of [false, true])
        await p.screenshot({
          path: base + (fullPage ? "-full" : "") + ".png",
          fullPage,
          animations: "disabled",
          timeout: 15000,
        });
    }
    await p.close();
  }
  try {
    await capture("");
    for (let i = 1; i < paths.length; i += 3)
      await Promise.all(
        paths.slice(i, i + 3).map((x) => capture(x).catch(console.error)),
      );
  } finally {
    await b.close();
  }
})();
