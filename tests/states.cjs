const { chromium } = require("playwright"),
  fs = require("node:fs");
(async () => {
  const b = await chromium.launch({ channel: "chrome" });
  try {
    const p = await b.newPage({
      viewport: { width: 1440, height: 900 },
      permissions: ["clipboard-read", "clipboard-write"],
    });
    const dir = ".qa/review/";
    fs.mkdirSync(dir, { recursive: true });
    async function shot(name, fullPage = false) {
      await p.waitForTimeout(420);
      await p.screenshot({ path: dir + name + ".png", fullPage });
    }
    await p.goto("http://127.0.0.1:3210");
    await p.getByText("Show me around").waitFor();
    await shot("tour-offer");
    await p.getByText("Show me around").click();
    await shot("tour");
    await p.keyboard.press("Escape");
    await p.evaluate(() => scrollTo(0, 0));
    await shot("desktop-light", true);
    await p.getByLabel("dark theme", { exact: true }).click();
    await shot("desktop-dark", true);
    await p.getByLabel("light theme", { exact: true }).click();
    await p.keyboard.press("Control+k");
    await shot("palette");
    await p.keyboard.press("Escape");
    await p.keyboard.press("Alt+j");
    await p.getByRole("textbox").fill("The first line draws a window.");
    await shot("typing");
    await p.keyboard.press("Escape");
    await p.locator("main .copy").click();
    await p.getByText("Copied", { exact: true }).waitFor();
    console.log(
      "clipboard matches",
      await p.evaluate(
        async () =>
          (await navigator.clipboard.readText()) ===
          document.querySelector('a[href^="mailto"]').href.slice(7),
      ),
    );
    await shot("copied");
    await p.getByText("Copied", { exact: true }).waitFor({ state: "hidden" });
    await p.evaluate(() => scrollTo(0, 0));
    await p.setViewportSize({ width: 390, height: 844 });
    await shot("mobile-light", true);
    await p.getByLabel("Open menu").click();
    await shot("menu");
    await p
      .getByRole("dialog")
      .getByLabel("dark theme", { exact: true })
      .click();
    await p.keyboard.press("Escape");
    await shot("mobile-dark", true);
  } finally {
    await b.close();
  }
})();
