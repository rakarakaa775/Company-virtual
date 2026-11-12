import { expect, test } from "@playwright/test";

test("home page renders the organization overview", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("Vendrith AI");
  await expect(
    page.getByRole("heading", { level: 1, name: "Vendrith AI" }),
  ).toBeVisible();

  await expect(
    page.getByRole("heading", {
      level: 2,
      name: "Specialist departments",
    }),
  ).toBeVisible();

  await expect(page.getByRole("article")).toHaveCount(9);
});
