const { chromium, expect } = require("@playwright/test");
(async () => {
  require("node:fs").mkdirSync(".artifacts", { recursive: true });
  const browser = await chromium.launch({ channel: "chromium" });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const visibleText = (text, options) =>
    page.getByText(text, options).filter({ visible: true });
  const errors = [];
  page.on(
    "pageerror",
    (error) => (console.error(error.message), errors.push(error.message))
  );
  page.on("console", (message) => {
    if (message.type() === "error") console.log("Browser", message.text());
  });
  await page.clock.install();
  await page.goto("http://localhost:8096/?preview=demo");
  await expect(visibleText("What are you craving?")).toBeVisible({
    timeout: 60000,
  });
  await page.screenshot({ path: ".artifacts/home-preview.png" });
  await page.getByRole("button", { name: "Basket (0)", exact: true }).click();
  await expect(
    visibleText("Your basket is waiting", { exact: true })
  ).toBeVisible();
  await page.getByRole("button", { name: "Home", exact: true }).click();
  await page
    .getByRole("button", { name: "Restaurant", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("button", { name: "Add Beef Meat Pie", exact: true })
  ).toBeDisabled();
  await page
    .getByRole("button", {
      name: "Add Jollof Rice & Grilled Chicken",
      exact: true,
    })
    .click();
  await page
    .getByRole("button", { name: "Add to basket · ₦5,500", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Supermarket", exact: true })
    .first()
    .click();
  await page
    .getByRole("button", { name: "Add Plantain Chips", exact: true })
    .click();
  await page
    .getByRole("button", { name: "View basket (2) · ₦6,500 →", exact: true })
    .click();
  await expect(visibleText("₦7,700", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Edit selections →", exact: true })
    .first()
    .click();
  await page.getByRole("checkbox").click();
  await page
    .getByRole("button", { name: "Save changes · ₦6,000", exact: true })
    .click();
  await expect(visibleText("₦8,200", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Edit selections →", exact: true })
    .first()
    .click();
  await page.getByRole("checkbox").click();
  await page
    .getByRole("button", { name: "Save changes · ₦5,500", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Choose delivery area", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Outside delivery area", exact: false })
    .click();
  await expect(
    page.getByRole("button", { name: "Continue to checkout →", exact: true })
  ).toBeDisabled();
  await page
    .getByRole("button", { name: "Choose delivery area", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Victoria Island", exact: false })
    .click();
  await page
    .getByRole("button", { name: "Continue to checkout →", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Place demo order · ₦7,700", exact: true })
    .click();
  await expect(
    visibleText(
      "Enter your name, a valid phone number, and a full delivery address.",
      { exact: false }
    )
  ).toBeVisible();
  await visibleText("Use sample details", { exact: true }).click();
  await page
    .getByRole("button", { name: "Place demo order · ₦7,700", exact: true })
    .evaluate((element) => {
      element.click();
      element.click();
    });
  await expect(visibleText("Your receipt", { exact: true })).toBeVisible();
  await page.clock.fastForward(41000);
  await expect(visibleText("At your door.", { exact: false })).toBeVisible();
  await page.reload();

  await page.getByRole("button", { name: "Orders", exact: true }).click();
  await expect(visibleText(/^SD-/)).toHaveCount(1);
  await visibleText(/^SD-/).click();
  await expect(visibleText("Your receipt", { exact: true })).toBeVisible();
  await page.screenshot({ path: ".artifacts/order-preview.png", fullPage: true });
  await page.getByRole("button", { name: "Orders", exact: true }).click();
  await page.getByRole("button", { name: "Reset demo", exact: true }).click();
  await page
    .getByRole("button", { name: "Reset everything", exact: true })
    .click();
  await expect(visibleText("What are you craving?")).toBeVisible();
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await page.getByLabel("Search products").fill("Plantain");
  await expect(
    page.getByRole("button", { name: "Add Plantain Chips", exact: true })
  ).toHaveCount(1);
  await expect(
    page.getByRole("button", { name: "Add Chin Chin", exact: true })
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Orders", exact: true }).click();
  await expect(visibleText("Your first order starts here")).toBeVisible();
  if (errors.length) throw new Error(errors.join("\n"));
  console.log(
    "Mobile browser purchase, validation, exact total and persisted receipt passed."
  );
  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});

