const axios = require('axios');
const xml2js = require('xml2js');

// 샘플 데모 시험일정 데이터베이스 (API 키 미설정 또는 공공데이터포털 데이터 0건 시 백업 지원)
const SAMPLE_EXAM_SCHEDULES = [
  // 국가기술자격 (T)
  {
    implYy: '2025',
    implSeq: 1,
    qualgbCd: 'T',
    qualgbNm: '국가기술자격',
    description: '2025년 정기 기사 1회',
    docRegStartDt: '20250113',
    docRegEndDt: '20250116',
    docExamStartDt: '20250215',
    docExamEndDt: '20250307',
    docPassDt: '20250319',
    pracRegStartDt: '20250331',
    pracRegEndDt: '20250403',
    pracExamStartDt: '20250426',
    pracExamEndDt: '20250516',
    pracPassDt: '20250618'
  },
  {
    implYy: '2025',
    implSeq: 2,
    qualgbCd: 'T',
    qualgbNm: '국가기술자격',
    description: '2025년 정기 기능사 1회',
    docRegStartDt: '20250106',
    docRegEndDt: '20250109',
    docExamStartDt: '20250119',
    docExamEndDt: '20250208',
    docPassDt: '20250226',
    pracRegStartDt: '20250310',
    pracRegEndDt: '20250313',
    pracExamStartDt: '20250405',
    pracExamEndDt: '20250423',
    pracPassDt: '20250508'
  },
  {
    implYy: '2025',
    implSeq: 3,
    qualgbCd: 'T',
    qualgbNm: '국가기술자격',
    description: '2025년 정기 기사 2회',
    docRegStartDt: '20250414',
    docRegEndDt: '20250417',
    docExamStartDt: '20250510',
    docExamEndDt: '20250530',
    docPassDt: '20250611',
    pracRegStartDt: '20250623',
    pracRegEndDt: '20250626',
    pracExamStartDt: '20250719',
    pracExamEndDt: '20250808',
    pracPassDt: '20250910'
  },
  {
    implYy: '2026',
    implSeq: 1,
    qualgbCd: 'T',
    qualgbNm: '국가기술자격',
    description: '2026년 정기 기사 1회',
    docRegStartDt: '20260112',
    docRegEndDt: '20260115',
    docExamStartDt: '20260214',
    docExamEndDt: '20260306',
    docPassDt: '20260318',
    pracRegStartDt: '20260330',
    pracRegEndDt: '20260402',
    pracExamStartDt: '20260425',
    pracExamEndDt: '20260515',
    pracPassDt: '20260617'
  },

  // 과정평가형자격 (C)
  {
    implYy: '2025',
    implSeq: 1,
    qualgbCd: 'C',
    qualgbNm: '과정평가형자격',
    description: '2025년 과정평가형 자격 외부평가 1회차',
    docRegStartDt: '20250120',
    docRegEndDt: '20250124',
    docExamStartDt: '20250222',
    docExamEndDt: '20250222',
    docPassDt: '20250314',
    pracRegStartDt: '',
    pracRegEndDt: '',
    pracExamStartDt: '',
    pracExamEndDt: '',
    pracPassDt: ''
  },
  {
    implYy: '2025',
    implSeq: 2,
    qualgbCd: 'C',
    qualgbNm: '과정평가형자격',
    description: '2025년 과정평가형 자격 외부평가 2회차',
    docRegStartDt: '20250421',
    docRegEndDt: '20250425',
    docExamStartDt: '20250524',
    docExamEndDt: '20250524',
    docPassDt: '20250613',
    pracRegStartDt: '',
    pracRegEndDt: '',
    pracExamStartDt: '',
    pracExamEndDt: '',
    pracPassDt: ''
  },
  {
    implYy: '2026',
    implSeq: 1,
    qualgbCd: 'C',
    qualgbNm: '과정평가형자격',
    description: '2026년 과정평가형 자격 외부평가 1회차',
    docRegStartDt: '20260119',
    docRegEndDt: '20260123',
    docExamStartDt: '20260221',
    docExamEndDt: '20260221',
    docPassDt: '20260313',
    pracRegStartDt: '',
    pracRegEndDt: '',
    pracExamStartDt: '',
    pracExamEndDt: '',
    pracPassDt: ''
  },

  // 일학습병행자격 (W)
  {
    implYy: '2025',
    implSeq: 1,
    qualgbCd: 'W',
    qualgbNm: '일학습병행자격',
    description: '2025년 일학습병행 자격 평가 1회차',
    docRegStartDt: '20250203',
    docRegEndDt: '20250207',
    docExamStartDt: '20250301',
    docExamEndDt: '20250315',
    docPassDt: '20250328',
    pracRegStartDt: '',
    pracRegEndDt: '',
    pracExamStartDt: '',
    pracExamEndDt: '',
    pracPassDt: ''
  },
  {
    implYy: '2025',
    implSeq: 2,
    qualgbCd: 'W',
    qualgbNm: '일학습병행자격',
    description: '2025년 일학습병행 자격 평가 2회차',
    docRegStartDt: '20250506',
    docRegEndDt: '20250509',
    docExamStartDt: '20250607',
    docExamEndDt: '20250621',
    docPassDt: '20250704',
    pracRegStartDt: '',
    pracRegEndDt: '',
    pracExamStartDt: '',
    pracExamEndDt: '',
    pracPassDt: ''
  },
  {
    implYy: '2026',
    implSeq: 1,
    qualgbCd: 'W',
    qualgbNm: '일학습병행자격',
    description: '2026년 일학습병행 자격 평가 1회차',
    docRegStartDt: '20260202',
    docRegEndDt: '20260206',
    docExamStartDt: '20260228',
    docExamEndDt: '20260314',
    docPassDt: '20260327',
    pracRegStartDt: '',
    pracRegEndDt: '',
    pracExamStartDt: '',
    pracExamEndDt: '',
    pracPassDt: ''
  },

  // 국가전문자격 (S)
  {
    implYy: '2025',
    implSeq: 1,
    qualgbCd: 'S',
    qualgbNm: '국가전문자격',
    description: '2025년 제36회 공인중개사 시험',
    docRegStartDt: '20250811',
    docRegEndDt: '20250815',
    docExamStartDt: '20251025',
    docExamEndDt: '20251025',
    docPassDt: '20251126',
    pracRegStartDt: '',
    pracRegEndDt: '',
    pracExamStartDt: '',
    pracExamEndDt: '',
    pracPassDt: ''
  },
  {
    implYy: '2025',
    implSeq: 1,
    qualgbCd: 'S',
    qualgbNm: '국가전문자격',
    description: '2025년 제62회 세무사 1차 및 2차 시험',
    docRegStartDt: '20250324',
    docRegEndDt: '20250328',
    docExamStartDt: '20250503',
    docExamEndDt: '20250503',
    docPassDt: '20250604',
    pracRegStartDt: '20250707',
    pracRegEndDt: '20250711',
    pracExamStartDt: '20250809',
    pracExamEndDt: '20250809',
    pracPassDt: '20251112'
  },
  {
    implYy: '2026',
    implSeq: 1,
    qualgbCd: 'S',
    qualgbNm: '국가전문자격',
    description: '2026년 제37회 공인중개사 시험',
    docRegStartDt: '20260810',
    docRegEndDt: '20260814',
    docExamStartDt: '20261024',
    docExamEndDt: '20261024',
    docPassDt: '20261125',
    pracRegStartDt: '',
    pracRegEndDt: '',
    pracExamStartDt: '',
    pracExamEndDt: '',
    pracPassDt: ''
  }
];

function getSampleItems(implYy, qualgbCd) {
  let filtered = SAMPLE_EXAM_SCHEDULES;

  if (implYy) {
    filtered = filtered.filter((item) => item.implYy === String(implYy));
    if (filtered.length === 0) {
      filtered = SAMPLE_EXAM_SCHEDULES;
    }
  }

  if (qualgbCd) {
    filtered = filtered.filter((item) => item.qualgbCd === qualgbCd);
  }

  return filtered;
}

function normalizeServiceKey(serviceKeyEnv) {
  let cleanServiceKey = serviceKeyEnv.trim();
  if (cleanServiceKey.includes('%')) {
    try {
      cleanServiceKey = decodeURIComponent(cleanServiceKey);
    } catch (e) {
      // keep original
    }
  }
  return cleanServiceKey;
}

function extractItems(rawItems) {
  if (!rawItems) return [];
  // 공공데이터포털 JSON: body.items 가 배열인 경우
  if (Array.isArray(rawItems)) return rawItems;
  // XML/일부 JSON: body.items.item
  if (rawItems.item !== undefined) {
    return Array.isArray(rawItems.item) ? rawItems.item : [rawItems.item];
  }
  // 단일 객체로 온 경우
  if (typeof rawItems === 'object' && (rawItems.implYy || rawItems.qualgbCd)) {
    return [rawItems];
  }
  return [];
}

async function parseApiResponse(data) {
  let items = [];
  let totalCount = 0;

  if (typeof data === 'string' && data.trim().startsWith('<')) {
    const parser = new xml2js.Parser({ explicitArray: false });
    const parsedXml = await parser.parseStringPromise(data);
    const body = parsedXml?.response?.body || parsedXml?.body;
    if (body) {
      totalCount = parseInt(body.totalCount || 0, 10);
      items = extractItems(body.items);
    }
  } else if (typeof data === 'object' && data !== null) {
    // 실제 API: { header, body: { items: [...] } }
    // 문서/구형: { response: { body: { items: { item: [...] } } } }
    const body = data.response?.body || data.body;
    if (body) {
      totalCount = parseInt(body.totalCount || 0, 10);
      items = extractItems(body.items);
    }
  }

  return { items, totalCount };
}

/**
 * 공공데이터포털 시험일정 조회
 * @param {object} query - { implYy, qualgbCd, jmCd, numOfRows, pageNo }
 * @param {string} serviceKeyEnv - process.env.SERVICE_KEY
 */
async function getExamSchedule(query = {}, serviceKeyEnv) {
  const {
    implYy,
    qualgbCd,
    jmCd,
    numOfRows = 50,
    pageNo = 1
  } = query;

  const targetYear = implYy || '2026';
  // 공공데이터포털 제한: numOfRows 최대 50
  const safeNumOfRows = Math.min(Math.max(parseInt(numOfRows, 10) || 50, 1), 50);

  if (!serviceKeyEnv || serviceKeyEnv === 'YOUR_SERVICE_KEY' || serviceKeyEnv.trim() === '') {
    const demoItems = getSampleItems(targetYear, qualgbCd);
    return {
      success: true,
      isDemoData: true,
      message: '공공데이터포털 SERVICE_KEY가 설정되지 않아 샘플 시험일정 데이터를 표시합니다.',
      totalCount: demoItems.length,
      count: demoItems.length,
      items: demoItems
    };
  }

  try {
    const cleanServiceKey = normalizeServiceKey(serviceKeyEnv);
    const apiBaseUrl = 'https://apis.data.go.kr/B490007/qualExamSchd/getQualExamSchdList';
    const queryParams = new URLSearchParams({
      serviceKey: cleanServiceKey,
      numOfRows: String(safeNumOfRows),
      pageNo: String(pageNo),
      dataFormat: 'json',
      implYy: String(targetYear)
    });

    if (qualgbCd) queryParams.append('qualgbCd', qualgbCd);
    if (jmCd) queryParams.append('jmCd', jmCd);

    const requestUrl = `${apiBaseUrl}?${queryParams.toString()}`;
    console.log(`[API Live Request] implYy=${targetYear}, qualgbCd=${qualgbCd || 'ALL'}, numOfRows=${safeNumOfRows}`);

    const response = await axios.get(requestUrl, {
      timeout: 10000,
      headers: {
        Accept: 'application/json, text/xml, */*'
      }
    });

    const resultCode = response.data?.header?.resultCode
      || response.data?.response?.header?.resultCode;
    if (resultCode && resultCode !== '00') {
      const resultMsg = response.data?.header?.resultMsg
        || response.data?.response?.header?.resultMsg
        || 'UNKNOWN';
      console.error(`[API Business Error] resultCode=${resultCode}, msg=${resultMsg}`);
    }

    const { items, totalCount } = await parseApiResponse(response.data);

    if (items && items.length > 0) {
      return {
        success: true,
        isDemoData: false,
        totalCount,
        count: items.length,
        items
      };
    }

    console.log('[Fallback] API returned 0 items. Providing sample demo items.');
    const fallbackItems = getSampleItems(targetYear, qualgbCd);
    return {
      success: true,
      isDemoData: true,
      message: `공공데이터포털 실시간 데이터가 준비 중이어서 ${targetYear}년 시험일정 샘플 데이터를 표시합니다.`,
      totalCount: fallbackItems.length,
      count: fallbackItems.length,
      items: fallbackItems
    };
  } catch (error) {
    console.error('[API Live Error - Fallback to Sample]', error.message);
    const fallbackItems = getSampleItems(targetYear, qualgbCd);
    return {
      success: true,
      isDemoData: true,
      message: '공공데이터포털 승인 대기 중으로 시험일정 샘플 데이터를 표시합니다.',
      totalCount: fallbackItems.length,
      count: fallbackItems.length,
      items: fallbackItems
    };
  }
}

module.exports = {
  getExamSchedule,
  getSampleItems,
  SAMPLE_EXAM_SCHEDULES
};
