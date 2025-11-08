// Simple API smoke test script
// Usage: node tools/api-test.js
const base = 'http://localhost:5154/api';

async function run() {
  try {
    console.log('1) POST /auth/login');
    const login = await fetch(`${base}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@evtrade.com', password: 'Admin123!' })
    });
    console.log('Login status:', login.status);
    const loginBody = await login.json().catch(() => null);
    console.log('Login body:', loginBody);
    const token = loginBody?.token;
    if (!token) {
      console.error('No token received, aborting tests.');
      process.exitCode = 2;
      return;
    }

    const headers = { 'Authorization': 'Bearer ' + token, 'Accept': 'application/json' };

    console.log('\n2) GET /notifications');
    const notif = await fetch(`${base}/notifications`, { headers });
    console.log('Notifications status:', notif.status);
    const notifBody = await notif.text().catch(() => '');
    console.log('Notifications body:', notifBody);

    console.log('\n3) GET /favorites');
    const fav = await fetch(`${base}/favorites`, { headers });
    console.log('Favorites status:', fav.status);
    const favBody = await fav.text().catch(() => '');
    console.log('Favorites body:', favBody);

    console.log('\n4) POST /favorites { listingId: 1 }');
    const add = await fetch(`${base}/favorites`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ listingId: 1 })
    });
    console.log('Favorites POST status:', add.status);
    console.log('Favorites POST body:', await add.text().catch(() => ''));

    console.log('\n5) DELETE /favorites/1');
    const del = await fetch(`${base}/favorites/1`, { method: 'DELETE', headers });
    console.log('Favorites DELETE status:', del.status);
    console.log('Favorites DELETE body:', await del.text().catch(() => ''));

    console.log('\nFinished tests.');
  } catch (err) {
    console.error('Test error:', err);
    process.exitCode = 1;
  }
}

run();
