const { getExamSchedule } = require('../../lib/examScheduleService');

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'GET, OPTIONS'
};

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: jsonHeaders, body: '' };
  }

  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      headers: jsonHeaders,
      body: JSON.stringify({ success: false, message: 'Method Not Allowed' })
    };
  }

  try {
    const query = event.queryStringParameters || {};
    const result = await getExamSchedule(query, process.env.SERVICE_KEY);

    return {
      statusCode: 200,
      headers: jsonHeaders,
      body: JSON.stringify(result)
    };
  } catch (error) {
    console.error('[Netlify Function Error]', error);
    return {
      statusCode: 500,
      headers: jsonHeaders,
      body: JSON.stringify({
        success: false,
        message: '시험일정 조회 중 오류가 발생했습니다.',
        items: []
      })
    };
  }
};
