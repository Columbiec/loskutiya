import { expect, test } from "@playwright/test";

test("игрок может начать забег из опубликованной сборки", async ({ page }) => {
  const response = await page.goto("./");
  expect(response?.ok()).toBe(true);

  await page.getByRole("button", { name: "Начать забег", exact: true }).click();
  const legacyDialog = page.getByRole("dialog", { name: "Выберите наследие" });
  await legacyDialog.getByRole("button", { name: "Начать", exact: true }).click();

  await expect(page.getByRole("group", { name: "Игровой стол" })).toBeVisible();
});
