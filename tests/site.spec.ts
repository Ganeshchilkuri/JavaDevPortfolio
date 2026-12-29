import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { caseStudies } from "../src/content/case-studies";
import { site } from "../src/site.config";

const pages = ["/", ...caseStudies.map(({ slug }) => `/work/${slug}`)];

function collectProblems(page: Page) {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) {
      problems.push(message.text());
    }
  });
  page.on("pageerror", (error) => problems.push(String(error)));
  return problems;
}

const globe = (page: Page) =>
  page.locator("[data-globe]").filter({ visible: true });

test.describe("every page", () => {
  for (const path of pages) {
    test(`${path} loads without console output`, async ({ page }) => {
      const problems = collectProblems(page);
      await page.goto(path, { waitUntil: "networkidle" });
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await page.waitForTimeout(1500);
      expect(problems).toEqual([]);
    });

    test(`${path} has no accessibility violations`, async ({ browser }) => {
      const context = await browser.newContext({ reducedMotion: "reduce" });
      const page = await context.newPage();
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`),
      ).toEqual([]);
      await context.close();
    });

    test(`${path} never scrolls sideways`, async ({ page }) => {
      for (const width of [320, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(path);
        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect(overflow, `${width}px`).toBe(0);
      }
    });
  }

  test("internal links, anchors and files resolve", async ({ page, request }) => {
    const targets = new Set<string>();
    for (const path of pages) {
      await page.goto(path);
      const hrefs = await page
        .locator("a[href]")
        .evaluateAll((links) => links.map((a) => (a as HTMLAnchorElement).href));
      hrefs
        .filter((href) => href.startsWith("http://localhost"))
        .forEach((href) => targets.add(href));
    }
    expect(targets.size).toBeGreaterThan(10);

    for (const target of targets) {
      const { pathname, hash } = new URL(target);
      expect((await request.get(pathname)).status(), target).toBe(200);
      if (!hash) continue;
      await page.goto(pathname);
      await expect(page.locator(`[id="${hash.slice(1)}"]`), target).toHaveCount(1);
    }
  });

  test("unknown addresses get the 404 page", async ({ page }) => {
    const response = await page.goto("/work/does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Return to sender.",
    );
  });
});

test.describe("navigation", () => {
  test("header links scroll to their section and mark it", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    for (const label of ["Skills", "Experience", "Case studies", "Contact"]) {
      await nav.getByRole("link", { name: label }).click();
      await expect(nav.getByRole("link", { name: label })).toHaveAttribute(
        "aria-current",
        "true",
      );
    }
  });

  test("header links work from a case study", async ({ page }) => {
    await page.goto(pages[1]);
    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Contact" })
      .click();
    await expect(page).toHaveURL(/\/#contact$/);
    await expect(
      page.getByRole("heading", { name: "Hiring for a Java role?" }),
    ).toBeInViewport();
  });

  test("case studies are preloaded, so they open without the network", async ({ page, context }) => {
    await page.goto("/");
    const card = page.getByRole("link", { name: caseStudies[1].title });
    await card.scrollIntoViewIfNeeded();
    await page.waitForLoadState("networkidle");
    await context.setOffline(true);
    await card.click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      caseStudies[1].title,
    );
  });

  test("the phone menu opens, closes with Escape and navigates", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const open = page.getByRole("button", { name: "Open menu" });
    const menu = page.getByRole("dialog");

    await open.click();
    await expect(menu).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(open).toBeFocused();

    await open.click();
    await menu.getByRole("link", { name: "Experience" }).click();
    await expect(menu).toBeHidden();
    await expect(
      page.getByRole("heading", { name: "Experience", exact: true }),
    ).toBeInViewport();
  });

  test("the first Tab reaches the skip link", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
  });

  test("contents links on a case study reach the visible page", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(pages[1]);
    await page.getByRole("link", { name: /^Next case study/ }).click();
    await expect(page).toHaveURL(new RegExp(`${pages[2]}$`));
    await page
      .getByRole("navigation", { name: "On this page" })
      .getByRole("link", { name: "Architecture" })
      .click();
    await expect(
      page.getByRole("heading", { name: "Architecture" }),
    ).toBeInViewport();
  });
});

test.describe("hero globe", () => {
  test("stays static and loads no 3D code with reduced motion", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    await expect(globe(page)).toHaveAttribute("data-globe", "still");
    await expect(page.locator("canvas")).toHaveCount(0);
    await context.close();
  });

  test("stays static when WebGL is unavailable", async ({ page }) => {
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    const problems = collectProblems(page);
    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    await expect(globe(page)).toHaveAttribute("data-globe", "still");
    expect(problems).toEqual([]);
  });

  test("pauses off screen and comes back after navigating", async ({ page }) => {
    await page.goto("/");
    const hasGpu = await page.evaluate(
      () =>
        document
          .createElement("canvas")
          .getContext("webgl2", { failIfMajorPerformanceCaveat: true }) !== null,
    );
    test.skip(!hasGpu, "This machine has no hardware WebGL");

    await expect(globe(page)).toHaveAttribute("data-globe", "live");
    await expect(globe(page)).toHaveAttribute("data-rendering", "true");

    await page.locator("#contact").scrollIntoViewIfNeeded();
    await expect(globe(page)).toHaveAttribute("data-rendering", "false");

    await page.locator("#work").getByRole("link").first().click();
    await expect(page).toHaveURL(/\/work\//);
    await page.goBack();
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(globe(page)).toHaveAttribute("data-globe", "live");
    await expect(globe(page)).toHaveAttribute("data-rendering", "true");
    await expect(page.locator("canvas")).toHaveCount(1);
  });
});

test.describe("contact form", () => {
  const form = (page: Page) => page.locator("#contact form");

  async function fill(page: Page) {
    await page.getByLabel("Your name").fill("Asha Rao");
    await page.getByLabel("Email", { exact: true }).fill("asha@example.com");
    await page.getByLabel("Message").fill("We have a Spring Boot role open.");
  }

  test("explains what is missing and moves focus there", async ({ page }) => {
    await page.goto("/");
    await form(page).getByRole("button").click();
    await expect(page.getByText("Add your name.")).toBeVisible();
    await expect(page.getByLabel("Your name")).toBeFocused();

    await fill(page);
    await page.getByLabel("Email", { exact: true }).fill("asha@example");
    await form(page).getByRole("button").click();
    await expect(page.getByLabel("Email", { exact: true })).toBeFocused();
    await expect(page.getByLabel("Email", { exact: true })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  test("hands over to the email app when no key is set", async ({ page }) => {
    test.skip(site.web3formsKey !== "", "Built with a Web3Forms key");
    const client = await page.context().newCDPSession(page);
    await client.send("Page.enable");
    const requested = new Promise<string>((resolve) =>
      client.on("Page.frameRequestedNavigation", ({ url }) => resolve(url)),
    );
    await page.goto("/");
    await fill(page);
    await form(page).getByRole("button").click();

    const url = new URL(await requested);
    expect(url.protocol).toBe("mailto:");
    expect(url.pathname).toBe(site.email);
    expect(url.searchParams.get("body")).toContain("We have a Spring Boot role open.");
    await expect(form(page).getByRole("status")).toContainText("It isn’t sent until");
  });

  test("reports success only when the service confirms it", async ({ page }) => {
    test.skip(site.web3formsKey === "", "Built without a Web3Forms key");
    const replies = [
      { status: 200, body: { success: false } },
      { status: 429, body: { success: false } },
      { status: 200, body: { success: true } },
    ];
    let sent: Record<string, unknown> = {};
    await page.route("https://api.web3forms.com/submit", (route) => {
      sent = route.request().postDataJSON();
      const reply = replies.shift();
      return route.fulfill({ status: reply?.status, json: reply?.body });
    });

    await page.goto("/");
    await fill(page);
    const send = form(page).getByRole("button");
    const status = form(page).getByRole("status");

    for (let failure = 0; failure < 2; failure++) {
      await send.click();
      await expect(status).toContainText("didn’t go through");
      await expect(page.getByLabel("Message")).toHaveValue(/Spring Boot role/);
    }
    await send.click();
    await expect(status).toContainText("I’ll reply to asha@example.com");
    await expect(page.getByLabel("Message")).toHaveValue("");
    expect(sent).toMatchObject({
      access_key: site.web3formsKey,
      email: "asha@example.com",
      botcheck: false,
    });
  });
});

test.describe("GitHub section", () => {
  test("is absent, with no dead links, when no username is set", async ({ page }) => {
    test.skip(site.githubUsername !== "", "Built with a GitHub username");
    await page.goto("/");
    await expect(page.locator("#github")).toHaveCount(0);
    await expect(page.locator('a[href*="github.com"]')).toHaveCount(0);
  });

  test("lists real repositories, and survives errors", async ({ page }) => {
    test.skip(site.githubUsername === "", "Built without a GitHub username");
    const repository = {
      id: 1,
      name: "jobhunt",
      html_url: "https://github.com/example/jobhunt",
      description: "Job pipeline",
      language: "Python",
      stargazers_count: 0,
      pushed_at: "2026-12-20T00:00:00Z",
      fork: false,
      archived: false,
    };
    const section = page.locator("#github");
    let reply: { status: number; json: unknown } = {
      status: 200,
      json: [repository, { ...repository, id: 2, name: "a-fork", fork: true }],
    };
    await page.route("https://api.github.com/**", (route) => route.fulfill(reply));

    await page.goto("/#github");
    await expect(section.getByRole("listitem")).toHaveCount(1);
    await expect(section).toContainText("Updated Dec 2026");
    await expect(section).not.toContainText("Stars");

    reply = { status: 403, json: { message: "rate limited" } };
    await page.reload();
    await expect(section.getByRole("status")).toContainText("isn’t answering");
    await expect(
      section.getByRole("link", { name: "View GitHub profile" }),
    ).toBeVisible();

    reply = { status: 200, json: [] };
    await page.reload();
    await expect(section.getByRole("status")).toContainText("No public repositories");
  });
});

test("the resume downloads with a readable name and can be previewed", async ({ page }) => {
  await page.goto("/");
  const section = page.locator("#resume");
  const download = page.waitForEvent("download");
  await section.getByRole("link", { name: /Download resume/ }).click();
  expect((await download).suggestedFilename()).toBe(site.resumeFileName);

  const canPreview = await page.evaluate(() => navigator.pdfViewerEnabled);
  if (!canPreview) {
    await expect(section.getByRole("link", { name: "Open in a new tab" })).toBeVisible();
    return;
  }
  await section.getByRole("button", { name: "Preview here" }).click();
  await expect(section.locator("iframe")).toBeVisible();
  await section.getByRole("button", { name: "Close preview" }).click();
  await expect(section.locator("iframe")).toHaveCount(0);
});

test("the retry simulator replays with the chosen settings", async ({ page }) => {
  await page.goto("/work/resilient-webhook-platform");
  const rows = page.getByRole("table", { name: "Delivery attempts" }).locator("tbody tr");
  await expect(rows).toHaveCount(5);

  await page.getByRole("radio", { name: /^429/ }).check({ force: true });
  await page.getByRole("slider").fill("2");
  await page.getByRole("button", { name: "Send the message" }).click();
  await expect(rows).toHaveCount(3);
  await expect(rows.first()).toContainText("Retry in 4.0 s");
  await expect(rows.last()).toContainText("Delivered");

  await page.getByRole("radio", { name: /^400/ }).check({ force: true });
  await page.getByRole("button", { name: "Send the message" }).click();
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText("Moved to dead letters");
});

test("the footer fox delivers", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Send the courier fox" }).click();
  await expect(page.getByText("200 OK, delivered")).toBeVisible();
});
