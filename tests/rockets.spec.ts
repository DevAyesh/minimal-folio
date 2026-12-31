import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "no-preference" });
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("tour-v1", "done");
    sessionStorage.setItem("portfolio-intro:newyear", "1");
  });
});

test("three cycles, hidden tab, pause, links and returning home", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2027-01-01T05:00:00Z") });
  await page.clock.pauseAt(new Date("2027-01-01T05:00:10Z"));
  await page.goto("/");
  const canvas = page.locator(".quiet-rockets");
  await page.clock.runFor(100);
  await expect(canvas).toHaveCount(1);
  await expect(canvas).toHaveCSS("pointer-events", "none");
  await expect(canvas).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".opening")).toBeHidden();
  await canvas.evaluate((node) => {
    const ctx = (node as HTMLCanvasElement).getContext("2d")!;
    const clear = ctx.clearRect.bind(ctx);
    let frames = 0;
    ctx.clearRect = (...args) => {
      node.setAttribute("data-frames", String(++frames));
      clear(...args);
    };
  });
  await page.clock.runFor(1800);
  const hasPixels = () =>
    canvas.evaluate((node) => {
      const c = node as HTMLCanvasElement;
      const data = c
        .getContext("2d")!
        .getImageData(0, 0, c.width, c.height).data;
      return new Uint32Array(data.buffer).some((value) => value !== 0);
    });
  for (let i = 0; i < 3; i++) {
    expect(await hasPixels()).toBeTruthy();
    await page.clock.fastForward(8000);
  }
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      value: true,
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  const frames = Number(await canvas.getAttribute("data-frames"));
  await page.clock.runFor(500);
  expect(Number(await canvas.getAttribute("data-frames"))).toEqual(frames);
  await page.evaluate(() => {
    Reflect.deleteProperty(document, "hidden");
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.clock.runFor(160);
  expect(Number(await canvas.getAttribute("data-frames")) - frames).toEqual(10);
  await page.clock.resume();
  await page.getByRole("button", { name: "Pause fireworks" }).click();
  await expect(canvas).toHaveCount(0);
  await page.getByRole("button", { name: "Resume fireworks" }).click();
  await expect(canvas).toHaveCount(1);
  await page.locator('main a[href="/projects"]').first().click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(canvas).toHaveCount(0);
  await page.locator("aside .brand").click();
  await expect(canvas).toHaveCount(1);
  await expect(page.locator(".opening")).toBeHidden();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(canvas).toHaveCount(0);
  await expect(page.locator(".rocket-toggle")).toHaveCount(0);
});

test("Colombo midnight starts and ends the effect on an open homepage", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-12-31T18:29:30Z") });
  await page.clock.pauseAt(new Date("2026-12-31T18:29:55Z"));
  await page.goto("/");
  await page.clock.runFor(3400);
  const canvas = page.locator(".quiet-rockets");
  await expect(canvas).toHaveCount(0);
  await page.clock.runFor(1650);
  await expect(canvas).toHaveCount(1);
  await page.clock.fastForward(4 * 86400000 - 100);
  await expect(canvas).toHaveCount(1);
  await page.clock.runFor(100);
  await expect(canvas).toHaveCount(0);
  await expect(page.locator(".rocket-toggle")).toHaveCount(0);
});
