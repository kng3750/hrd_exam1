const express = require('express');
const cors = require('cors');
const axios = require('axios');
const xml2js = require('xml2js');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
// 정적 파일 서빙 경로를 absolute path로 지정하여 Vercel Serverless 호환성 확보
app.use(express.static(path.join(__dirname, 'public')));

// 공공데이터포털 API 프록시 엔드포인트
app.get('/api/exam-schedule', async (req, res) => {
  try {
    const serviceKeyEnv = process.env.SERVICE_KEY;
    const { implYy, qualgbCd, jmCd, numOfRows = 50, pageNo = 1 } = req.query;

    if (!implYy) {
      return res.status(400).json({
        success: false,
        message: '시행년도(implYy)는 필수 입력 항목입니다.'
      });
    }

    if (!serviceKeyEnv || serviceKeyEnv === 'YOUR_SERVICE_KEY' || serviceKeyEnv.trim() === '') {
      return res.status(200).json({
        success: false,
        isKeyMissing: true,
        message: 'Vercel 대시보드(Settings > Environment Variables) 또는 .env 파일에 SERVICE_KEY를 설정해 주세요.',
        items: []
      });
    }

    // 공공데이터포털 서비스키 특수문자 이중 인코딩(Double Encoding) 방지 정제
    let cleanServiceKey = serviceKeyEnv.trim();
    try {
      // 이미 인코딩된 키인 경우 한 번 디코딩 후 정제
      if (cleanServiceKey.includes('%')) {
        cleanServiceKey = decodeURIComponent(cleanServiceKey);
      }
    } catch (e) {
      console.warn('ServiceKey decode fallback:', e.message);
    }

    // HTTPS 보안 요청 주소 사용
    const apiBaseUrl = 'https://apis.data.go.kr/B490007/qualExamSchd/getQualExamSchdList';

    // 쿼리 파라미터 직접 조립 (Axios params의 자동 인코딩으로 인한 오류 수수 방지)
    const queryParams = new URLSearchParams({
      serviceKey: cleanServiceKey,
      numOfRows: numOfRows.toString(),
      pageNo: pageNo.toString(),
      dataFormat: 'json',
      implYy: implYy.toString()
    });

    if (qualgbCd) queryParams.append('qualgbCd', qualgbCd);
    if (jmCd) queryParams.append('jmCd', jmCd);

    const requestUrl = `${apiBaseUrl}?${queryParams.toString()}`;
    console.log(`[API Request] Fetching: implYy=${implYy}, qualgbCd=${qualgbCd || 'ALL'}, jmCd=${jmCd || 'ALL'}`);

    const response = await axios.get(requestUrl, {
      timeout: 12000,
      headers: {
        'Accept': 'application/json, text/xml, */*',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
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
          message: `공공데이터포털 API 오류: ${errMsg} (SERVICE_KEY를 확인해 주세요)`,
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
        message: '등록되지 않거나 잘못된 SERVICE_KEY입니다. Vercel 환경 변수에 올바른 공공데이터포털 인증키를 등록해 주세요.',
        items: []
      });
    }

    return res.status(500).json({
      success: false,
      message: `API 통신 오류: ${error.message}`,
      items: []
    });
  }
});

// 루트 요청 시 index.html 서빙 (Vercel Serverless 대응)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 로컬 직접 실행 시에만 포트 바인딩
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`===================================================`);
    console.log(`🚀 한국산업인력공단 시험일정 조회 서버 가동 시작`);
    console.log(`🌐 접속 주소: http://localhost:${PORT}`);
    console.log(`===================================================`);
  });
}

module.exports = app;
