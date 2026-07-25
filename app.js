/**
 * Penilaian Rekan Kerja - Penerapan 5 Budaya Organisasi BPS
 * App Logic with Admin Dashboard, Leaderboard Rekap Poin & Triwulan Management
 */

// List of all official 26 BPS employees
const PEGAWAI_LIST = [
  "Mustapa Kamal SE",
  "Abdul Rajak",
  "Soffia Zaronah Desky A.Md.",
  "Irwan Jaya Deski A.Md.Kep.",
  "Hendra Syah Putra",
  "Sehrul Amri A.Md",
  "Hasbi Adami S.Sos.",
  "Alifah Suhaila A.Md.Stat.",
  "Nur Asiah Pulungan A. Md",
  "Sanrianika Simarmata S.Stat.",
  "Indri Hafsari S.Si.",
  "Titianingrum SST",
  "Tri Widiantoro SST, M.Stat",
  "Novita Sari S.Si.",
  "Aditya Faizal Arifin S.Tr.Stat.",
  "Efriandi S.Tr.Stat.",
  "Muhammad Imam Al Matin S.Tr.Stat.",
  "Santi Maudila Putri S.Tr.Stat.",
  "Fika Fuza Syahdana S.Tr.Stat.",
  "Suhada",
  "Azhari",
  "Ahmad Dani",
  "Hajidan Saidi",
  "Idrus Sardi",
  "Chici Freni",
  "Hervan Syachri"
];

// Questions map
const QUESTIONS_MAP = [
  { qid: "1172764076", entry: "entry.1172764076", label: "Budaya 1 - Q1: Teladan & Kedisiplinan", step: 1 },
  { qid: "1655685933", entry: "entry.1655685933", label: "Budaya 1 - Q2: Energi Positif & Rangkul Teman", step: 1 },
  { qid: "1440772113", entry: "entry.1440772113", label: "Budaya 1 - Q3: Enak Diajak Diskusi & Solutif", step: 1 },
  { qid: "241218252", entry: "entry.241218252", label: "Budaya 2 - Q1: Sat-Set & Tanggung Jawab", step: 2 },
  { qid: "838929953", entry: "entry.838929953", label: "Budaya 2 - Q2: Trik Kerja Praktis & Cerdas", step: 2 },
  { qid: "1624184153", entry: "entry.1624184153", label: "Budaya 2 - Q3: Tenang & Rapi Under Deadline", step: 2 },
  { qid: "1601728395", entry: "entry.1601728395", label: "Budaya 3 - Q1: Penyampaian Jelas & Enak", step: 3 },
  { qid: "616248580", entry: "entry.616248580", label: "Budaya 3 - Q2: Fast Response & Asik Kerja Sama", step: 3 },
  { qid: "1697765697", entry: "entry.1697765697", label: "Budaya 3 - Q3: Adem & Pinter Masukan", step: 3 },
  { qid: "1482525708", entry: "entry.1482525708", label: "Budaya 4 - Q1: Teliti & Minim Salah Data", step: 4 },
  { qid: "1754737579", entry: "entry.1754737579", label: "Budaya 4 - Q2: Rajin Cek Ulang Data", step: 4 },
  { qid: "1016816015", entry: "entry.1016816015", label: "Budaya 5 - Q1: Ide Baru & Kreatif", step: 5 },
  { qid: "924751973", entry: "entry.924751973", label: "Budaya 5 - Q2: Jago Tools & Inovasi Baru", step: 5 }
];

let currentStep = 0;
const TOTAL_STEPS = 7;

// Active Quarter & State Storage
let activeQuarter = "TRIWULAN III";
let participantStatus = {};
let evaluationSubmissions = [];

// === GANTI URL INI SETELAH DEPLOY APPS SCRIPT ===
// Setelah deploy Google Apps Script, paste URL-nya di sini.
// Contoh: 'https://script.google.com/macros/s/AKfycbxXXXX/exec'
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyhT-j2FDKY0pyUOy89fLVTQEUmL1EJ2GPwQIOqc5zGl5ISWVJQB1Lmw9EKOJAvQM9Kww/exec';

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initQuarterState();
  initParticipantStatus();
  loadSubmissionsData();
  populateEvaluatorOptions();
  updateAllRankSelectOptions();
  restoreLocalDraft();
  updateStepUI();
  setupEventListeners();
});

// ==========================================
// 1. STATE & QUARTER MANAGEMENT
// ==========================================
function initQuarterState() {
  const savedQuarter = localStorage.getItem('bps_active_quarter');
  if (savedQuarter) {
    activeQuarter = savedQuarter;
  }
  updateQuarterUI();
}

function updateQuarterUI() {
  document.getElementById('headerQuarterBadge').textContent = activeQuarter;
  document.getElementById('introQuarterText').textContent = activeQuarter;
  document.getElementById('modalQuarterLabel').textContent = activeQuarter;
  document.getElementById('rekapQuarterTitle').textContent = `Hasil Rekapitulasi Poin - ${activeQuarter}`;
  
  const sel = document.getElementById('selectQuarterActive');
  if (sel) sel.value = activeQuarter;
}

function initParticipantStatus() {
  const savedKey = `bps_participant_status_${activeQuarter.replace(/\s+/g, '_')}`;
  const saved = localStorage.getItem(savedKey);
  
  participantStatus = {};
  if (saved) {
    try { participantStatus = JSON.parse(saved); } catch (e) {}
  }

  PEGAWAI_LIST.forEach(nama => {
    if (participantStatus[nama] === undefined) {
      participantStatus[nama] = false;
    }
  });
}

function saveParticipantStatus() {
  const savedKey = `bps_participant_status_${activeQuarter.replace(/\s+/g, '_')}`;
  localStorage.setItem(savedKey, JSON.stringify(participantStatus));
}

function loadSubmissionsData() {
  const savedKey = `bps_evaluations_${activeQuarter.replace(/\s+/g, '_')}`;
  const saved = localStorage.getItem(savedKey);
  evaluationSubmissions = [];
  if (saved) {
    try { evaluationSubmissions = JSON.parse(saved); } catch (e) {}
  }
}

function saveSubmissionsData() {
  const savedKey = `bps_evaluations_${activeQuarter.replace(/\s+/g, '_')}`;
  localStorage.setItem(savedKey, JSON.stringify(evaluationSubmissions));
}

// ==========================================
// 2. POPULATE & FILTER EMPLOYEE OPTIONS
// ==========================================
function populateEvaluatorOptions() {
  const select = document.getElementById('entry_332363972');
  if (!select) return;

  select.innerHTML = '<option value="" disabled selected>-- Pilih Nama Anda --</option>';
  PEGAWAI_LIST.forEach(nama => {
    const opt = document.createElement('option');
    opt.value = nama;
    opt.textContent = nama;
    select.appendChild(opt);
  });
}

function updateAllRankSelectOptions() {
  const selectedEvaluator = document.getElementById('entry_332363972')?.value || "";
  const rankSelects = document.querySelectorAll('.rank-select');

  rankSelects.forEach(select => {
    const currentValue = select.value;
    const rankNum = select.getAttribute('data-rank');

    select.innerHTML = `<option value="" disabled ${!currentValue ? 'selected' : ''}>-- Pilih Pegawai --</option>`;

    PEGAWAI_LIST.forEach(nama => {
      if (nama === selectedEvaluator) return; // Self-exclusion

      const opt = document.createElement('option');
      opt.value = nama;
      opt.textContent = nama;
      if (nama === currentValue) {
        opt.selected = true;
      }
      select.appendChild(opt);
    });
  });
}

// ==========================================
// 3. THEME & EVENT LISTENERS
// ==========================================
function initTheme() {
  const savedTheme = localStorage.getItem('bps_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);

  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('bps_theme', next);
    updateThemeIcon(next);
  });
}

function updateThemeIcon(theme) {
  const icon = document.querySelector('#themeToggleBtn i');
  if (icon) icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
}

function setupEventListeners() {
  // Evaluator change
  document.getElementById('entry_332363972').addEventListener('change', () => {
    updateAllRankSelectOptions();
    saveLocalDraft();
    updateProgressBar();
  });

  // Rank select change
  document.querySelectorAll('.rank-select').forEach(select => {
    select.addEventListener('change', (e) => {
      const qid = e.target.getAttribute('data-qid');
      validateRankUniqueness(qid, e.target);
      updateQuestionCardStatus(qid);
      saveLocalDraft();
      updateProgressBar();
    });
  });

  // Navigation
  document.getElementById('btnNext').addEventListener('click', () => {
    if (validateStep(currentStep)) {
      if (currentStep < TOTAL_STEPS - 1) {
        currentStep++;
        updateStepUI();
        saveLocalDraft();
      }
    }
  });

  document.getElementById('btnPrev').addEventListener('click', () => {
    if (currentStep > 0) {
      currentStep--;
      updateStepUI();
    }
  });

  // Stepper dots
  document.querySelectorAll('.step-dot').forEach(dot => {
    dot.addEventListener('click', () => {
      const targetStep = parseInt(dot.getAttribute('data-step'));
      if (targetStep < currentStep) {
        currentStep = targetStep;
        updateStepUI();
      } else if (targetStep > currentStep) {
        if (validateStepRange(currentStep, targetStep - 1)) {
          currentStep = targetStep;
          updateStepUI();
        }
      }
    });
  });

  // Monitoring Modal
  const monitoringModal = document.getElementById('monitoringModal');
  document.getElementById('btnMonitoringModal').addEventListener('click', () => {
    renderMonitoringModal();
    monitoringModal.classList.add('active');
  });

  document.getElementById('btnCloseMonitoringModal').addEventListener('click', () => {
    monitoringModal.classList.remove('active');
  });

  document.getElementById('searchPegawaiInput').addEventListener('input', (e) => {
    renderMonitoringList(e.target.value);
  });

  // Admin Modal
  const adminModal = document.getElementById('adminModal');
  document.getElementById('btnAdminModal').addEventListener('click', () => {
    document.getElementById('adminPinView').style.display = 'block';
    document.getElementById('adminDashboardView').style.display = 'none';
    document.getElementById('adminPinInput').value = '';
    adminModal.classList.add('active');
  });

  document.getElementById('btnCloseAdminModal').addEventListener('click', () => {
    adminModal.classList.remove('active');
  });

  document.getElementById('btnAuthAdmin').addEventListener('click', authAdminPin);
  document.getElementById('adminPinInput').addEventListener('keyup', (e) => {
    if (e.key === 'Enter') authAdminPin();
  });

  // Admin Tabs
  document.querySelectorAll('.admin-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.admin-tabs .tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
      
      btn.classList.add('active');
      const targetTab = btn.getAttribute('data-tab');
      document.getElementById(targetTab)?.classList.add('active');
    });
  });

  // Active Quarter Change
  document.getElementById('selectQuarterActive').addEventListener('change', (e) => {
    activeQuarter = e.target.value;
    localStorage.setItem('bps_active_quarter', activeQuarter);
    updateQuarterUI();
    initParticipantStatus();
    loadSubmissionsData();
    renderLeaderboardTable();
    alert(`Periode aktif berhasil diubah ke: ${activeQuarter}`);
  });

  // Reset Quarter Status + All Data
  document.getElementById('btnResetQuarterStatus').addEventListener('click', () => {
    if (confirm(`⚠️ PERHATIAN!\n\nApakah Anda yakin ingin RESET SEMUA DATA untuk ${activeQuarter}?\n\n• Status partisipasi seluruh 26 pegawai → 0\n• Data rekap poin lokal → dihapus\n\nTindakan ini tidak dapat dibatalkan!`)) {
      // Reset participant status
      PEGAWAI_LIST.forEach(nama => participantStatus[nama] = false);
      saveParticipantStatus();
      // Also reset local evaluation submissions for this quarter
      evaluationSubmissions = [];
      saveSubmissionsData();
      renderMonitoringModal();
      renderLeaderboardTable();
      alert(`✅ Semua data ${activeQuarter} berhasil di-reset!\nStatus partisipasi dan rekap poin telah dikosongkan.`);
    }
  });

  // Export CSV
  document.getElementById('btnExportRekapCsv').addEventListener('click', exportLeaderboardCsv);

  // Submit button
  document.getElementById('btnSubmitForm').addEventListener('click', submitEvaluationForm);

  // Reset Form
  document.getElementById('btnResetNewSubmit').addEventListener('click', () => {
    if (confirm("Apakah Anda yakin ingin mengisi penilaian baru?")) {
      localStorage.removeItem('bps_penilaian_draft');
      document.getElementById('evaluationForm').reset();
      document.querySelectorAll('.rank-select').forEach(s => s.value = '');
      document.querySelectorAll('.question-card').forEach(el => el.classList.remove('answered-complete'));
      currentStep = 0;
      updateAllRankSelectOptions();
      updateStepUI();
    }
  });
}

// ==========================================
// 4. ADMIN AUTHENTICATION & REKAP ENGINE
// ==========================================
function authAdminPin() {
  const inputPin = document.getElementById('adminPinInput').value;
  // Default PIN 1234
  if (inputPin === '1234' || inputPin === 'admin' || inputPin === 'bps') {
    document.getElementById('adminPinView').style.display = 'none';
    document.getElementById('adminDashboardView').style.display = 'block';
    renderLeaderboardTable();
  } else {
    alert("PIN Admin Salah. Silakan coba lagi (Default: 1234).");
  }
}

function renderLeaderboardTable() {
  const tbody = document.getElementById('leaderboardTbody');
  if (!tbody) return;

  tbody.innerHTML = '';

  // Calculate Points per Employee
  const scores = {};
  PEGAWAI_LIST.forEach(nama => {
    scores[nama] = { totalPoints: 0, r1Count: 0, r2Count: 0, r3Count: 0 };
  });

  evaluationSubmissions.forEach(sub => {
    if (sub.ranks) {
      Object.keys(sub.ranks).forEach(qid => {
        const qRanks = sub.ranks[qid];
        if (qRanks['1'] && scores[qRanks['1']]) {
          scores[qRanks['1']].totalPoints += 3;
          scores[qRanks['1']].r1Count++;
        }
        if (qRanks['2'] && scores[qRanks['2']]) {
          scores[qRanks['2']].totalPoints += 2;
          scores[qRanks['2']].r2Count++;
        }
        if (qRanks['3'] && scores[qRanks['3']]) {
          scores[qRanks['3']].totalPoints += 1;
          scores[qRanks['3']].r3Count++;
        }
      });
    }
  });

  // Sort by Total Points descending
  const sorted = Object.keys(scores).map(nama => ({
    nama,
    ...scores[nama]
  })).sort((a, b) => b.totalPoints - a.totalPoints);

  sorted.forEach((item, index) => {
    const tr = document.createElement('tr');
    let rankTrophy = `${index + 1}`;
    if (index === 0) rankTrophy = '<span class="rank-trophy trophy-1">🥇 1</span>';
    else if (index === 1) rankTrophy = '<span class="rank-trophy trophy-2">🥈 2</span>';
    else if (index === 2) rankTrophy = '<span class="rank-trophy trophy-3">🥉 3</span>';

    tr.innerHTML = `
      <td><strong>${rankTrophy}</strong></td>
      <td><strong>${item.nama}</strong></td>
      <td><span class="status-badge success font-bold">${item.totalPoints} Poin</span></td>
      <td>${item.r1Count} x (3pt)</td>
      <td>${item.r2Count} x (2pt)</td>
      <td>${item.r3Count} x (1pt)</td>
    `;
    tbody.appendChild(tr);
  });
}

function exportLeaderboardCsv() {
  const scores = {};
  PEGAWAI_LIST.forEach(nama => {
    scores[nama] = { totalPoints: 0, r1Count: 0, r2Count: 0, r3Count: 0 };
  });

  evaluationSubmissions.forEach(sub => {
    if (sub.ranks) {
      Object.keys(sub.ranks).forEach(qid => {
        const qRanks = sub.ranks[qid];
        if (qRanks['1'] && scores[qRanks['1']]) {
          scores[qRanks['1']].totalPoints += 3; scores[qRanks['1']].r1Count++;
        }
        if (qRanks['2'] && scores[qRanks['2']]) {
          scores[qRanks['2']].totalPoints += 2; scores[qRanks['2']].r2Count++;
        }
        if (qRanks['3'] && scores[qRanks['3']]) {
          scores[qRanks['3']].totalPoints += 1; scores[qRanks['3']].r3Count++;
        }
      });
    }
  });

  const sorted = Object.keys(scores).map(nama => ({
    nama, ...scores[nama]
  })).sort((a, b) => b.totalPoints - a.totalPoints);

  let csv = `Peringkat,Nama Pegawai,Total Poin,Jumlah Pilihan 1 (3pt),Jumlah Pilihan 2 (2pt),Jumlah Pilihan 3 (1pt)\n`;
  sorted.forEach((item, idx) => {
    csv += `${idx + 1},"${item.nama}",${item.totalPoints},${item.r1Count},${item.r2Count},${item.r3Count}\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `Rekap_Pegawai_Teladan_${activeQuarter.replace(/\s+/g, '_')}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ==========================================
// 5. VALIDATION & STEP NAVIGATION
// ==========================================
function validateRankUniqueness(qid, targetSelect) {
  const qGroup = document.getElementById(`qGroup_${qid}`);
  if (!qGroup) return;

  const r1 = qGroup.querySelector('.rank-select[data-rank="1"]').value;
  const r2 = qGroup.querySelector('.rank-select[data-rank="2"]').value;
  const r3 = qGroup.querySelector('.rank-select[data-rank="3"]').value;

  const selectedValues = [r1, r2, r3].filter(v => v !== "");
  const duplicates = selectedValues.filter((item, index) => selectedValues.indexOf(item) !== index);

  if (duplicates.length > 0) {
    alert(`Perhatian: Nama "${targetSelect.value}" sudah Anda pilih di urutan lain dalam pertanyaan ini. Pilihan 1, 2, dan 3 dalam 1 pertanyaan HARUS orang yang berbeda.`);
    targetSelect.value = "";
  }
}

function updateQuestionCardStatus(qid) {
  const qGroup = document.getElementById(`qGroup_${qid}`);
  if (!qGroup) return;

  const r1 = qGroup.querySelector('.rank-select[data-rank="1"]').value;
  const r2 = qGroup.querySelector('.rank-select[data-rank="2"]').value;
  const r3 = qGroup.querySelector('.rank-select[data-rank="3"]').value;

  if (r1 && r2 && r3) qGroup.classList.add('answered-complete');
  else qGroup.classList.remove('answered-complete');
}

function updateStepUI() {
  document.querySelectorAll('.form-step-panel').forEach(panel => panel.classList.remove('active'));

  const activePanel = document.getElementById(`step${currentStep}`);
  if (activePanel) activePanel.classList.add('active');

  document.querySelectorAll('.step-dot').forEach(dot => {
    const stepNum = parseInt(dot.getAttribute('data-step'));
    dot.classList.remove('active', 'completed');
    if (stepNum === currentStep) dot.classList.add('active');
    else if (stepNum < currentStep) dot.classList.add('completed');
  });

  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');
  const btnSubmit = document.getElementById('btnSubmitForm');
  const stickyFooter = document.getElementById('stickyFooter');

  btnPrev.disabled = currentStep === 0;

  if (currentStep === TOTAL_STEPS - 1) {
    btnNext.style.display = 'none';
    btnSubmit.style.display = 'inline-flex';
    renderSummaryGrid();
  } else if (currentStep === 7) {
    stickyFooter.style.display = 'none';
  } else {
    btnNext.style.display = 'inline-flex';
    btnSubmit.style.display = 'none';
    stickyFooter.style.display = 'block';
  }

  document.getElementById('stepBadge').textContent = `Langkah ${currentStep + 1} dari ${TOTAL_STEPS}`;
  document.getElementById('footerStepText').textContent = `Tahap ${currentStep + 1} dari ${TOTAL_STEPS}`;

  updateProgressBar();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function validateStep(stepIndex) {
  if (stepIndex === 0) {
    const evaluator = document.getElementById('entry_332363972').value;
    if (!evaluator) {
      alert("Silakan pilih Nama Anda terlebih dahulu sebagai Penilai.");
      return false;
    }
    return true;
  }

  const panel = document.getElementById(`step${stepIndex}`);
  if (!panel) return true;

  const questionCards = panel.querySelectorAll('.question-card');
  let isValid = true;

  questionCards.forEach(card => {
    const r1 = card.querySelector('.rank-select[data-rank="1"]').value;
    const r2 = card.querySelector('.rank-select[data-rank="2"]').value;
    const r3 = card.querySelector('.rank-select[data-rank="3"]').value;

    if (!r1 || !r2 || !r3) {
      isValid = false;
      card.style.borderColor = 'var(--danger)';
    } else {
      card.style.borderColor = '';
    }
  });

  if (!isValid) {
    alert("Harap lengkapi seluruh Pilihan 1 (3 Poin), Pilihan 2 (2 Poin), dan Pilihan 3 (1 Poin) pada semua pertanyaan di halaman ini.");
  }

  return isValid;
}

function validateStepRange(fromStep, toStep) {
  for (let s = fromStep; s <= toStep; s++) {
    if (!validateStep(s)) return false;
  }
  return true;
}

function updateProgressBar() {
  let totalSlots = QUESTIONS_MAP.length * 3;
  let filledSlots = 0;

  QUESTIONS_MAP.forEach(q => {
    const qGroup = document.getElementById(`qGroup_${q.qid}`);
    if (qGroup) {
      if (qGroup.querySelector('.rank-select[data-rank="1"]').value) filledSlots++;
      if (qGroup.querySelector('.rank-select[data-rank="2"]').value) filledSlots++;
      if (qGroup.querySelector('.rank-select[data-rank="3"]').value) filledSlots++;
    }
  });

  const percent = Math.round((filledSlots / totalSlots) * 100);
  document.getElementById('progressFill').style.width = `${percent}%`;
  document.getElementById('percentBadge').textContent = `${percent}% Selesai`;
}

// ==========================================
// 6. SUMMARY RENDERER (STEP 6)
// ==========================================
function renderSummaryGrid() {
  const evaluatorName = document.getElementById('entry_332363972').value || '-';
  document.getElementById('summaryEvaluatorName').textContent = evaluatorName;

  const gridContainer = document.getElementById('summaryListGrid');
  gridContainer.innerHTML = '';

  QUESTIONS_MAP.forEach(q => {
    const qGroup = document.getElementById(`qGroup_${q.qid}`);
    const r1 = qGroup?.querySelector('.rank-select[data-rank="1"]').value || '-';
    const r2 = qGroup?.querySelector('.rank-select[data-rank="2"]').value || '-';
    const r3 = qGroup?.querySelector('.rank-select[data-rank="3"]').value || '-';

    const block = document.createElement('div');
    block.className = 'summary-q-block';
    block.innerHTML = `
      <div class="summary-q-title">${q.label}</div>
      <div class="summary-ranks-flex">
        <span class="summary-rank-tag rank-1-badge">🥇 3 Poin: ${r1}</span>
        <span class="summary-rank-tag rank-2-badge">🥈 2 Poin: ${r2}</span>
        <span class="summary-rank-tag rank-3-badge">🥉 1 Poin: ${r3}</span>
      </div>
    `;
    gridContainer.appendChild(block);
  });
}

// ==========================================
// 7. SUBMISSION HANDLER
// ==========================================
async function submitEvaluationForm() {
  const confirmCb = document.getElementById('confirmCheckbox');
  if (!confirmCb.checked) {
    alert("Silakan centang persetujuan pernyataan terlebih dahulu.");
    confirmCb.focus();
    return;
  }

  const evaluator = document.getElementById('entry_332363972').value;

  const currentSubmission = {
    evaluator,
    quarter: activeQuarter,
    timestamp: new Date().toISOString(),
    ranks: {}
  };

  // Build form data payload
  const formData = new FormData();
  formData.append('entry.332363972', evaluator);

  QUESTIONS_MAP.forEach(q => {
    const qGroup = document.getElementById(`qGroup_${q.qid}`);
    const r1 = qGroup?.querySelector('.rank-select[data-rank="1"]').value || "";
    const r2 = qGroup?.querySelector('.rank-select[data-rank="2"]').value || "";
    const r3 = qGroup?.querySelector('.rank-select[data-rank="3"]').value || "";

    currentSubmission.ranks[q.qid] = { '1': r1, '2': r2, '3': r3 };

    // Format: "1. Nama A (3 Poin) | 2. Nama B (2 Poin) | 3. Nama C (1 Poin)"
    const answerText = `1. ${r1} (3 Poin) | 2. ${r2} (2 Poin) | 3. ${r3} (1 Poin)`;
    formData.append(q.entry, answerText);
  });

  // Save to local evaluation submissions pool
  evaluationSubmissions.push(currentSubmission);
  saveSubmissionsData();

  const btnSubmit = document.getElementById('btnSubmitForm');
  btnSubmit.disabled = true;
  btnSubmit.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Mengirim ke Google Form...`;

  // Submit data
  if (APPS_SCRIPT_URL && APPS_SCRIPT_URL.trim() !== '') {
    // Mode 1: Kirim via Apps Script Web App (JSON) - LEBIH ANDAL
    try {
      await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' }, // Apps Script butuh text/plain bukan application/json untuk no-cors
        body: JSON.stringify({
          evaluator,
          quarter: activeQuarter,
          timestamp: new Date().toISOString(),
          ranks: currentSubmission.ranks
        })
      });
    } catch (err) {
      console.log('Apps Script submission attempted:', err);
    }
  } else {
    // Mode 2: Fallback - Kirim langsung ke Google Form (no-cors, tidak bisa dikonfirmasi)
    const GOOGLE_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSeI6GP6ZSu8tfpfypM7Yiq0cXafSQLACOuzCKfyqw6SIMvdqw/formResponse';
    try {
      await fetch(GOOGLE_FORM_URL, {
        method: 'POST',
        mode: 'no-cors',
        body: formData
      });
    } catch (e) {
      console.log('Google Form fallback submission attempted.', e);
    }
  }

  // Mark evaluator as Submitted
  markParticipantSubmitted(evaluator);

  currentStep = 7;
  updateStepUI();

  document.getElementById('receiptEvaluator').textContent = evaluator;
  document.getElementById('receiptQuarterText').textContent = activeQuarter;
  document.getElementById('receiptTimestamp').textContent = new Date().toLocaleString('id-ID', {
    dateStyle: 'full',
    timeStyle: 'medium'
  });

  if (typeof confetti === 'function') {
    confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
  }

  localStorage.removeItem('bps_penilaian_draft');
}

// ==========================================
// 8. PARTICIPANT MONITORING SYSTEM
// ==========================================
function markParticipantSubmitted(nama) {
  if (nama) {
    participantStatus[nama] = true;
    saveParticipantStatus();
  }
}

function renderMonitoringModal() {
  let sudahCount = 0;
  PEGAWAI_LIST.forEach(nama => {
    if (participantStatus[nama]) sudahCount++;
  });

  document.getElementById('statTotalPegawai').textContent = PEGAWAI_LIST.length;
  document.getElementById('statSudahNgisi').textContent = sudahCount;
  document.getElementById('statBelumNgisi').textContent = PEGAWAI_LIST.length - sudahCount;

  renderMonitoringList();
}

function renderMonitoringList(query = '') {
  const container = document.getElementById('pegawaiStatusContainer');
  container.innerHTML = '';

  const filtered = PEGAWAI_LIST.filter(nama => nama.toLowerCase().includes(query.toLowerCase()));

  filtered.forEach(nama => {
    const isDone = !!participantStatus[nama];
    const row = document.createElement('div');
    row.className = 'pegawai-status-row';
    row.innerHTML = `
      <span class="pegawai-name">${nama}</span>
      <span class="badge-status ${isDone ? 'sudah' : 'belum'}" data-nama="${nama}">
        ${isDone ? '<i class="fa-solid fa-check"></i> Sudah Mengisi' : '<i class="fa-solid fa-clock"></i> Belum Mengisi'}
      </span>
    `;

    row.querySelector('.badge-status').style.cursor = 'default';

    container.appendChild(row);
  });
}

// ==========================================
// 9. LOCAL DRAFT PERSISTENCE
// ==========================================
function saveLocalDraft() {
  const draft = {
    evaluator: document.getElementById('entry_332363972')?.value || "",
    ranks: {}
  };

  document.querySelectorAll('.rank-select').forEach(select => {
    const qid = select.getAttribute('data-qid');
    const rank = select.getAttribute('data-rank');
    if (!draft.ranks[qid]) draft.ranks[qid] = {};
    draft.ranks[qid][rank] = select.value;
  });

  localStorage.setItem('bps_penilaian_draft', JSON.stringify(draft));
}

function restoreLocalDraft() {
  const saved = localStorage.getItem('bps_penilaian_draft');
  if (!saved) return;

  try {
    const draft = JSON.parse(saved);
    if (draft.evaluator) {
      document.getElementById('entry_332363972').value = draft.evaluator;
      updateAllRankSelectOptions();
    }

    if (draft.ranks) {
      Object.keys(draft.ranks).forEach(qid => {
        const ranksObj = draft.ranks[qid];
        Object.keys(ranksObj).forEach(rank => {
          const select = document.querySelector(`.rank-select[data-qid="${qid}"][data-rank="${rank}"]`);
          if (select && ranksObj[rank]) {
            select.value = ranksObj[rank];
          }
        });
        updateQuestionCardStatus(qid);
      });
    }
    updateProgressBar();
  } catch (e) {
    console.error('Error restoring draft:', e);
  }
}
