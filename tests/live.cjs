const { chromium, expect } = require('@playwright/test');
const { spawn } = require('node:child_process');
const { mkdir } = require('node:fs/promises');
const assert = require('node:assert/strict');
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const server = spawn(process.execPath, ['node_modules/expo/bin/cli', 'start', '--web', '--port', '8097', '--max-workers', '2'], {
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
    const errors = [], quoteRequests = [], placeRequests = [], checkoutRequests = [];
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
      addresses, orders: [], order_items: [],
    };
    let releaseQuote, delayNext = false, checkoutUrl = 'https://example.invalid/fake-checkout';
    await page.context().route('https://checkout.bachs.io/**', route => route.fulfill({status:200,contentType:'text/html',body:'<h1>Sandbox payment submitted</h1>'}));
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
        data = { subtotal_kobo: quantity * 600000, fee_kobo: fee, total_kobo: quantity * 600000 + fee, zone_id: 'zone', lines: [{ product_id:'meal-1', name:'Jollof Rice', quantity, unit_kobo:600000, modifiers:[] }] };
      } else if(url.pathname.includes('/rest/v1/rpc/place_order')) {
        const args=request.postDataJSON(); placeRequests.push(args);
        let order=tables.orders.find(o=>o.request_id===args.p_request_id);
        if(!order) {
          order={id:`cash-order-00${tables.orders.length+1}`,request_id:args.p_request_id,customer_id:user.id,status:args.p_payment_method==='bachs'?'awaiting_payment':'placed',payment_method:args.p_payment_method,payment_status:'pending',subtotal_kobo:1200000,fee_kobo:150000,total_kobo:1350000,address:addresses.find(a=>a.id===args.p_address_id),created_at:new Date().toISOString(),pin:'1234'};
          tables.orders.push(order);
          tables.order_items.push({id:`item-${tables.orders.length}`,order_id:order.id,name:'Jollof Rice',quantity:2,unit_kobo:600000});
        }
        if(placeRequests.length===1) {
          await route.fulfill({status:500,contentType:'application/json',body:JSON.stringify({message:'Response lost after order creation'})});return;
        }
        data=order;
      } else if(url.pathname.includes('/functions/v1/bachs-checkout')) {
        checkoutRequests.push(request.postDataJSON()); data={checkout_id:'checkout-test',checkout_url:checkoutUrl};
      } else if(url.pathname.includes('/rest/v1/rpc/track_order')) {
        data={order:tables.orders.find(o=>o.id===request.postDataJSON().p_order_id),location:null};
      } else if(url.pathname.includes('/rest/v1/rpc/cancel_order')) {
        tables.orders[0].status='cancelled'; data=tables.orders[0];
      } else if (url.pathname.includes('/rest/v1/')) {
        const table = url.pathname.split('/').at(-1);
        if (request.method() === 'POST') { tables[table].push({ ...request.postDataJSON(), id: 'saved-address' }); data = []; }
        else data = (tables[table] ?? []).filter(row=>!url.searchParams.has('order_id')||`eq.${row.order_id}`===url.searchParams.get('order_id'));
      }
      await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify(data) });
    });
    await page.goto('http://127.0.0.1:8097');
    await page.getByLabel('Email', { exact: true }).fill(user.email);
    await page.getByLabel('Password', { exact: true }).fill('customer-password');
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();
    await expect(page.getByText('What are you craving?', { exact: true })).toBeVisible({ timeout: 60000 });
    await expect(page.getByRole('button', { name: 'Home', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Search', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Profile', exact: true })).toBeVisible();
    await expect(page.getByText('Delivering to', { exact: false }).first()).toBeVisible();
    await page.getByRole('checkbox', { name: /Extra plantain/ }).click();
    await page.getByRole('button', { name: 'Add to basket · ₦6,000', exact: true }).click();
    await page.getByRole('button', { name: 'Choose delivery address', exact: true }).click();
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
    await page.getByRole('radio',{name:/Work recipient/}).click();
    await page.getByRole('button',{name:'Check delivery and total',exact:true}).click();
    await page.getByRole('button',{name:'Continue to checkout',exact:true}).click();
    const place=page.getByRole('button',{name:'Place cash order · ₦13,500',exact:true});
    await place.evaluate(button=>{button.click();button.click();});
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(place).toBeEnabled();
    assert.equal(placeRequests.length,1,'Duplicate tap created another checkout request.');
    await place.evaluate(button=>{button.click();button.click();});
    await expect(page.getByText('Orders',{exact:true}).first()).toBeVisible();
    await expect(page.getByRole('button',{name:'My Cart',exact:true})).toBeVisible();
    await expect(page.getByRole('button',{name:'Ongoing',exact:true})).toBeVisible();
    await expect(page.getByText('Total ₦13,500',{exact:true})).toBeVisible();
    await expect(page.getByText('Delivery PIN 1234',{exact:true})).toBeVisible();
    await expect(page.getByText('2 × Jollof Rice · ₦12,000',{exact:true})).toBeVisible();
    await expect(page.getByRole('alert')).toHaveCount(0);
    assert.equal(placeRequests.length,2);
    assert.equal(placeRequests[0].p_request_id,placeRequests[1].p_request_id,'Lost response retry used another order request id.');
    assert.equal(placeRequests[1].p_expected_total_kobo,1350000);
    assert.equal(tables.orders.length,1);
    await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('customer-cart-v1-00000000-0000-4000-8000-000000000001')).lines)).toEqual([]);
    await page.getByRole('button',{name:'Cancel order',exact:true}).click();
    await page.getByRole('button',{name:'Confirm cancellation',exact:true}).click();
    await expect(page.getByText('cancelled',{exact:true})).toBeVisible();
    await expect(page.getByText('Delivery PIN 1234',{exact:true})).toHaveCount(0);
    await page.getByRole('button',{name:'Search',exact:true}).click();
    await page.getByRole('checkbox',{name:/Extra plantain/}).click();
    await page.getByRole('button',{name:'Increase quantity',exact:true}).click();
    await page.getByRole('button',{name:'Add to basket · ₦12,000',exact:true}).click();
    await page.getByRole('button',{name:'Basket (2)',exact:true}).click();
    await page.getByRole('radio',{name:/Work recipient/}).click();
    await page.getByRole('button',{name:'Check delivery and total',exact:true}).click();
    await page.getByRole('button',{name:'Continue to checkout',exact:true}).click();
    await page.getByRole('button',{name:'Place cash order · ₦13,500',exact:true}).click();
    await expect(page.getByText('Orders',{exact:true}).first()).toBeVisible();
    assert.equal(placeRequests.length,3);
    assert.notEqual(placeRequests[0].p_request_id,placeRequests[2].p_request_id,'Intentional identical reorder reused a completed request id.');
    assert.equal(tables.orders.length,2);
    await page.getByRole('button',{name:'Search',exact:true}).click();
    await page.getByRole('checkbox',{name:/Extra plantain/}).click();
    await page.getByRole('button',{name:'Increase quantity',exact:true}).click();
    await page.getByRole('button',{name:'Add to basket · ₦12,000',exact:true}).click();
    await page.getByRole('button',{name:'Basket (2)',exact:true}).click();
    await page.getByRole('radio',{name:/Work recipient/}).click();
    await page.getByRole('button',{name:'Check delivery and total',exact:true}).click();
    await page.getByRole('button',{name:'Continue to checkout',exact:true}).click();
    await page.getByRole('radio',{name:/Pay online with Bachs/}).click();
    await expect(page.getByText('Delivery & Payment',{exact:true})).toBeVisible();
    await page.getByRole('button',{name:'Make Payment · ₦13,500',exact:true}).click();
    await expect(page.getByText('awaiting payment',{exact:true}).first()).toBeVisible();
    assert.equal(placeRequests.at(-1).p_payment_method,'bachs');
    assert.equal(placeRequests.at(-1).p_expected_total_kobo,1350000);
    await page.getByRole('button',{name:'Pay securely with Bachs',exact:true}).click();
    await expect(page.getByRole('alert')).toContainText('payment link could not be verified');
    assert.equal(page.context().pages().length,1,'Unverified checkout URL opened a popup.');
    checkoutUrl='https://checkout.bachs.io/c/browser-test';
    const popupPromise=page.waitForEvent('popup');
    await page.getByRole('button',{name:'Pay securely with Bachs',exact:true}).click();
    const popup=await popupPromise;
    await expect(popup.getByRole('heading',{name:'Sandbox payment submitted'})).toBeVisible();
    await popup.close();
    assert.equal(checkoutRequests.length,2);assert.equal(checkoutRequests[1].order_id,tables.orders[2].id);
    await expect(page.getByText('awaiting payment',{exact:true}).first()).toBeVisible();
    assert.equal(tables.orders[2].payment_status,'pending','Checkout redirect marked the order paid.');
    tables.orders[2].status='placed'; tables.orders[2].payment_status='paid';
    await page.reload();
    await expect(page.getByText('Payment paid',{exact:true})).toBeVisible();
    await expect(page.getByRole('button',{name:'Pay securely with Bachs',exact:true})).toHaveCount(0);
    await mkdir('test-results', { recursive: true });
    await page.screenshot({ path: 'test-results/customer-live.png', fullPage: true });
    assert.deepEqual(errors, []);
    console.log('Customer live cash and Bachs checkout, trusted URL, webhook-authoritative payment, persistence, quote races, retry, reorder, receipt/PIN, and cancellation passed with mocked transport.');
  } finally { await browser?.close(); server.kill(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
