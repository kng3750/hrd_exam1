const axios = require('axios');

async function testApi() {
  const serviceKey = process.env.SERVICE_KEY || 'YOUR_SERVICE_KEY';
  console.log('Testing with ServiceKey:', serviceKey === 'YOUR_SERVICE_KEY' ? 'NOT SET (Mock mode test)' : 'SET');

  const years = [2026, 2025, 2024, 2023];

  for (const year of years) {
    try {
      const url = `https://apis.data.go.kr/B490007/qualExamSchd/getQualExamSchdList?serviceKey=${encodeURIComponent(serviceKey)}&numOfRows=10&pageNo=1&dataFormat=json&implYy=${year}`;
      console.log(`\n--- Fetching year ${year} ---`);
      console.log(`URL: ${url}`);
      const res = await axios.get(url, { timeout: 5000 });
      console.log(`Status: ${res.status}`);
      console.log('Data summary:', typeof res.data === 'string' ? res.data.substring(0, 200) : JSON.stringify(res.data).substring(0, 200));
    } catch (err) {
      console.log(`Year ${year} failed:`, err.message);
    }
  }
}

testApi();
