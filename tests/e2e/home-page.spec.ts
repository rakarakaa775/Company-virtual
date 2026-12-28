import { expect, test } from "@playwright/test";

test("home page renders the asset production workflow and dashboard", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Vendrith AI");
  await expect(
    page.getByRole("heading", { level: 1, name: "Vendrith AI" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 2, name: "Production dashboard" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 2, name: "Asset production workflow" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 2, name: "Owner approval" }),
  ).toBeVisible();
});
