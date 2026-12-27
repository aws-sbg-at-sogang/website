import { test, expect } from "@playwright/test";
test("정적 공개 화면, 모바일 탐색, 없는 기록과 이전 회원 경로", async ({
  page,
}) => {
  const external: string[] = [];
  page.on("request", (request) => {
    if (!request.url().startsWith("http://127.0.0.1:3200"))
      external.push(request.url());
  });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "클라우드의 경험",
  );
  await page
    .getByRole("navigation", { name: "주 메뉴" })
    .getByRole("link", { name: "세션 및 행사" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "세션 및 행사",
  );
  await page.getByLabel("기록 검색").fill("없는 내용");
  await expect(page.getByRole("status")).toContainText("0개의 기록");
  await page.goto("/sessions/detail/?id=missing");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "기록을 찾을 수 없습니다",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "메뉴 열기" }).click();
  await page
    .getByRole("navigation", { name: "주 메뉴" })
    .getByRole("link", { name: "Core Team" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Core Team");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  const response = await page.goto("/login/");
  expect(response?.status()).toBe(404);
  expect(external).toEqual([]);
});

test("사이트 도구는 외부 클릭과 관리 링크 선택 시 닫힌다", async ({ page }) => {
  await page.goto("/");
  const toggle = page.getByLabel("사이트 도구");
  const manage = page.locator("footer a[href*='/sessions/manage']");
  await expect(manage).toBeHidden();
  await toggle.click();
  await expect(manage).toBeVisible();
  await page.locator("footer p").first().click();
  await expect(manage).toBeHidden();
  await toggle.click();
  await toggle.click();
  await expect(manage).toBeHidden();
  await toggle.click();
  await manage.click();
  await expect(page).toHaveURL(/\/sessions\/manage\/?$/);
  await expect(manage).toBeHidden();
});

test.describe("모바일 탐색", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test("드롭다운과 홈 그림 순서는 모바일에서만 바뀐다", async ({ page }) => {
    await page.goto("/");
    const toggle = page.locator(".nav-toggle");
    const nav = page.locator("#primary-navigation");
    const graphic = page.locator(".cloud-graphic");
    const intro = page.locator(".home-hero .eyebrow");
    await expect(nav).toBeHidden();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    const image = await graphic.boundingBox();
    const text = await intro.boundingBox();
    if (!image || !text) throw new Error("홈 소개 영역이 보이지 않습니다.");
    expect(image.width).toBeGreaterThan(284);
    expect(image.y + image.height).toBeLessThan(text.y);

    await toggle.tap();
    await expect(nav.getByRole("link")).toHaveCount(4);
    await expect(nav.locator("[aria-current]")).toHaveText("홈");
    await page.locator("h1").tap();
    await expect(nav).toBeHidden();
    await toggle.press("Enter");
    await page.keyboard.press("Tab");
    await expect(nav.getByRole("link").first()).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(toggle).toBeFocused();
    await expect(nav).toBeHidden();

    await toggle.tap();
    await page.setViewportSize({ width: 768, height: 900 });
    await expect(toggle).toBeHidden();
    await expect(nav).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(nav).toBeHidden();
  });

  test("사이트 도구 밖의 주 메뉴를 탭하고 학회 소개로 이동한다", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByLabel("사이트 도구").tap();
    const menu = page.locator(".footer-tools");
    await expect(menu).toHaveJSProperty("open", true);
    await page.getByRole("button", { name: "메뉴 열기" }).tap();
    await expect(menu).toHaveJSProperty("open", false);
    await page.getByRole("navigation").getByText("학회 소개").tap();
    await expect(page).toHaveURL(/\/about\/?$/);
    await expect(menu).toHaveJSProperty("open", false);
  });
});
