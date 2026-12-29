import { expect, test } from "@playwright/test";

test("home links to separate About, Skills and Certificates pages", async ({ page }) => {
  await page.goto("/");
  const main = page.getByRole("main");
  const featured = main.getByRole("button", { name: "View project: HITOVEST" });
  await featured.click();
  await expect(page.getByRole("dialog", { name: "HITOVEST" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(featured).toBeFocused();

  const education = main.getByRole("region", { name: "Education" });
  const automation = main.getByRole("heading", { name: "Automation" });
  const certificates = main.getByRole("button", { name: /View certificate:/ });

  await main.getByRole("link", { name: /About me/ }).click();
  await expect(education).toBeVisible();
  await expect(automation).toHaveCount(0);
  await expect(certificates).toHaveCount(0);
  await page.goBack();

  await main.getByRole("link", { name: /Tools I work with/ }).click();
  await expect(page).toHaveURL(/#skills$/);
  await expect(page.getByRole("main", { name: "Skills" })).toBeFocused();
  await expect(automation).toBeVisible();
  await expect(education).toHaveCount(0);
  await expect(certificates).toHaveCount(0);
  await page.goBack();

  await main.getByRole("link", { name: /Certificates/ }).click();
  await expect(page).toHaveURL(/#certificates$/);
  await page.reload();
  await expect(main.getByRole("heading", { level: 1, name: "Certificates" })).toBeInViewport();
  await expect(certificates).toHaveCount(7);
  await expect(education).toHaveCount(0);
  await expect(automation).toHaveCount(0);
});

test("skip link preserves the About route and focuses its content", async ({ page }) => {
  await page.goto("/#about");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await skip.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main", { name: "About" })).toBeFocused();
  await expect(page).toHaveURL(/#about$/);
  await page.reload();
  await expect(page.getByRole("heading", { name: "About me" })).toBeVisible();
});

test.describe("Mobile navigation", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("visitors can switch sections from the first viewport", async ({ page }) => {
    await page.goto("/#portfolio");
    const sections = page.getByRole("navigation", { name: "Sections", exact: true });
    await expect(sections).toBeInViewport({ ratio: 1 });
    await expect(sections.getByRole("link", { name: "Projects", exact: true })).toHaveAttribute("aria-current", "page");

    for (const { name, hash, heading } of [
      { name: "About", hash: "#about", heading: "About me" },
      { name: "Skills", hash: "#skills", heading: "Skills" },
      { name: "Certificates", hash: "#certificates", heading: "Certificates" },
      { name: "Contact", hash: "#contact", heading: "Contact" },
      { name: "Home", hash: "#home", heading: /I build web apps/ },
      { name: "Projects", hash: "#portfolio", heading: "Projects" },
    ]) {
      const link = sections.getByRole("link", { name, exact: true });
      await expect(link).toBeInViewport({ ratio: 1 });
      await expect(link).toHaveAttribute("href", hash);
      await link.tap();
      await expect(page).toHaveURL(new RegExp(`${hash}$`));
      await expect(page.getByRole("heading", { name: heading, level: 1 })).toBeVisible();
      await expect(link).toHaveAttribute("aria-current", "page");
    }

    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(sections).toBeVisible();
  });
});

test("project filtering and keyboard tabs preserve dialog focus", async ({ page }) => {
  await page.goto("/#portfolio");
  const filters = page.getByRole("group", { name: "Filter projects" });
  const web = filters.getByRole("button", { name: /^Web/ });
  await web.click();
  await expect(web).toHaveAttribute("aria-pressed", "true");
  const choices = page.getByRole("group", { name: "Choose a project" });
  await expect(choices.getByRole("button", { name: /Excel Arranger/ })).toHaveCount(0);
  const preview = page.getByRole("article", { name: "SkillDis" });
  await expect(preview.getByRole("heading", { name: "SkillDis" })).toBeVisible();
  const trigger = preview.getByRole("button", { name: "View project: SkillDis" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "SkillDis" });
  await expect(dialog).toBeVisible();
  const overview = dialog.getByRole("tab", { name: "Overview" });
  await overview.focus();
  await page.keyboard.press("ArrowRight");
  const details = dialog.getByRole("tab", { name: "Details & links" });
  await expect(details).toBeFocused();
  await expect(details).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("ERSM shows its sample gallery, Windows beta and source under Systems", async ({ page }) => {
  const title = "Elden Ring Save Manager (ERSM)";
  const repo = "https://github.com/jaesmade/elden-ring-save-manager";
  const download = repo + "/releases/download/v0.4.0-beta.1/ERSM.exe";
  await page.goto("/#portfolio");
  await page.getByRole("button", { name: /^Systems/ }).click();
  await page.getByLabel("Technology", { exact: true }).selectOption("C#");
  await page.getByRole("searchbox").fill("ersm");
  const card = page.getByRole("article", { name: title });
  await expect(card.getByRole("link", { name: /Windows x64 beta/ })).toHaveAttribute("href", download);
  await expect(card.getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", repo);
  await card.getByRole("button", { name: "View project: " + title }).click();
  await expect(page).toHaveURL(/#portfolio\/ersm$/);
  const dialog = page.getByRole("dialog", { name: title });
  const gallery = dialog.getByRole("region", { name: title + " screenshots" });
  for (const [index, file] of ["01-roster", "02-attributes", "03-spirits", "04-map", "05-review"].entries()) {
    if (index) await gallery.getByRole("button", { name: "Next screenshot" }).click();
    const image = gallery.getByRole("img");
    await expect(image).toHaveJSProperty("src", new URL(`projects/ersm/${file}.webp`, page.url()).href);
    await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  await dialog.getByRole("tab", { name: "Details & links" }).click();
  await expect(dialog.getByRole("link", { name: /Windows x64 beta/ })).toHaveAttribute("href", download);
  await expect(dialog.getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", repo);
});

test("ViPlex Wrapper appears under Systems with its editor gallery and source", async ({ page }) => {
  const repo = "https://github.com/jaesmade/viplex-wrapper";
  await page.goto("/#portfolio");
  await page.getByRole("button", { name: /^Systems/ }).click();
  await page.getByLabel("Technology", { exact: true }).selectOption("C#");
  const card = page.getByRole("article", { name: "ViPlex Wrapper" });
  await expect(card.getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", repo);
  await card.getByRole("button", { name: "View project: ViPlex Wrapper" }).click();
  await expect(page).toHaveURL(/#portfolio\/viplex-wrapper$/);
  const dialog = page.getByRole("dialog", { name: "ViPlex Wrapper" });
  const gallery = dialog.getByRole("region", { name: "ViPlex Wrapper screenshots" });
  for (const [index, file] of ["01-editor", "02-playback", "03-export"].entries()) {
    if (index) await gallery.getByRole("button", { name: "Next screenshot" }).click();
    const image = gallery.getByRole("img");
    await expect(image).toHaveJSProperty("src", new URL(`projects/viplex-wrapper/${file}.webp`, page.url()).href);
    await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  await dialog.getByRole("tab", { name: "Details & links" }).click();
  await expect(dialog.getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", repo);
});

test("Excel Arranger shows its app icon and Windows download in both project views", async ({ page }) => {
  const downloadUrl = "https://github.com/jaesmade/Python-Excel-Workbook-Separator-Uniter/releases/latest/download/Excel.Arranger.exe";
  const downloadName = "Excel Arranger: Download for Windows";
  const iconPath = /\/excel-arranger-mark\.webp$/;

  await page.goto("/#portfolio");
  const preview = page.getByRole("article", { name: "Excel Arranger" });
  const previewIcon = preview.locator("img.project-brand-icon");
  await expect(previewIcon).toHaveAttribute("src", iconPath);
  await expect.poll(() => previewIcon.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(preview.getByRole("link", { name: downloadName })).toHaveAttribute("href", downloadUrl);
  await preview.getByRole("button", { name: "View project: Excel Arranger" }).click();

  const dialog = page.getByRole("dialog", { name: "Excel Arranger" });
  await expect(dialog.locator("img.project-brand-icon")).toHaveAttribute("src", iconPath);
  await dialog.getByRole("tab", { name: "Details & links" }).click();
  await expect(dialog.getByRole("link", { name: downloadName })).toHaveAttribute("href", downloadUrl);
});

test("keyboard gallery navigation and nested viewer restore focus", async ({ page }) => {
  await page.goto("/#portfolio");
  await page.getByRole("button", { name: "View project: SkillDis" }).click();
  const dialog = page.getByRole("dialog", { name: "SkillDis" });
  const gallery = dialog.getByRole("region", { name: "SkillDis screenshots" });
  await expect(gallery.getByText("Home", { exact: true })).toBeVisible();
  await gallery.focus();
  await page.keyboard.press("ArrowRight");
  await expect(gallery.getByText("Job seeker dashboard", { exact: true })).toBeVisible();
  const enlarge = gallery.getByRole("button", { name: "Enlarge screenshot: SkillDis — Job seeker dashboard" });
  await enlarge.click();
  const viewer = page.getByRole("dialog", { name: "SkillDis — Job seeker dashboard" });
  await expect(viewer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(dialog).toBeVisible();
  await expect(enlarge).toBeFocused();
});

test("project gallery keeps its screenshot position when switching tabs", async ({ page }) => {
  await page.goto("/#portfolio");
  await page.getByRole("button", { name: "View project: SkillDis" }).click();
  const dialog = page.getByRole("dialog", { name: "SkillDis" });
  const gallery = dialog.getByRole("region", { name: "SkillDis screenshots" });
  await gallery.getByRole("button", { name: "Next screenshot" }).click();
  await expect(gallery.getByText("2 / 5")).toBeVisible();

  await dialog.getByRole("tab", { name: "Details & links" }).click();
  await expect(gallery).toBeHidden();
  await dialog.getByRole("tab", { name: "Overview" }).click();
  await expect(gallery.getByText("2 / 5")).toBeVisible();
});

test("theme preference survives reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: "Switch to light theme" })).toBeVisible();
});

test("featured controls wrap in both directions and toggle rotation", async ({ page }) => {
  await page.goto("/");
  const carousel = page.getByRole("region", { name: "Featured project" });
  await carousel.getByRole("button", { name: "Previous project" }).click();
  await expect(carousel.getByRole("heading", { name: "Gaylingua" })).toBeVisible();
  await expect(carousel.getByRole("img", { name: "Project 5 of 5" })).toBeVisible();
  await carousel.getByRole("button", { name: "Next project" }).click();
  await expect(carousel.getByRole("heading", { name: "HITOVEST" })).toBeVisible();
  await carousel.getByRole("button", { name: "Resume automatic project rotation" }).click();
  await carousel.getByRole("button", { name: "Pause automatic project rotation" }).click();
  await expect(carousel.getByRole("button", { name: "Resume automatic project rotation" })).toBeVisible();
});

test("featured screenshot shows loading until a delayed image arrives", async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => { release = resolve; });
  let requested!: () => void;
  const imageRequested = new Promise<void>((resolve) => { requested = resolve; });
  await page.route("**/projects/skilldis/03-pwd-dashboard.webp", async (route) => {
    requested();
    await gate;
    await route.continue();
  });
  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await imageRequested;
    await page.getByRole("button", { name: "Next project" }).click();
    const slide = page.getByRole("group", { name: "SkillDis" });
    await expect(slide.getByText("Loading screenshot…")).toBeVisible();
    release();
    await expect(slide.getByRole("img", { name: "SkillDis PWD job seeker dashboard with job recommendations and accessibility tools" })).toBeVisible();
    await expect(slide.getByText("Loading screenshot…")).toBeHidden();
  } finally {
    release();
  }
});

test("featured screenshot reports failure when image and fallback cannot load", async ({ page }) => {
  await page.route("**/projects/skilldis/03-pwd-dashboard.webp", (route) => route.abort());
  await page.route("**/projects/placeholder.svg", (route) => route.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "Next project" }).click();
  const slide = page.getByRole("group", { name: "SkillDis" });
  await expect(slide.getByText("Screenshot unavailable")).toBeVisible();
});

test("featured screenshot keeps its error visible after the placeholder loads", async ({ page }) => {
  await page.route("**/projects/skilldis/03-pwd-dashboard.webp", (route) => route.abort());
  await page.goto("/");
  await page.getByRole("button", { name: "Next project" }).click();
  const slide = page.getByRole("group", { name: "SkillDis" });
  const placeholder = slide.getByAltText("Image unavailable for SkillDis");
  await expect(placeholder).toHaveAttribute("src", /\/projects\/placeholder\.svg$/);
  await expect.poll(() => placeholder.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(slide.getByText("Screenshot unavailable")).toBeVisible();
  await expect(placeholder).toBeVisible();
});

test("search and technology filters work with project links and history", async ({ page }) => {
  await page.goto("/#portfolio");
  await page.getByLabel("Technology", { exact: true }).selectOption("Python");
  await expect(page.getByRole("article")).toHaveCount(5);
  const irrigation = page.getByRole("article", { name: "Arduino Irrigation System" });
  await expect(irrigation.getByRole("link", { name: /on GitHub/ })).toHaveAttribute("href", "https://github.com/jaesmade/arduino-project");
  await page.getByRole("searchbox").fill("fish");
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.getByRole("button", { name: "View project: HITOVEST" }).click();
  await expect(page).toHaveURL(/#portfolio\/hitovest$/);
  await page.goBack();
  await expect(page.getByRole("searchbox")).toHaveValue("fish");
  await page.goForward();
  await expect(page.getByRole("dialog", { name: "HITOVEST" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("dialog", { name: "HITOVEST" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/#portfolio$/);
});

test("seasonal worker project links to GitHub and shows all six demo views", async ({ page }) => {
  const title = "Siniloan Seasonal Worker Program";
  const repo = "https://github.com/jaesmade/kr-sn-wkr";
  await page.goto("/");
  const featured = page.getByRole("region", { name: "Featured project" });
  const next = featured.getByRole("button", { name: "Next project" });
  await next.click();
  await next.click();
  await expect(featured.getByRole("heading", { name: title })).toBeVisible();

  await page.goto("/#portfolio");
  await page.getByRole("searchbox").fill("kr-sn-wkr");
  const card = page.getByRole("article", { name: title });
  await expect(card.getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", repo);
  await card.getByRole("button", { name: /View project/ }).click();
  await expect(page).toHaveURL(/#portfolio\/kr-sn-wkr$/);
  const dialog = page.getByRole("dialog", { name: title });
  const gallery = dialog.getByRole("region", { name: title + " screenshots" });
  for (let i = 1; i <= 6; i++) {
    if (i > 1) await gallery.getByRole("button", { name: "Next screenshot" }).click();
    await expect(gallery.getByText(i + " / 6")).toBeVisible();
    const image = gallery.getByRole("img");
    await expect(image).toHaveAttribute("src", new RegExp("kr-sn-wkr/0" + i + "-"));
    await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(1440);
  }
  await dialog.getByRole("tab", { name: "Details & links" }).click();
  await expect(dialog.getByText(/fictional records/)).toBeVisible();
  await expect(dialog.getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", repo);
});

test("Signal connects the featured carousel, AI filter, gallery and n8n skill", async ({ page }) => {
  const repo = "https://github.com/jaesmade/signal-aichatbot";
  await page.goto("/");
  const carousel = page.getByRole("region", { name: "Featured project" });
  const previous = carousel.getByRole("button", { name: "Previous project" });
  await previous.click();
  await previous.click();
  await expect(carousel.getByRole("heading", { name: "Signal" })).toBeVisible();

  await page.goto("/#portfolio");
  await page.getByRole("button", { name: /^AI \/ Data/ }).click();
  await page.getByRole("searchbox").fill("signal-aichatbot");
  const card = page.getByRole("article", { name: "Signal" });
  await expect(card.getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", repo);
  await card.getByRole("button", { name: "View project: Signal" }).click();
  await expect(page).toHaveURL(/#portfolio\/signal-aichatbot$/);
  const dialog = page.getByRole("dialog", { name: "Signal" });
  const gallery = dialog.getByRole("region", { name: "Signal screenshots" });
  for (const [index, caption] of ["Performance dashboard", "Local model chat", "Request log", "Device monitor"].entries()) {
    if (index) await gallery.getByRole("button", { name: "Next screenshot" }).click();
    await expect(gallery.getByText(caption, { exact: true })).toBeVisible();
    const image = gallery.getByRole("img");
    await expect(image).toHaveAttribute("src", new RegExp("signal-aichatbot/0" + (index + 1) + "-"));
    await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(1200);
  }
  await dialog.getByRole("tab", { name: "Details & links" }).click();
  await expect(dialog.getByRole("link", { name: /GitHub/ })).toHaveAttribute("href", repo);
  await page.keyboard.press("Escape");
  await expect(card.getByRole("button")).toBeFocused();
  await page.goto("/#skills");
  await page.getByRole("button", { name: "n8n", exact: true }).click();
  await expect(page.getByRole("region", { name: "n8n projects" }).getByRole("article", { name: "Signal" })).toBeVisible();
});

test("skills reveal related projects and restore the selection after closing", async ({ page }) => {
  await page.goto("/#skills");
  const python = page.getByRole("button", { name: "Python", exact: true });
  await python.click();
  const region = page.getByRole("region", { name: "Python projects" });
  await expect(region.getByRole("article")).toHaveCount(5);
  const excel = region.getByRole("button", { name: /View project: Excel/ });
  await excel.click();
  await expect(page).toHaveURL(/#portfolio\/excel-arranger$/);
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/#skills$/);
  await expect(excel).toBeFocused();
  await page.getByRole("button", { name: "Electron" }).click();
  await expect(page.getByRole("article", { name: "Screen Assistant" })).toBeVisible();
  await page.getByRole("button", { name: "Figma" }).click();
  await expect(page.getByRole("status")).toContainText("No published projects");
});

test("certificate previews zoom, expand, download and return focus", async ({ page }) => {
  await page.goto("/#certificates");
  const trigger = page.getByRole("button", { name: "View certificate: AWS Cloud Essentials" });
  await expect(trigger).toContainText("May 30, 2025");
  await trigger.click();
  const viewer = page.getByRole("dialog", { name: "AWS Cloud Essentials" });
  const image = viewer.getByRole("img");
  await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(2000);
  const width = await image.evaluate(el => el.clientWidth);
  await viewer.getByRole("button", { name: "Zoom in" }).click();
  await expect.poll(() => image.evaluate(el => el.clientWidth)).toBeGreaterThan(width);
  await viewer.getByRole("button", { name: "Reset zoom" }).click();
  await viewer.getByRole("button", { name: "Enter fullscreen" }).click();
  await viewer.getByRole("button", { name: "Exit fullscreen" }).click();
  await expect(viewer.getByRole("link", { name: "Open PDF" })).toHaveAttribute("href", /aws-cloud-essentials\.pdf$/);
  const downloaded = page.waitForEvent("download");
  await viewer.getByRole("link", { name: "Download" }).click();
  expect((await downloaded).suggestedFilename()).toBe("aws-cloud-essentials.pdf");
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("profile shows Philippine time and links to project experience", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-10T00:15:00Z") });
  await page.goto("/#about");
  const clock = page.locator("aside time");
  await expect(clock).toHaveText(/8:15 AM PHT/i);
  await page.clock.fastForward(60000);
  await expect(clock).toHaveText(/8:16 AM PHT/i);
  await expect(page.getByRole("main")).toContainText("Intelligent Systems");
  await expect(page.getByRole("main")).not.toContainText(/\d{1,2} \(\w+ \d+, \d{4}\)/);
  await expect(page.getByRole("region", { name: "Education" })).toContainText("Graduated July 2025");
  await expect(page.getByRole("region", { name: "IT Staff / Web Developer" })).toContainText("Jan 2026 – Present");
  await expect(page.getByRole("region", { name: "Freelance Developer" })).toContainText("May 2025 – Dec 2025");
  await expect(page.getByRole("region", { name: "IT Assistant" })).toContainText("Mar 2025 – Jun 2025");
  const website = page.getByRole("button", { name: "Municipal Siniloan Website" });
  await website.click();
  await expect(page.getByRole("dialog", { name: "Municipal Siniloan Website" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(website).toBeFocused();
});

test("reduced motion disables page, filter, theme and zoom transitions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#portfolio");
  await page.getByRole("button", { name: /^Web/ }).click();
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("main section").first()).toHaveCSS("animation-name", "none");
  await expect(page.getByRole("group", { name: "Choose a project" })).toHaveCSS("animation-name", "none");
  await expect(page.locator("html")).toHaveCSS("transition-duration", "0s");
  await page.getByRole("button", { name: "View project: SkillDis" }).click();
  await page.getByRole("button", { name: /Enlarge screenshot/ }).click();
  const image = page.getByRole("region", { name: "Enlarged screenshot" }).getByRole("img");
  await expect(image).toHaveCSS("transition-duration", "0s");
  await page.getByRole("button", { name: "Actual size" }).click();
  await expect.poll(() => image.evaluate(el => el.clientWidth === (el as HTMLImageElement).naturalWidth)).toBe(true);
  await page.getByRole("button", { name: "Fit width" }).click();
  await expect(image).toHaveCSS("max-width", "100%");
});

test("small phones show the full filter and temporary share feedback", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.clock.install();
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: (url: string) => sessionStorage.setItem("test-link", url) },
    });
  });
  await page.goto("/#portfolio");
  const filter = page.getByLabel("Technology", { exact: true });
  expect(await filter.evaluate(el => el.clientWidth)).toBeGreaterThan(220);
  await page.getByRole("button", { name: "View project: HITOVEST" }).click();
  const share = page.getByRole("button", { name: "Copy project link" });
  await share.click();
  await expect(share).toContainText("Copied");
  expect(await page.evaluate(() => sessionStorage.getItem("test-link"))).toBe(page.url());
  await page.clock.fastForward(3100);
  await expect(share).toContainText("Copy link");
});

test("sidebar and About preview the same downloadable résumé", async ({ page }) => {
  const file = "Josh-Andrew-Esmade-Resume.pdf";
  await page.goto("/");
  const pdfUrl = new URL(file, page.url()).href;
  const previewUrl = new URL(file.replace(".pdf", ".webp"), page.url()).href;
  const trigger = page.locator("aside").getByRole("button", { name: "Preview résumé" });
  await expect(page.locator("aside a[download]")).toHaveJSProperty("href", pdfUrl);
  await trigger.focus();
  await page.keyboard.press("Enter");
  const viewer = page.getByRole("dialog", { name: "Résumé" });
  const image = viewer.getByRole("img");
  await expect(image).toHaveJSProperty("src", previewUrl);
  await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(2000);
  const width = await image.evaluate(el => el.clientWidth);
  await viewer.getByRole("button", { name: "Zoom in" }).click();
  await expect.poll(() => image.evaluate(el => el.clientWidth)).toBeGreaterThan(width);
  await viewer.getByRole("button", { name: "Reset zoom" }).click();
  await viewer.getByRole("button", { name: "Enter fullscreen" }).click();
  await viewer.getByRole("button", { name: "Exit fullscreen" }).click();
  await expect(viewer.getByRole("link", { name: "Open PDF" })).toHaveJSProperty("href", pdfUrl);
  const download = viewer.getByRole("link", { name: "Download" });
  await expect(download).toHaveJSProperty("href", pdfUrl);
  const downloaded = page.waitForEvent("download");
  await download.click();
  expect((await downloaded).suggestedFilename()).toBe(file);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();

  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/#about");
  const card = page.getByRole("main").getByRole("button", { name: "Preview résumé" });
  await expect(page.locator("main a[download]")).toHaveJSProperty("href", pdfUrl);
  await card.click();
  await expect(viewer).toBeVisible();
  await expect(image).toHaveJSProperty("src", previewUrl);
  await expect.poll(() => viewer.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  await viewer.getByRole("button", { name: "Close résumé" }).click();
  await expect(card).toBeFocused();
});
