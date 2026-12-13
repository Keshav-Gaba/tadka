import { expect, test } from "@playwright/test";

/** Home -> bundled sample (no AI call) -> Prep -> Cook through every step -> Done. */
test("cook a sample recipe from Home to Done", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /steps ·/ }).first().click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await page.getByRole("link", { name: "Start prep" }).click();
  await expect(page.getByTestId("prep-progress")).toContainText(/^0 of \d+ ready/);
  await page.getByRole("checkbox").first().check({ force: true });
  await expect(page.getByTestId("prep-progress")).toContainText(/^1 of/);

  await page.getByRole("link", { name: "Start cooking" }).click();
  const header = page.getByText(/^Step \d+ of \d+$/);
  const total = Number((await header.textContent())!.match(/of (\d+)/)![1]);
  expect(total).toBeGreaterThan(1);
  await expect(header).toHaveText(`Step 1 of ${total}`);

  // Fixes sheet opens and closes (no AI call).
  await page.getByRole("button", { name: "Not looking right?" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();

  for (let n = 1; n < total; n++) {
    // Start a timer when the step has one.
    const timer = page.getByRole("button", { name: /^Start .* timer/ });
    if (await timer.count()) {
      await timer.click();
      await expect(page.getByTestId("timer-remaining").last()).toBeVisible();
    }
    await page.getByRole("button", { name: "Next step" }).click();
    await expect(header).toHaveText(`Step ${n + 1} of ${total}`);
  }

  // Progress survives a refresh.
  await page.reload();
  await expect(page.getByText(/^Step \d+ of \d+$/)).toHaveText(`Step ${total} of ${total}`);

  await page.getByRole("link", { name: "Finish" }).click();
  await expect(page.getByText("How did it turn out?")).toBeVisible();
  await page.getByRole("radio", { name: "Turned out great" }).click();
  await expect(page.getByText("Saved on this device.")).toBeVisible();
});
