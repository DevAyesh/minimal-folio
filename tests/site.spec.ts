import { test, expect } from "@playwright/test";
test("tour, keyboard and typing", async ({ page: p }) => {
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.goto("/");
  await p.getByText("Show me around").click();
  for (let i = 0; i < 4; i++)
    await p.getByText("Next", { exact: true }).click();
  await p.getByText("Previous").click();
  await p.getByText("Next", { exact: true }).click();
  await p.getByText("Finish").click();
  await p.reload();
  await p.keyboard.press("Control+k");
  await expect(p.getByRole("combobox")).toBeFocused();
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("Enter");
  await expect(p).toHaveURL(/projects$/);
  await p.locator("article h2 a").first().click();
  await expect(p).toHaveURL(/popcorn$/);
  await p.goBack();
  await expect(p).toHaveURL(/projects$/);
  await p.goForward();
  await expect(p).toHaveURL(/popcorn$/);
  await p.keyboard.press("Alt+j");
  const input = p.getByRole("textbox");
  await input.fill("m");
  await expect(p.locator(".wrong")).toHaveCount(1);
  await p.getByText("Restart").click();
  await input.fill(await p.locator(".passage").innerText());
  await expect(p.getByText(/100% accuracy/)).toBeVisible();
  await p.getByText("Try again").click();
  await p.keyboard.press("Escape");
  await expect(p.getByRole("dialog")).toHaveCount(0);
  expect(errors).toEqual([]);
});
test("responsive shell and themes", async ({ page: p }) => {
  await p.goto("/");
  await p.getByText("No thanks").click();
  await p.getByLabel("dark theme", { exact: true }).click();
  await p.reload();
  await expect(p.locator("html")).toHaveAttribute("data-theme", "dark");
  for (const width of [2048, 1440, 1024, 768, 720, 390, 360, 320]) {
    await p.setViewportSize({ width, height: 800 });
    expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(
      width,
    );
  }
  await p.getByLabel("Open menu").click();
  await p.getByRole("link", { name: "Stack" }).click();
  await expect(p).toHaveURL(/stack$/);
  await p.reload();
  await expect(p.getByRole("heading", { level: 1 })).toHaveText("stack");
});
test("copy and failure feedback", async ({ page: p }) => {
  await p.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          document.body.dataset.copied = text;
        },
      },
    }),
  );
  await p.goto("/contact");
  const copy = p.locator("main .copy");
  await copy.click();
  await expect(copy).toContainText("Copied");
  expect(await p.locator("body").getAttribute("data-copied")).toBe(
    (
      await p.locator('main a[href^="mailto"]').first().getAttribute("href")
    )?.slice(7),
  );
  await expect(copy).toHaveText("");
  await p.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  await copy.click();
  await expect(copy).toContainText("failed");
});
test("routes, images and 404", async ({ page: p }) => {
  for (const path of [
    "projects",
    "projects/reviewpilot",
    "projects/popcorn",
    "projects/app-struct",
    "projects/neuroscope",
    "education",
    "experience",
    "certifications",
    "blog",
    "recommendations",
    "contact",
    "stack",
  ]) {
    expect((await p.goto("/" + path))?.status()).toBe(200);
    if (
      [
        "projects/reviewpilot",
        "projects/app-struct",
        "projects/neuroscope",
      ].includes(path)
    ) {
      await p.getByLabel("Enlarge screenshot").click();
      await expect(p.locator("dialog img")).toBeVisible();
      await p.keyboard.press("Escape");
    }
    await expect
      .poll(() =>
        p.evaluate(() =>
          Array.from(document.images).every((img) => img.naturalWidth > 0),
        ),
      )
      .toBe(true);
  }
  for (const path of [
    "/missing",
    "/blog/missing",
    "/projects/missing",
    "/projects/dead-zone",
  ]) {
    await p.goto(path);
    await expect(p.getByText(/404 —/)).toBeVisible();
  }
});

test("palette filters actions, preserves input and restores focus", async ({
  page,
}) => {
  await page.goto("/projects");
  const trigger = page.getByRole("button", { name: /quick search/i });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const input = page.getByRole("combobox");
  await input.fill("ReviewPilot");
  await expect(page.getByRole("option")).toHaveCount(1);
  await page.keyboard.press("Alt+j");
  await expect(input).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("featured projects match the Linux fork and live demos", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByText("No thanks").click();
  const projects = page.locator("#projects");
  await expect(projects.locator("h3")).toHaveText([
    "Popcorn",
    "AppStruct",
    "NeuroScope",
    "ReviewPilot",
  ]);
  await expect(projects.getByText("Linux port", { exact: true })).toBeVisible();
  await expect(projects.locator("a[href*='Popcorn']")).toHaveAttribute(
    "href",
    "https://github.com/DevAyesh/Popcorn/tree/feature/linux-support",
  );
  for (const url of [
    "https://app-struct.vercel.app/",
    "https://neuroscope-omega.vercel.app/",
  ]) {
    await expect(projects.locator('a[href="' + url + '"]')).toHaveText("demo");
  }
  await page.setViewportSize({ width: 360, height: 800 });
  for (const path of [
    "/",
    "/projects",
    "/projects/app-struct",
    "/projects/neuroscope",
    "/projects/popcorn",
    "/stack",
  ]) {
    if (path !== "/") await page.goto(path);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(360);
    await expect(page.locator("main")).not.toContainText("Deadzone");
  }
  expect((await page.goto("/projects/dead-zone"))?.status()).toBe(404);
});

test("theme reveal works on desktop and mobile and respects reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({
    colorScheme: "light",
    reducedMotion: "no-preference",
  });
  await page.goto("/projects");
  await page.evaluate(() => {
    const root = document.documentElement;
    document.addEventListener("animationstart", (event) => {
      if (event.animationName === "theme-reveal") {
        root.dataset.reveals = String(Number(root.dataset.reveals || 0) + 1);
      }
    });
  });
  const root = page.locator("html");
  const supported = await page.evaluate(
    () => typeof document.startViewTransition === "function",
  );
  const toggle = async (theme: string, count: number) => {
    await page
      .getByRole("button", { name: theme + " theme", exact: true })
      .click();
    await expect(root).toHaveAttribute("data-theme", theme);
    if (supported)
      await expect(root).toHaveAttribute("data-reveals", String(count));
    await expect
      .poll(() =>
        root.evaluate((el) => el.style.getPropertyValue("--theme-origin")),
      )
      .toBe("");
  };
  await toggle("dark", 1);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByLabel("Open menu").click();
  await toggle("light", 2);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await toggle("dark", 2);
});

test("external links and search open separate tabs", async ({
  page,
  context,
}) => {
  await context.route(/^https:/, (route) =>
    route.fulfill({ contentType: "text/html", body: "External destination" }),
  );
  await page.goto("/");
  await page.getByText("No thanks").click();
  for (const path of ["/", "/projects", "/projects/app-struct", "/contact"]) {
    if (path !== "/") await page.goto(path);
    const invalid = await page
      .locator("a")
      .evaluateAll((links: HTMLAnchorElement[]) =>
        links
          .filter((link) =>
            link.origin !== location.origin && link.protocol === "https:"
              ? link.target !== "_blank" || !link.relList.contains("noopener")
              : link.target === "_blank",
          )
          .map((link) => link.href),
      );
    expect(invalid).toEqual([]);
  }
  const previous = page.url();
  const popup = context.waitForEvent("page");
  await page.locator('main a[href*="linkedin"]').click();
  const profile = await popup;
  await expect(profile).toHaveURL(/linkedin\.com/);
  expect(await profile.evaluate(() => window.opener === null)).toBe(true);
  await profile.close();
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("Open GitHub");
  const next = context.waitForEvent("page");
  await page.keyboard.press("Enter");
  const github = await next;
  await expect(github).toHaveURL("https://github.com/DevAyesh");
  await github.close();
  await expect(page).toHaveURL(previous);
});

test("saved theme hydrates with exactly one pressed button", async ({
  page,
}) => {
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (/hydrat|server rendered HTML/i.test(message.text()))
      warnings.push(message.text());
  });
  page.on("pageerror", (error) => warnings.push(error.message));
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await page.getByText("No thanks").click();
  for (const preference of ["dark", "light", "system"]) {
    await page.getByRole("button", { name: preference + " theme" }).click();
    await page.reload();
    const pressed = page.locator('aside .themes [aria-pressed="true"]');
    await expect(pressed).toHaveCount(1);
    await expect(pressed).toHaveAttribute("aria-label", preference + " theme");
    await expect(page.locator("html")).toHaveAttribute(
      "data-theme",
      preference === "light" ? "light" : "dark",
    );
  }
  expect(warnings).toEqual([]);
});

test("mobile header switches themes without opening navigation", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  await page.getByText("No thanks").click();
  const toggle = page.getByRole("button", {
    name: "Toggle light and dark mode",
  });
  const root = page.locator("html");
  await expect(toggle).toBeVisible();
  await expect(toggle.locator("svg:visible")).toHaveCount(1);
  await toggle.click();
  await expect(root).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(toggle.locator("svg:visible")).toHaveCount(1);
  await page.setViewportSize({ width: 390, height: 844 });
  await toggle.click();
  await expect(root).toHaveAttribute("data-theme", "light");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByLabel("Open menu").click();
  await expect(
    page.getByRole("button", { name: "system theme" }),
  ).toBeVisible();
});

test("blog links and personal stack", async ({ page }) => {
  await page.goto("/");
  await page.getByText("No thanks").click();
  await expect(page.locator("#blog")).toHaveCount(0);
  await expect(page.locator("#stack")).toContainText("Python");
  await page.getByRole("link", { name: "Blog" }).click();
  await expect(page).toHaveURL(/\/blog$/);
  await expect(
    page.locator(
      '.writing article a[href^="https://medium.com/@amnlkk2001/"][target="_blank"]',
    ),
  ).toHaveCount(4);
  await expect(page.locator(".writing time").first()).toHaveAttribute(
    "datetime",
    "2026-03-16",
  );
  await page.setViewportSize({ width: 320, height: 720 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await page.getByLabel("Open menu").click();
  await page.getByRole("link", { name: "Stack" }).click();
  await expect(page.locator(".toolbox section")).toHaveCount(6);
  await expect(page.locator(".toolbox a[href^='/projects/']")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});

test("sidebar follows the homepage in both directions", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await page.getByText("No thanks").click();
  const arrow = page.locator("aside .routes [aria-current]");
  await expect(arrow).toHaveText("home");
  await page.evaluate(() =>
    window.scrollTo(
      0,
      document.querySelector("#projects")!.getBoundingClientRect().top - 100,
    ),
  );
  await expect(arrow).toHaveText("projects");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(arrow).toHaveText("Contact");
  await page.evaluate(() => window.scrollBy(0, -135));
  await expect(arrow).toHaveText("education");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(arrow).toHaveText("home");
});
