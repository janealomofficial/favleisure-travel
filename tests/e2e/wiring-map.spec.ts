import { test, expect } from "@playwright/test";

test.describe("Tripora Interaction Wiring Map", () => {
  test("Global navigation, footer, and no horizontal overflow", async ({ page, viewport }) => {
    const isDesktopNav = (viewport?.width ?? 1440) >= 1024;
    for (const route of ["/", "/destinations", "/tours", "/about", "/blog", "/contact"]) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
      expect(scrollWidth, `Horizontal overflow on ${route} at ${viewport?.width}px`).toBeLessThanOrEqual(clientWidth);
    }

    await page.goto("/", { waitUntil: "domcontentloaded" });
    if (!isDesktopNav) {
      await page.evaluate(() => window.scrollTo(0, 400));
      await page.getByRole("button", { name: /open navigation menu/i }).click();
      const mobileDialog = page.getByRole("dialog", { name: /mobile navigation/i });
      await expect(mobileDialog).toBeVisible();
      const box = await mobileDialog.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(700);
      await page.keyboard.press("Escape");
      await expect(mobileDialog).toBeHidden();
    } else {
      await page.getByRole("link", { name: "Destinations" }).first().click();
      await expect(page).toHaveURL(/\/destinations/);
      await page.getByRole("link", { name: "Tours" }).first().click();
      await expect(page).toHaveURL(/\/tours/);
      await page.getByRole("link", { name: "About" }).first().click();
      await expect(page).toHaveURL(/\/about/);
      await page.getByRole("link", { name: "Blog" }).first().click();
      await expect(page).toHaveURL(/\/blog/);
      await page.locator("header").getByRole("link", { name: "Plan your trip" }).click();
      await expect(page).toHaveURL(/\/contact/, { timeout: 10000 });
    }
  });

  test("Home interactive elements: hero slider, moments snapshot, marquee pause", async ({ page }) => {
    await page.goto("/", { waitUntil: "load" });

    // Hero slider controls
    await page.getByRole("button", { name: /next slide/i }).click();
    await page.getByRole("button", { name: /pause slideshow/i }).click();
    await expect(page.getByRole("button", { name: /resume slideshow/i })).toBeVisible();

    // Moments snapshot
    const momentsBtn = page.getByRole("button", {
      name: /click to catch a travel moment snapshot/i,
    });
    await momentsBtn.scrollIntoViewIfNeeded();
    await momentsBtn.click();
    await expect(page.getByRole("button", { name: /download/i }).first()).toBeVisible();

    // Review marquee pause
    const pauseReviews = page.getByRole("button", { name: /pause reviews/i });
    await pauseReviews.scrollIntoViewIfNeeded();
    await pauseReviews.click();
    await expect(page.getByRole("button", { name: /resume reviews/i })).toBeVisible();
  });

  test("Destinations search, region filter, detail gallery lightbox, and CTA prefill", async ({ page }) => {
    await page.goto("/destinations", { waitUntil: "domcontentloaded" });
    await page.getByPlaceholder(/search destinations/i).fill("Santorini");
    await expect(page.getByRole("link", { name: /santorini/i }).first()).toBeVisible();
    await page.getByRole("link", { name: /santorini/i }).first().click();
    await expect(page).toHaveURL(/\/destinations\/santorini/);

    // Gallery lightbox
    const galleryBtn = page.locator("section button img").first();
    if (await galleryBtn.count()) {
      await galleryBtn.click();
      await expect(page.getByRole("dialog", { name: /image gallery lightbox/i })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog", { name: /image gallery lightbox/i })).toBeHidden();
    }

    // CTA prefill
    await page.getByRole("link", { name: /plan a trip to/i }).click();
    await expect(page).toHaveURL(/\/contact\?destination=santorini/, { timeout: 10000 });
  });

  test("Tours page filters, URL sync, detail itinerary & booking modal", async ({ page, viewport }) => {
    await page.goto("/tours", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1, name: /small-group tours/i })).toBeVisible();

    if ((viewport?.width ?? 1440) >= 640) {
      await page.getByRole("button", { name: "Adventure" }).click();
      await expect(page).toHaveURL(/category=Adventure/);
      await page.getByRole("button", { name: /reset filters/i }).click();
      await expect(page).not.toHaveURL(/category=/);
    }

    await page.getByRole("link", { name: /aegean caldera/i }).first().click();
    await expect(page).toHaveURL(/\/tours\/aegean-caldera-sailing-week/);

    // Open & close booking modal
    await page.getByRole("button", { name: /book this tour/i }).first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("Blog listing, category filter, search, and article page TOC", async ({ page }) => {
    await page.goto("/blog", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Slow Travel" }).click();
    await expect(page).toHaveURL(/category=slow-travel/);

    await page.getByRole("link", { name: /why six nights in one place/i }).first().click();
    await expect(page).toHaveURL(/\/blog\/why-six-nights-in-one-place-beats-four-countries/);
    await expect(page.getByText(/in this article/i)).toBeVisible();
  });

  test("Contact form validation", async ({ page }) => {
    await page.goto("/contact", { waitUntil: "load" });
    await page.getByRole("button", { name: /send trip inquiry/i }).click();
    await expect(page.getByText(/valid email/i)).toBeVisible();
  });

  test("Admin routes redirect unauthenticated users to /login and invalid login errors", async ({ page }) => {
    await page.goto("/admin", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("heading", { name: /staff sign in/i })).toBeVisible();

    await page.getByLabel(/email/i).fill("wrong@example.com");
    await page.getByLabel(/password/i).fill("wrongpass");
    await page.getByRole("button", { name: /sign in to cms/i }).click();
    await expect(page.getByRole("alert")).toBeVisible();
  });

  test("Newsletter validation in footer", async ({ page }) => {
    await page.goto("/", { waitUntil: "load" });
    const subscribeBtn = page.getByRole("button", { name: /subscribe/i });
    await subscribeBtn.scrollIntoViewIfNeeded();
    await subscribeBtn.click();
    await expect(page.getByText(/valid email address/i)).toBeVisible();
  });
});
