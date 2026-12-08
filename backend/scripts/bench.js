require('dotenv').config();

const BASE_URL = `http://localhost:${process.env.PORT || 5000}/api/v1`;

async function timedGetHubs() {
  const start = performance.now();
  const res = await fetch(`${BASE_URL}/hubs`);
  const ms = Number((performance.now() - start).toFixed(2));
  const xCache = res.headers.get('x-cache') || 'NONE';
  await res.json();
  return { ms, xCache };
}

async function main() {
  try {
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'agent@swiftparcel.in',
        password: 'Agent@123',
      }),
    });
    const loginData = await loginRes.json();
    if (!loginRes.ok) {
      throw new Error(`Agent login failed: ${loginData.message}`);
    }

    const token = loginData.token;
    const initial = await fetch(`${BASE_URL}/hubs`).then((r) => r.json());
    if (!initial.hubs || initial.hubs.length === 0) {
      throw new Error('No hubs found. Run npm run seed first.');
    }
    const targetHubId = initial.hubs[0]._id;

    const missTimes = [];
    for (let i = 0; i < 3; i += 1) {
      // Toggle hub twice (or once) so cache.del('hubs:all') runs and operational state stays intact
      await fetch(`${BASE_URL}/hubs/${targetHubId}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetch(`${BASE_URL}/hubs/${targetHubId}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });

      const reading = await timedGetHubs();
      missTimes.push(reading);
    }

    const hitTimes = [];
    for (let i = 0; i < 3; i += 1) {
      const reading = await timedGetHubs();
      hitTimes.push(reading);
    }

    const avgMiss = (
      missTimes.reduce((sum, item) => sum + item.ms, 0) / missTimes.length
    ).toFixed(2);
    const avgHit = (
      hitTimes.reduce((sum, item) => sum + item.ms, 0) / hitTimes.length
    ).toFixed(2);

    console.log('\nGET /api/v1/hubs Cache Benchmark\n');
    console.log('| Run | X-Cache: MISS (ms) | X-Cache: HIT (ms) |');
    console.log('| --- | ------------------ | ----------------- |');
    for (let i = 0; i < 3; i += 1) {
      console.log(
        `| Run ${i + 1} | ${missTimes[i].ms} (${missTimes[i].xCache}) | ${hitTimes[i].ms} (${hitTimes[i].xCache}) |`
      );
    }
    console.log(`| **Average** | **${avgMiss} ms** | **${avgHit} ms** |\n`);
  } catch (err) {
    console.error('Benchmark failed:', err.message);
    process.exitCode = 1;
  }
}

main();
