document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const searchForm = document.getElementById('searchForm');
  const implYyInput = document.getElementById('implYy');
  const qualgbCdSelect = document.getElementById('qualgbCd');
  const jmCdInput = document.getElementById('jmCd');
  const btnSearch = document.getElementById('btnSearch');

  const keyNoticeBanner = document.getElementById('keyNoticeBanner');
  const keyNoticeMessage = document.getElementById('keyNoticeMessage');

  const resultCountBadge = document.getElementById('resultCountBadge');
  const btnViewCard = document.getElementById('btnViewCard');
  const btnViewTable = document.getElementById('btnViewTable');

  const loadingSpinner = document.getElementById('loadingSpinner');
  const emptyState = document.getElementById('emptyState');

  const cardViewContainer = document.getElementById('cardViewContainer');
  const tableViewContainer = document.getElementById('tableViewContainer');
  const tableBody = document.getElementById('tableBody');

  const chipButtons = document.querySelectorAll('.chip-btn');

  // Active View State ('card' | 'table')
  let activeView = 'card';
  let currentItems = [];

  // Initialize Default Year (Current Year)
  const currentYear = new Date().getFullYear();
  implYyInput.value = currentYear;

  // Initial Fetch on Page Load
  fetchExamSchedule();

  // Event Listeners
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    fetchExamSchedule();
  });

  // View Toggle Buttons
  btnViewCard.addEventListener('click', () => {
    setViewMode('card');
  });

  btnViewTable.addEventListener('click', () => {
    setViewMode('table');
  });

  // Quick Chip Buttons Listener
  chipButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const code = btn.getAttribute('data-code');
      jmCdInput.value = code;
      fetchExamSchedule();
    });
  });

  // View Mode Switcher
  function setViewMode(mode) {
    activeView = mode;
    if (mode === 'card') {
      btnViewCard.classList.add('active');
      btnViewTable.classList.remove('active');
      cardViewContainer.classList.remove('hidden');
      tableViewContainer.classList.add('hidden');
    } else {
      btnViewTable.classList.add('active');
      btnViewCard.classList.remove('active');
      tableViewContainer.classList.remove('hidden');
      cardViewContainer.classList.add('hidden');
    }
  }

  // Date Formatting Helper (e.g. 20260107 -> 2026-01-07)
  function formatDate(dateStr) {
    if (!dateStr || typeof dateStr !== 'string' || dateStr.trim() === '') {
      return null;
    }
    const cleanStr = dateStr.trim();
    if (cleanStr.length === 8 && !isNaN(cleanStr)) {
      return `${cleanStr.substring(0, 4)}-${cleanStr.substring(4, 6)}-${cleanStr.substring(6, 8)}`;
    }
    return cleanStr;
  }

  // Helper for Date Range Display
  function formatDateRange(startDt, endDt) {
    const formattedStart = formatDate(startDt);
    const formattedEnd = formatDate(endDt);

    if (formattedStart && formattedEnd) {
      if (formattedStart === formattedEnd) return formattedStart;
      return `${formattedStart} ~ ${formattedEnd}`;
    } else if (formattedStart) {
      return `${formattedStart} ~`;
    } else if (formattedEnd) {
      return `~ ${formattedEnd}`;
    }
    return null;
  }

  // Qualification Code Label and CSS Badge Helper
  function getQualgbInfo(code, name) {
    if (name) return { name, badgeClass: getBadgeClass(code) };

    switch (code) {
      case 'T':
        return { name: '국가기술자격', badgeClass: 'badge-t' };
      case 'C':
        return { name: '과정평가형자격', badgeClass: 'badge-c' };
      case 'W':
        return { name: '일학습병행자격', badgeClass: 'badge-w' };
      case 'S':
        return { name: '국가전문자격', badgeClass: 'badge-s' };
      default:
        return { name: code ? `자격구분(${code})` : '국가자격', badgeClass: 'badge-default' };
    }
  }

  function getBadgeClass(code) {
    switch (code) {
      case 'T': return 'badge-t';
      case 'C': return 'badge-c';
      case 'W': return 'badge-w';
      case 'S': return 'badge-s';
      default: return 'badge-default';
    }
  }

  // Fetch Exam Schedule Data from Backend Proxy API
  async function fetchExamSchedule() {
    const implYy = implYyInput.value.trim();
    const qualgbCd = qualgbCdSelect.value;
    const jmCd = jmCdInput.value.trim();

    if (!implYy) {
      alert('시행년도를 입력해 주세요.');
      return;
    }

    // Reset UI state
    showLoading(true);
    keyNoticeBanner.classList.add('hidden');
    cardViewContainer.innerHTML = '';
    tableBody.innerHTML = '';
    emptyState.classList.add('hidden');
    resultCountBadge.textContent = '0건';

    try {
      const params = new URLSearchParams({
        implYy: implYy,
        numOfRows: '100'
      });
      if (qualgbCd) params.append('qualgbCd', qualgbCd);
      if (jmCd) params.append('jmCd', jmCd);

      const response = await fetch(`/api/exam-schedule?${params.toString()}`);
      const result = await response.json();

      showLoading(false);

      // Handle Key Missing or Key Error State
      if (result.isKeyMissing || (result.message && result.message.includes('SERVICE_KEY'))) {
        keyNoticeMessage.textContent = result.message;
        keyNoticeBanner.classList.remove('hidden');
      }

      if (!result.success) {
        emptyState.classList.remove('hidden');
        return;
      }

      currentItems = result.items || [];
      resultCountBadge.textContent = `${currentItems.length}건`;

      if (currentItems.length === 0) {
        emptyState.classList.remove('hidden');
        return;
      }

      // Render Cards & Table
      renderCardView(currentItems);
      renderTableView(currentItems);

    } catch (error) {
      console.error('Fetch error:', error);
      showLoading(false);
      emptyState.classList.remove('hidden');
      keyNoticeMessage.textContent = '서버 통신 오류가 발생했습니다. Vercel 배포 상태 및 API 키 설정을 확인해 주세요.';
      keyNoticeBanner.classList.remove('hidden');
    }
  }

  function showLoading(isLoading) {
    if (isLoading) {
      loadingSpinner.classList.remove('hidden');
      btnSearch.disabled = true;
      btnSearch.style.opacity = '0.7';
    } else {
      loadingSpinner.classList.add('hidden');
      btnSearch.disabled = false;
      btnSearch.style.opacity = '1';
    }
  }

  // Render Card View Layout
  function renderCardView(items) {
    cardViewContainer.innerHTML = '';

    items.forEach((item) => {
      const implSeq = item.implSeq || item.description || '시행회차 미상';
      const description = item.description || item.implNm || '한국산업인력공단 국가자격 시험일정';
      const qualgbCd = item.qualgbCd || qualgbCdSelect.value;
      const qualgbNm = item.qualgbNm;
      const qualInfo = getQualgbInfo(qualgbCd, qualgbNm);

      // 필기 정보
      const docRegRange = formatDateRange(item.docRegStartDt, item.docRegEndDt);
      const docExamRange = formatDateRange(item.docExamStartDt, item.docExamEndDt);
      const docPassDt = formatDate(item.docPassDt);
      const hasDocInfo = docRegRange || docExamRange || docPassDt;

      // 실기 정보
      const pracRegRange = formatDateRange(item.pracRegStartDt, item.pracRegEndDt);
      const pracExamRange = formatDateRange(item.pracExamStartDt, item.pracExamEndDt);
      const pracPassDt = formatDate(item.pracPassDt);
      const hasPracInfo = pracRegRange || pracExamRange || pracPassDt;

      const card = document.createElement('div');
      card.className = 'exam-card';

      card.innerHTML = `
        <div class="card-header-row">
          <div class="card-title-group">
            <h3>${description}</h3>
            <p class="card-desc">시행회차: <strong>${implSeq}회</strong></p>
          </div>
          <span class="type-badge ${qualInfo.badgeClass}">${qualInfo.name}</span>
        </div>

        <!-- 필기 시험 일정 블록 -->
        <div class="schedule-block">
          <div class="schedule-block-title title-doc">
            <i class="fa-solid fa-pen-to-square"></i>
            <span>필기 / 1차 시험 일정</span>
          </div>
          ${hasDocInfo ? `
            <div class="date-row">
              <span class="date-label"><i class="fa-regular fa-file-lines"></i> 원서접수</span>
              <span class="date-val">${docRegRange || '-'}</span>
            </div>
            <div class="date-row">
              <span class="date-label"><i class="fa-regular fa-calendar-check"></i> 시험기간</span>
              <span class="date-val">${docExamRange || '-'}</span>
            </div>
            <div class="date-row">
              <span class="date-label"><i class="fa-solid fa-trophy"></i> 합격자 발표</span>
              <span class="date-val highlight-pass">${docPassDt || '-'}</span>
            </div>
          ` : `
            <div class="not-applicable">필기 시험 데이터 없음 / 해당 없음</div>
          `}
        </div>

        <!-- 실기 / 면접 시험 일정 블록 -->
        <div class="schedule-block">
          <div class="schedule-block-title title-prac">
            <i class="fa-solid fa-gears"></i>
            <span>실기 / 면접 일정</span>
          </div>
          ${hasPracInfo ? `
            <div class="date-row">
              <span class="date-label"><i class="fa-regular fa-file-lines"></i> 원서접수</span>
              <span class="date-val">${pracRegRange || '-'}</span>
            </div>
            <div class="date-row">
              <span class="date-label"><i class="fa-regular fa-calendar-check"></i> 시험기간</span>
              <span class="date-val">${pracExamRange || '-'}</span>
            </div>
            <div class="date-row">
              <span class="date-label"><i class="fa-solid fa-trophy"></i> 합격자 발표</span>
              <span class="date-val highlight-pass">${pracPassDt || '-'}</span>
            </div>
          ` : `
            <div class="not-applicable">실기 시험 데이터 없음 / 해당 없음</div>
          `}
        </div>
      `;

      cardViewContainer.appendChild(card);
    });
  }

  // Render Table View Layout
  function renderTableView(items) {
    tableBody.innerHTML = '';

    items.forEach((item) => {
      const implSeq = item.implSeq || '-';
      const description = item.description || item.implNm || '-';
      const qualgbCd = item.qualgbCd || qualgbCdSelect.value;
      const qualgbNm = item.qualgbNm;
      const qualInfo = getQualgbInfo(qualgbCd, qualgbNm);

      const docRegRange = formatDateRange(item.docRegStartDt, item.docRegEndDt) || '-';
      const docExamRange = formatDateRange(item.docExamStartDt, item.docExamEndDt) || '-';
      const docPassDt = formatDate(item.docPassDt) || '-';

      const pracRegRange = formatDateRange(item.pracRegStartDt, item.pracRegEndDt) || '-';
      const pracExamRange = formatDateRange(item.pracExamStartDt, item.pracExamEndDt) || '-';
      const pracPassDt = formatDate(item.pracPassDt) || '-';

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${implSeq}회</strong></td>
        <td><span class="type-badge ${qualInfo.badgeClass}">${qualInfo.name}</span></td>
        <td>${description}</td>
        <td class="cell-date">${docRegRange}</td>
        <td class="cell-date">${docExamRange}</td>
        <td class="cell-date cell-pass">${docPassDt}</td>
        <td class="cell-date">${pracRegRange}</td>
        <td class="cell-date">${pracExamRange}</td>
        <td class="cell-date cell-pass">${pracPassDt}</td>
      `;

      tableBody.appendChild(tr);
    });
  }
});
