const express = require('express');
const cors = require('cors');
const axios = require('axios');
const xml2js = require('xml2js');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 공공데이터포털 API 프록시 엔드포인트
app.get('/api/exam-schedule', async (req, res) => {
  try {
    const serviceKey = process.env.SERVICE_KEY;
    const { implYy, qualgbCd, jmCd, numOfRows = 50, pageNo = 1 } = req.query;

    if (!implYy) {
      return res.status(400).json({
        success: false,
        message: '시행년도(implYy)는 필수 입력 항목입니다.'
      });
    }

    if (!serviceKey || serviceKey === 'YOUR_SERVICE_KEY') {
      return res.status(200).json({
        success: false,
        isKeyMissing: true,
        message: '.env 파일 또는 Vercel 환경변수에 발급받으신 SERVICE_KEY를 설정해 주세요.',
        items: []
      });
    }

    const apiBaseUrl = 'http://apis.data.go.kr/B490007/qualExamSchd/getQualExamSchdList';

    // 요청 파라미터 구성
    const params = {
      serviceKey: serviceKey,
      numOfRows: numOfRows,
      pageNo: pageNo,
      dataFormat: 'json',
      implYy: implYy
    };

    if (qualgbCd) params.qualgbCd = qualgbCd;
    if (jmCd) params.jmCd = jmCd;

    console.log(`[API Request] Fetching exam schedule for year: ${implYy}, qualgbCd: ${qualgbCd || 'ALL'}, jmCd: ${jmCd || 'ALL'}`);

    const response = await axios.get(apiBaseUrl, {
      params,
      timeout: 10000,
      headers: {
        'Accept': 'application/json, text/xml, */*'
      }
    });

    let data = response.data;
    let items = [];
    let totalCount = 0;

    // 만약 응답 데이터가 XML 문자열인 경우 JSON 파싱 진행
    if (typeof data === 'string' && data.trim().startsWith('<')) {
      const parser = new xml2js.Parser({ explicitArray: false });
      const parsedXml = await parser.parseStringPromise(data);
      
      if (parsedXml && parsedXml.response) {
        const body = parsedXml.response.body;
        totalCount = parseInt(body?.totalCount || 0, 10);
        
        if (body && body.items && body.items.item) {
          items = Array.isArray(body.items.item) ? body.items.item : [body.items.item];
        }
      } else if (parsedXml && parsedXml.OpenAPI_ServiceResponse) {
        const errMsg = parsedXml.OpenAPI_ServiceResponse.cmmMsgHeader?.errMsg || 'OpenAPI 서비스 에러';
        return res.status(200).json({
          success: false,
          message: `공공데이터포털 API 오류: ${errMsg}`,
          items: []
        });
      }
    } else if (typeof data === 'object') {
      // JSON 응답인 경우
      const responseBody = data.response?.body;
      if (responseBody) {
        totalCount = responseBody.totalCount || 0;
        if (responseBody.items && responseBody.items.item) {
          items = Array.isArray(responseBody.items.item) ? responseBody.items.item : [responseBody.items.item];
        }
      } else if (data.response?.header) {
        const header = data.response.header;
        if (header.resultCode !== '00') {
          return res.status(200).json({
            success: false,
            message: `API 응답 오류 [${header.resultCode}]: ${header.resultMsg}`,
            items: []
          });
        }
      }
    }

    return res.json({
      success: true,
      totalCount,
      count: items.length,
      items
    });

  } catch (error) {
    console.error('[API Error]', error.message);

    if (error.response && typeof error.response.data === 'string' && error.response.data.includes('SERVICE_KEY_IS_NOT_REGISTERED_ERROR')) {
      return res.status(200).json({
        success: false,
        message: '등록되지 않거나 잘못된 SERVICE_KEY입니다. 공공데이터포털에서 활용 신청 상태를 확인해 주세요.',
        items: []
      });
    }

    return res.status(500).json({
      success: false,
      message: `서버 내부 오류: ${error.message}`,
      items: []
    });
  }
});

// 로컬 직접 실행 시에만 포트 바인딩 (Vercel Serverless 호출 시 불필요)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`===================================================`);
    console.log(`🚀 한국산업인력공단 시험일정 조회 서버 가동 시작`);
    console.log(`🌐 접속 주소: http://localhost:${PORT}`);
    console.log(`===================================================`);
  });
}

module.exports = app;
