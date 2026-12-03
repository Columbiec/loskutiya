import { expect, test, type Page } from "@playwright/test";

class GamePage {
  constructor(private readonly page: Page) {}

  get startRun() {
    return this.page.getByRole("button", { name: "Начать забег", exact: true });
  }

  get legacyDialog() {
    return this.page.getByRole("dialog", { name: "Выберите наследие" });
  }

  get board() {
    return this.page.getByRole("group", { name: "Игровой стол" });
  }

  cell(row: number, column: number) {
    return this.board.getByRole("button", {
      name: new RegExp(`^${row}, ${column} ·`),
    });
  }
}

test("игрок может начать забег из опубликованной сборки", async ({ page }) => {
  const response = await page.goto("./");
  expect(response?.ok()).toBe(true);

  const game = new GamePage(page);
  await game.startRun.click();
  await game.legacyDialog
    .getByRole("button", { name: "Начать", exact: true })
    .click();

  await expect(game.board).toBeVisible();
});

test("выбор наследия сохраняет фокус в диалоге", async ({ page }) => {
  const game = new GamePage(page);
  await page.goto("./");
  await game.startRun.press("Enter");

  const dialog = game.legacyDialog;
  const ranger = dialog.getByRole("button", { name: /^Лесничий/ });
  await expect(dialog.getByRole("button", { name: "Закрыть" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: /^Фермер/ })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(ranger).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(ranger).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: /^Горняк/ })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(game.startRun).toBeFocused();
});

test("стрелки перемещают фокус в пределах поля, Enter укладывает лоскут", async ({
  page,
}) => {
  const game = new GamePage(page);
  await page.goto("./?seed=keyboard");
  await game.startRun.click();
  await game.legacyDialog
    .getByRole("button", { name: "Начать", exact: true })
    .click();
  await expect(game.board).toBeVisible();
  await page.keyboard.press("1");

  await game.cell(2, 1).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(game.cell(2, 1)).toBeFocused();

  await game.cell(1, 5).focus();
  await page.keyboard.press("ArrowRight");
  await expect(game.cell(1, 5)).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(game.cell(1, 5)).toBeFocused();

  await game.cell(5, 1).focus();
  await page.keyboard.press("ArrowDown");
  await expect(game.cell(5, 1)).toBeFocused();

  await page.keyboard.press("ArrowUp");
  await expect(game.cell(4, 1)).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(game.cell(4, 2)).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(game.cell(5, 2)).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  const destination = game.cell(5, 1);
  await expect(destination).toBeFocused();
  await expect(destination).toHaveAccessibleName(/Пустая клетка/);
  await page.keyboard.press("Enter");
  await expect(destination).toBeFocused();
  await expect(destination).not.toHaveAccessibleName(/Пустая клетка/);
});
