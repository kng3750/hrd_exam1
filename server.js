const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { getExamSchedule } = require('./lib/examScheduleService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API 라우트 — 환경변수 SERVICE_KEY로 공공데이터포털 호출
app.get('/api/exam-schedule', async (req, res) => {
  const result = await getExamSchedule(req.query, process.env.SERVICE_KEY);
  res.json(result);
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`===================================================`);
    console.log(`🚀 한국산업인력공단 시험일정 조회 서버 가동 중`);
    console.log(`🌐 접속 주소: http://localhost:${PORT}`);
    console.log(`===================================================`);
  });
}

module.exports = app;
