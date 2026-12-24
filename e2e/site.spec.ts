import { expect, test } from '@playwright/test';

test('Cmd/Ctrl+K opens a palette that searches by name and keyword and jumps to the tool', async ({ page }) => {
  await page.goto('/json-formatter/');
  await page.locator('header[data-ready]').waitFor();
  await page.keyboard.press('ControlOrMeta+k');
  const input = page.getByRole('combobox', { name: 'Search tools' });
  await expect(input).toBeFocused();
  await input.fill('hex to rgb');
  await expect(page.getByRole('option').first()).toContainText('Color converter');
  await input.fill('epoch');
  await expect(page.getByRole('option').first()).toContainText('Timestamp converter');
  await input.fill('jwt');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/jwt-decoder\/$/);
});

test('the palette works on mobile from the header search button', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Search tools' }).click();
  await page.getByRole('combobox', { name: 'Search tools' }).fill('qr');
  await page.getByRole('option', { name: /QR code generator/ }).click();
  await expect(page).toHaveURL(/\/qr-code-generator\/$/);
});

test('home page lists every section as a card, and long ones open on request', async ({ page }) => {
  await page.goto('/');
  const design = page.locator('#tools section', { has: page.getByRole('heading', { name: 'Design', exact: true }) });
  await expect(design.getByRole('link', { name: 'Color converter' })).toBeVisible();
  await expect(design.getByRole('link', { name: 'Open the Design section' })).toHaveAttribute('href', '/design-tools/');
  // PDF lists a few tools; the rest are in the HTML but hidden until "More"
  const pdf = page.locator('#tools section', { has: page.getByRole('heading', { name: 'PDF', exact: true }) });
  const hidden = pdf.getByRole('link', { name: 'Rotate pages', exact: true });
  await expect(hidden).toBeHidden();
  await pdf.getByRole('button', { name: 'More PDF tools' }).click();
  await expect(hidden).toBeVisible();
  // Sections without their own page have no "Open" link
  const business = page.locator('#tools section', { has: page.getByRole('heading', { name: 'Business', exact: true }) });
  await expect(business.getByRole('link', { name: /Open the/ })).toHaveCount(0);
  const generate = page.locator('#tools section', { has: page.getByRole('heading', { name: 'Generate', exact: true }) });
  await expect(generate.getByRole('link', { name: 'Open the Generate section' })).toHaveAttribute('href', '/generate-tools/');
});

test('home page shows the popular tools as a bento that changes between visits', async ({ page }) => {
  await page.goto('/');
  const popular = page.getByRole('region', { name: 'Popular tools' });
  // One big card, two wide and four small: seven tools, each linking to its own page
  await expect(popular.getByRole('link')).toHaveCount(7);
  const first = await popular.getByRole('link').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
  expect(new Set(first).size).toBe(7);
  // A few more visits draw a different mix at least once
  let changed = false;
  for (let i = 0; i < 5 && !changed; i++) {
    await page.reload();
    await expect(popular.getByRole('link')).toHaveCount(7);
    await page.waitForTimeout(100);
    const next = await popular.getByRole('link').evaluateAll((links) => links.map((a) => a.getAttribute('href')));
    changed = next.join() !== first.join();
  }
  expect(changed).toBe(true);
  const href = await popular.getByRole('link').first().getAttribute('href');
  await popular.getByRole('link').first().click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
});

test('contact page shows the email as a mailto link and copyable text, with no form', async ({ page, request }) => {
  await page.goto('/contact/');
  await expect(page.getByRole('link', { name: 'Send an email' })).toHaveAttribute('href', 'mailto:anshxcookies@gmail.com');
  await expect(page.getByLabel('Email address')).toHaveText('anshxcookies@gmail.com');
  expect(await page.locator('form').count()).toBe(0);
  await expect(page.getByRole('navigation', { name: 'Footer' }).getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact/');
  const html = await (await request.get('/contact/')).text();
  expect(html).toMatch(/"@type":"ContactPage"/);
});

test('about page explains toolspace in collapsible sections', async ({ page }) => {
  await page.goto('/about/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('About toolspace');
  const free = page.locator('details', { hasText: 'How can it be free?' });
  await expect(free).not.toHaveAttribute('open');
  await free.locator('summary').click();
  await expect(free).toHaveAttribute('open');
  await expect(page.getByRole('navigation', { name: 'Site' }).getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
});

test('the sidebar keeps its scroll position from page to page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 600 });
  await page.goto('/json-formatter/');
  await page.locator('header[data-ready]').waitFor();
  // The section list is what scrolls; every section starts closed, so open a long one
  const sidebar = page.getByRole('complementary', { name: 'Tools' });
  await sidebar.getByRole('button', { name: 'PDF', exact: true }).click();
  const list = sidebar.locator('.sidebar-list');
  await expect.poll(() => list.evaluate((el) => el.scrollHeight - el.clientHeight)).toBeGreaterThan(100);
  // The last tool of the section, scrolled to the bottom of the list
  const target = sidebar.getByRole('link', { name: 'Rotate pages' });
  // Opening a section scrolls it into view smoothly; scroll again until that has settled
  await expect(async () => {
    await target.evaluate((el) => el.scrollIntoView({ block: 'end', behavior: 'instant' }));
    await expect(target).toBeInViewport({ timeout: 500 });
  }).toPass();
  const before = await list.evaluate((el) => el.scrollTop);
  expect(before).toBeGreaterThan(100);
  await target.click();
  await expect(page).toHaveURL(/\/rotate-pages\/$/);
  await page.locator('header[data-ready]').waitFor();
  // The saved section opens first, then the list goes back to where it was
  await expect(page.getByRole('complementary', { name: 'Tools' }).getByRole('button', { name: 'PDF', exact: true })).toHaveAttribute('aria-expanded', 'true');
  const after = page.getByRole('complementary', { name: 'Tools' }).locator('.sidebar-list');
  await expect.poll(async () => Math.abs((await after.evaluate((el) => el.scrollTop)) - before)).toBeLessThan(40);
  await expect(page.getByRole('complementary', { name: 'Tools' }).getByRole('link', { name: 'Rotate pages' })).toBeInViewport();
});


test('mobile menu lists every category and the site pages', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/base64-encode-decode/');
  await page.getByRole('button', { name: 'Menu' }).click();
  for (const label of ['Compare', 'JSON', 'Encode', 'Text', 'Generate', 'Design', 'Code']) await expect(page.getByRole('menu').getByText(label, { exact: true })).toBeVisible();
  await page.getByRole('menuitem', { name: 'Contact' }).click();
  await expect(page).toHaveURL(/\/contact\/$/);
});
