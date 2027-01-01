import { expect, test } from '@playwright/test';

test('welcome keeps keyboard focus and restores it after an activity', async ({ page }) => {
  await page.goto('./');
  const welcome = page.getByRole('dialog', { name: 'GridSplat™' });
  await expect(welcome.getByRole('button', { name: 'New Sheet' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(welcome.getByRole('button', { name: 'Open a File' })).toBeFocused();
  await page.keyboard.press('Tab');
  const activity = welcome.getByRole('button', { name: 'Try an Activity' });
  await expect(activity).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Close dialog' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(activity).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(welcome).toBeHidden();
  await expect(page.locator('.header-actions button').first()).toBeFocused();
});
