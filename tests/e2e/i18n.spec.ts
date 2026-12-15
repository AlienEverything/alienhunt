import { expect, test } from "@playwright/test";

test("language switch: landing → Arabic (rtl) → back to English (ltr)", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("lang", "en");
  await expect(html).toHaveAttribute("dir", "ltr");

  await page.getByRole("button", { name: "Switch to Arabic" }).click();
  await expect(html).toHaveAttribute("lang", "ar");
  await expect(html).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("heading", { level: 1, name: "الغمّيضة، لكن على أرض الواقع." })).toBeVisible();
  // Same URL, no leftover transition flag.
  await expect(page).toHaveURL(/\/$/);
  expect(await page.evaluate(() => sessionStorage.getItem("ah-lang-fx"))).toBeNull();

  await page.getByRole("button", { name: "التبديل إلى الإنجليزية" }).click();
  await expect(html).toHaveAttribute("lang", "en");
  await expect(html).toHaveAttribute("dir", "ltr");
  await expect(page.getByRole("heading", { level: 1, name: "Hide and seek, played for real." })).toBeVisible();
  expect(errors).toEqual([]);
});
