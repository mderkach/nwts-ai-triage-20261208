import { expect, test } from "@playwright/test";

test("shows a draft, replaces it with manual review after a timeout, and can recover", async ({ page }) => {
  await page.goto("/");
  const message = page.getByRole("textbox", { name: "Текст заявки" });
  const submit = page.getByRole("button", { name: "Разобрать заявку" });
  const result = page.getByRole("status");

  await message.fill("Когда будет доставка?");
  await submit.click();
  await expect(result).toContainText("Тема: Доставка");
  await expect(result).toContainText("Черновик ответа:");
  await expect(result).toContainText("Спасибо за обращение");

  await message.fill("[timeout]");
  await submit.click();
  await expect(result).toHaveText("Черновик недоступен. Разберите заявку вручную.");
  await expect(message).toHaveValue("[timeout]");
  await expect(submit).toBeEnabled();

  await message.fill("Какова стоимость заказа?");
  await submit.click();
  await expect(result).toContainText("Тема: Стоимость");
});

test("asks for text and clears a stale draft when the new input is blank", async ({ page }) => {
  await page.goto("/");
  const message = page.getByRole("textbox", { name: "Текст заявки" });
  const submit = page.getByRole("button", { name: "Разобрать заявку" });
  const result = page.getByRole("status");

  await message.fill("Когда будет доставка?");
  await submit.click();
  await expect(result).toContainText("Черновик ответа:");

  await message.fill("  ");
  await submit.click();
  await expect(result).toHaveText("Введите текст заявки.");
  await expect(message).toBeFocused();
});

test("offers manual review if the API is unreachable", async ({ page }) => {
  await page.goto("/");
  await page.route("**/api/triage", (route) => route.abort());
  await page.getByRole("textbox", { name: "Текст заявки" }).fill("Когда будет доставка?");
  await page.getByRole("button", { name: "Разобрать заявку" }).click();
  await expect(page.getByRole("status")).toHaveText("Черновик недоступен. Разберите заявку вручную.");
});
