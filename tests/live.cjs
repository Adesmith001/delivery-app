const { chromium, expect } = require('@playwright/test');
const { spawn } = require('node:child_process');
const { mkdir } = require('node:fs/promises');
const assert = require('node:assert/strict');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const server = spawn(process.execPath, ['node_modules/expo/bin/cli', 'start', '--web', '--port', '8097'], {
  env: { ...process.env, CI: '1', EXPO_PUBLIC_DEMO_MODE: 'false', EXPO_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:54321', EXPO_PUBLIC_SUPABASE_ANON_KEY: 'customer-browser-test' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let output = '', browser;
server.stdout.on('data', chunk => { output += chunk; });
server.stderr.on('data', chunk => { output += chunk; });
(async () => {
  try {
    let ready = false;
    for (let attempt = 0; attempt < 120; attempt++) {
      try { const result = await fetch('http://127.0.0.1:8097'); if (result.ok) { ready = true; break; } } catch {}
      if (server.exitCode !== null) throw new Error(`Expo exited ${server.exitCode}\n${output}`);
      await pause(1000);
    }
    assert.ok(ready, `Expo did not start\n${output}`);
    browser = await chromium.launch({ channel: 'chromium' });
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errors = [], quoteRequests = [];
    page.on('pageerror', error => errors.push(error.message));
    const user = { id: '00000000-0000-4000-8000-000000000001', email: 'customer@example.com', aud: 'authenticated', role: 'authenticated', user_metadata: {}, created_at: new Date().toISOString() };
    const addresses = [
      { id: 'home', customer_id: user.id, name: 'Home recipient', phone: '08012345678', address: '12 Admiralty Way, Lekki', lat: 6.4474, lng: 3.4723 },
      { id: 'work', customer_id: user.id, name: 'Work recipient', phone: '08012345678', address: '10 Adeola Odeku, Victoria Island', lat: 6.4304, lng: 3.4154 },
    ];
    const tables = {
      products: [{ id: 'meal-1', name: 'Jollof Rice', description: 'Freshly prepared rice', department: 'restaurant', category_id: 'rice', price_kobo: 550000, stock: 20, active: true, image_url: '' }],
      categories: [{ id: 'rice', name: 'Rice', department: 'restaurant', active: true }],
      modifiers: [{ id: 'plantain', product_id: 'meal-1', name: 'Extra plantain', price_kobo: 50000, active: true }],
      addresses, orders: [],
    };
    let releaseQuote, delayNext = false;
    await page.route('http://127.0.0.1:54321/**', async route => {
      const request = route.request(), url = new URL(request.url());
      let data = {};
      if (url.pathname.includes('/auth/v1/token')) data = { access_token: 'fake-token', refresh_token: 'refresh', expires_in: 3600, token_type: 'bearer', user };
      else if (url.pathname.includes('/auth/v1/user')) data = user;
      else if (url.pathname.includes('/rest/v1/rpc/quote_order')) {
        const args = request.postDataJSON(); quoteRequests.push(args);
        if (delayNext) { delayNext = false; await new Promise(resolve => { releaseQuote = resolve; }); }
        const quantity = args.p_lines.reduce((sum, line) => sum + line.quantity, 0);
        const fee = args.p_address_id === 'work' ? 150000 : 120000;
        data = { subtotal_kobo: quantity * 600000, fee_kobo: fee, total_kobo: quantity * 600000 + fee, zone_id: 'zone', lines: [] };
      } else if (url.pathname.includes('/rest/v1/')) {
        const table = url.pathname.split('/').at(-1);
        if (request.method() === 'POST') { tables[table].push({ ...request.postDataJSON(), id: 'saved-address' }); data = []; }
        else data = tables[table] ?? [];
      }
      await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(data) });
    });
    await page.goto('http://127.0.0.1:8097');
    await page.getByLabel('Email', { exact: true }).fill(user.email);
    await page.getByLabel('Password', { exact: true }).fill('customer-password');
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page.getByText('What are you craving?', { exact: true })).toBeVisible({ timeout: 60000 });
    await page.getByRole('checkbox', { name: /Extra plantain/ }).click();
    await page.getByRole('button', { name: 'Add to basket · ₦6,000', exact: true }).click();
    await page.getByRole('button', { name: 'Addresses', exact: true }).click();
    await page.getByLabel('name', { exact: true }).fill('Saved recipient');
    await page.getByLabel('phone', { exact: true }).fill('08012345678');
    await page.getByLabel('address', { exact: true }).fill('15 Admiralty Way, Lekki');
    await page.getByRole('button', { name: 'Save confirmed address', exact: true }).click();
    await expect(page.getByText('Saved recipient', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Basket (1)', exact: true }).click();
    await page.getByRole('radio', { name: /Home recipient/ }).click();
    delayNext = true;
    await page.getByRole('button', { name: 'Check delivery and total', exact: true }).click();
    await expect.poll(() => typeof releaseQuote).toBe('function');
    await page.getByRole('button', { name: 'Increase quantity', exact: true }).click();
    await page.getByRole('radio', { name: /Work recipient/ }).click();
    releaseQuote();
    await expect(page.getByRole('button', { name: 'Check delivery and total', exact: true })).toBeEnabled();
    await expect(page.getByText('Total ₦7,200', { exact: true })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Continue to checkout', exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: 'Check delivery and total', exact: true }).click();
    await expect(page.getByText('Total ₦13,500', { exact: true })).toBeVisible();
    assert.equal(quoteRequests[0].p_lines[0].quantity, 1);
    assert.deepEqual(quoteRequests[0].p_lines[0].modifier_ids, ['plantain']);
    assert.equal(quoteRequests[1].p_lines[0].quantity, 2);
    assert.equal(quoteRequests[1].p_address_id, 'work');
    await expect.poll(() => page.evaluate(() => localStorage.getItem('customer-cart-v1-00000000-0000-4000-8000-000000000001'))).toContain('"quantity":2');
    await page.reload();
    await expect(page.getByRole('button', { name: 'Basket (2)', exact: true })).toBeVisible();
    await expect(page.getByText('Extra plantain', { exact: true })).toBeVisible();
    await mkdir('test-results', { recursive: true });
    await page.screenshot({ path: 'test-results/customer-live.png', fullPage: true });
    assert.deepEqual(errors, []);
    console.log('Customer live sign-in, modifiers, saved address, basket persistence, current quote, and stale quote rejection passed with mocked transport.');
  } finally { await browser?.close(); server.kill(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
