import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "no-preference" });
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("tour-v1", "done"));
  // Mock only the calendar. Playwright's clock also replaces Navigation
  // Timing, which the intro needs to distinguish refresh from navigation.
  await page.addInitScript(() => {
    const instant = Date.parse(
      localStorage.getItem("intro-test-date") ?? "2026-12-29T12:00:00Z",
    );
    window.Date = new Proxy(Date, {
      construct(target, args) {
        return Reflect.construct(target, args.length ? args : [instant]);
      },
    });
  });
});

test("Skip, session keys, and direct greeting to home", async ({ page }) => {
  const intro = page.getByRole("dialog", { name: "Portfolio intro" });
  await page.goto("/");
  await intro.getByRole("button", { name: "Skip intro" }).click();
  await expect(intro).toBeHidden();
  await page.reload();
  await expect(intro).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(intro).toBeHidden();
  await page.evaluate(() =>
    localStorage.setItem("intro-test-date", "2027-01-02T12:00:00Z"),
  );
  await page.reload();
  await expect(intro).toBeVisible();
  await expect(page.locator(".greeting")).toHaveCSS("opacity", "1");
  await expect(page.locator(".intensity")).toHaveCSS("opacity", "0");
  const remaining = await page.evaluate(
    () =>
      new Promise<boolean>((resolve) => {
        const dialog = document.querySelector(
          "dialog.opening",
        ) as HTMLDialogElement;
        const greeting = document.querySelector(".greeting")!;
        function check() {
          if (!dialog.open) return resolve(true);
          if (getComputedStyle(greeting).opacity !== "1") return resolve(false);
          requestAnimationFrame(check);
        }
        check();
      }),
  );
  expect(remaining).toBe(true);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Ayesh Madhuranga",
  );
  expect(
    await page.evaluate(() =>
      Object.keys(sessionStorage)
        .filter((key) => key.startsWith("portfolio-intro:"))
        .sort(),
    ),
  ).toEqual(["portfolio-intro:newyear", "portfolio-intro:standard"]);
  await page.reload();
  await expect(intro).toBeVisible();
  await expect(page.locator(".greeting")).toHaveCSS("opacity", "1");
});

test("blocked storage still allows Escape and no internal replay", async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw new DOMException("blocked", "SecurityError");
      },
    }),
  );
  await page.goto("/");
  const intro = page.locator(".opening");
  await expect(intro).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(intro).toBeHidden();
  await page.locator('main a[href="/projects"]').first().click();
  await expect(page).toHaveURL(/\/projects$/);
  await page.goBack();
  await expect(page.locator(".home")).toBeVisible();
  await expect(intro).toBeHidden();
});

test("motion changes and click close the intro", async ({ page }) => {
  await page.goto("/");
  const intro = page.locator(".opening");
  await expect(intro).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(intro).toBeHidden();
  await page.evaluate(() =>
    sessionStorage.removeItem("portfolio-intro:standard"),
  );
  await page.reload();
  await expect(intro).toBeHidden();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.reload();
  await intro.locator("canvas").click({ position: { x: 30, y: 30 } });
  await expect(intro).toBeHidden();
});

test("starting on another route never arms the intro", async ({ page }) => {
  await page.goto("/projects");
  await page.locator("aside .brand").click();
  await expect(page.locator(".home")).toBeVisible();
  await expect(page.locator(".opening")).toBeHidden();
  expect(
    await page.evaluate(() =>
      sessionStorage.getItem("portfolio-intro:standard"),
    ),
  ).toBeNull();
});

test("canvas failure leaves the homepage available", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: () => null,
    }),
  );
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveAttribute("data-opening", /.+/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Ayesh Madhuranga",
  );
});

test("visibility events after skip cannot restart the renderer", async ({
  page,
}) => {
  await page.goto("/");
  const intro = page.locator(".opening");
  await expect(intro).toBeVisible();
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", {
      value: true,
      configurable: true,
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.keyboard.press("Escape");
  await expect(intro).toBeHidden();
  const ended = await page.evaluate(async () => {
    const dialog = document.querySelector(".opening")!;
    const mutations: MutationRecord[] = [];
    const observer = new MutationObserver((records) =>
      mutations.push(...records),
    );
    observer.observe(dialog, { attributes: true, subtree: true });
    Reflect.deleteProperty(document, "hidden");
    document.dispatchEvent(new Event("visibilitychange"));
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
    observer.disconnect();
    return mutations.length === 0;
  });
  expect(ended).toBe(true);
});

test("homepage hydrates when the server renders a route-neutral shell", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  // Reproduce the deployed HTML when the server doesn't see "/" as the path.
  await page.route("/", async (route) => {
    const response = await route.fetch();
    const body = (await response.text())
      .replace(' aria-current="location"', "")
      .replace(/<\/header>.*?<main /s, "</header><main ");
    await route.fulfill({ response, body });
  });
  await page.goto("/");
  await expect(page.locator('aside a[aria-current="location"]')).toHaveText(
    "home",
  );
  expect(errors).toEqual([]);
  await expect(
    page.getByRole("dialog", { name: "Portfolio intro" }),
  ).toBeVisible();
});
