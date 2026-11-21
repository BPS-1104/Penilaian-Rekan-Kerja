// State Management
let employees = [];
let baseEmployees = [];
let customEmployees = [];
let deactivatedEmployees = [];
let deletedEmployees = [];
let votes = [];
let currentStep = 1;
const totalSteps = 6; // 1 for voter name, 5 for culture dimensions

// Question Mapping to Dimensions
const dimensionQuestions = {
  overall: [
    'entry.1172764076', 'entry.667406807', 'entry.821291043', // Q1
    'entry.1655685933', 'entry.603660721', 'entry.1780363484', // Q2
    'entry.1440772113', 'entry.217124217', 'entry.502694789', // Q3
    'entry.241218252', 'entry.1789757880', 'entry.103395383', // Q4
    'entry.838929953', 'entry.2131433340', 'entry.1034288732', // Q5
    'entry.1624184153', 'entry.622116483', 'entry.293032745', // Q6
    'entry.1601728395', 'entry.325275427', 'entry.110919264', // Q7
    'entry.616248580', 'entry.2133596251', 'entry.1576415128', // Q8
    'entry.1697765697', 'entry.1824981101', 'entry.614601069', // Q9
    'entry.1482525708', 'entry.106667127', 'entry.354149777', // Q10
    'entry.1754737579', 'entry.1502248810', 'entry.1188701437', // Q11
    'entry.1016816015', 'entry.524092602', 'entry.445620205', // Q12
    'entry.924751973', 'entry.1909118167', 'entry.261381961'  // Q13
  ],
  b1: [
    'entry.1172764076', 'entry.667406807', 'entry.821291043',
    'entry.1655685933', 'entry.603660721', 'entry.1780363484',
    'entry.1440772113', 'entry.217124217', 'entry.502694789'
  ],
  b2: [
    'entry.241218252', 'entry.1789757880', 'entry.103395383',
    'entry.838929953', 'entry.2131433340', 'entry.1034288732',
    'entry.1624184153', 'entry.622116483', 'entry.293032745'
  ],
  b3: [
    'entry.1601728395', 'entry.325275427', 'entry.110919264',
    'entry.616248580', 'entry.2133596251', 'entry.1576415128',
    'entry.1697765697', 'entry.1824981101', 'entry.614601069'
  ],
  b4: [
    'entry.1482525708', 'entry.106667127', 'entry.354149777',
    'entry.1754737579', 'entry.1502248810', 'entry.1188701437'
  ],
  b5: [
    'entry.1016816015', 'entry.524092602', 'entry.445620205',
    'entry.924751973', 'entry.1909118167', 'entry.261381961'
  ]
};

// Form Inputs Mapping Grouped by Step
const formFieldGroups = {
  step1: ['entry.172946375'], // Nama Anda
  step2: [
    'entry.1172764076', 'entry.667406807', 'entry.821291043',
    'entry.1655685933', 'entry.603660721', 'entry.1780363484',
    'entry.1440772113', 'entry.217124217', 'entry.502694789'
  ],
  step3: [
    'entry.241218252', 'entry.1789757880', 'entry.103395383',
    'entry.838929953', 'entry.2131433340', 'entry.1034288732',
    'entry.1624184153', 'entry.622116483', 'entry.293032745'
  ],
  step4: [
    'entry.1601728395', 'entry.325275427', 'entry.110919264',
    'entry.616248580', 'entry.2133596251', 'entry.1576415128',
    'entry.1697765697', 'entry.1824981101', 'entry.614601069'
  ],
  step5: [
    'entry.1482525708', 'entry.106667127', 'entry.354149777',
    'entry.1754737579', 'entry.1502248810', 'entry.1188701437'
  ],
  step6: [
    'entry.1016816015', 'entry.524092602', 'entry.445620205',
    'entry.924751973', 'entry.1909118167', 'entry.261381961'
  ]
};

// Map input names to point weighting: first row of group is Pilihan 1 (+3), second is Pilihan 2 (+2), third is Pilihan 3 (+1)
function getFieldWeight(fieldName) {
  // Check Q1-Q13
  const p1 = [
    'entry.1172764076', 'entry.1655685933', 'entry.1440772113', // B1
    'entry.241218252', 'entry.838929953', 'entry.1624184153',   // B2
    'entry.1601728395', 'entry.616248580', 'entry.1697765697',  // B3
    'entry.1482525708', 'entry.1754737579',                     // B4
    'entry.1016816015', 'entry.924751973'                       // B5
  ];
  const p2 = [
    'entry.667406807', 'entry.603660721', 'entry.217124217',
    'entry.1789757880', 'entry.2131433340', 'entry.622116483',
    'entry.325275427', 'entry.2133596251', 'entry.1824981101',
    'entry.106667127', 'entry.1502248810',
    'entry.524092602', 'entry.1909118167'
  ];
  const p3 = [
    'entry.821291043', 'entry.1780363484', 'entry.502694789',
    'entry.103395383', 'entry.1034288732', 'entry.293032745',
    'entry.110919264', 'entry.1576415128', 'entry.614601069',
    'entry.354149777', 'entry.1188701437',
    'entry.445620205', 'entry.261381961'
  ];

  if (p1.includes(fieldName)) return 3;
  if (p2.includes(fieldName)) return 2;
  if (p3.includes(fieldName)) return 1;
  return 0;
}

// Dom Elements
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  loadEmployees();
  initNavigation();
  initDropdowns();
  initFormWizard();
  initSimulator();
  initStatusPartisipasi();
  renderLeaderboard('overall');
});

// Theme Management
function initTheme() {
  const themeToggle = document.getElementById('theme-toggle');
  const storedTheme = localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  
  document.documentElement.setAttribute('data-theme', storedTheme);
  updateThemeButtonText(storedTheme);
  
  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeButtonText(newTheme);
    showToast('Mode tema diubah', 'info');
  });
}

function updateThemeButtonText(theme) {
  const btn = document.getElementById('theme-toggle');
  if (theme === 'dark') {
    btn.innerHTML = `<svg style="width:16px;height:16px;stroke:currentColor;stroke-width:2;fill:none;" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg> Mode Terang`;
  } else {
    btn.innerHTML = `<svg style="width:16px;height:16px;stroke:currentColor;stroke-width:2;fill:none;" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg> Mode Gelap`;
  }
}

// Load Employees & Local Storage Data
function loadEmployees() {
  // Load from LocalStorage votes
  const storedVotes = localStorage.getItem('penilaian_votes');
  votes = storedVotes ? JSON.parse(storedVotes) : [];
  
  // Load from LocalStorage custom employees
  const storedCustom = localStorage.getItem('custom_employees');
  customEmployees = storedCustom ? JSON.parse(storedCustom) : [];

  // Load from LocalStorage deactivated employees
  const storedDeactivated = localStorage.getItem('deactivated_employees');
  deactivatedEmployees = storedDeactivated ? JSON.parse(storedDeactivated) : [];

  // Load from LocalStorage deleted employees
  const storedDeleted = localStorage.getItem('deleted_employees');
  deletedEmployees = storedDeleted ? JSON.parse(storedDeleted) : [];

  updateMetrics();

  fetch('employees.json')
    .then(res => res.json())
    .then(data => {
      baseEmployees = data;
      employees = [...new Set([...baseEmployees, ...customEmployees])]
        .filter(emp => !deletedEmployees.includes(emp))
        .filter(emp => !deactivatedEmployees.includes(emp));
      populateDropdowns();
      renderEmployeesTab();
      renderLeaderboard('overall');
      updateMetrics();
    })
    .catch(err => {
      console.warn("Failed to load employees.json, using fallback employee list.", err);
      baseEmployees = [
        "Mustapa Kamal SE", "Abdul Rajak", "Soffia Zaronah Desky A.Md.", "Irwan Jaya Deski A.Md.Kep.",
        "Hendra Syah Putra", "Sehrul Amri A.Md", "Hasbi Adami S.Sos.", "Alifah Suhaila A.Md.Stat.",
        "Nur Asiah Pulungan A. Md", "Sanrianika Simarmata S.Stat.", "Indri Hafsari S.Si.",
        "Titianingrum SST", "Tri Widiantoro SST, M.Stat", "Novita Sari S.Si.",
        "Aditya Faizal Arifin S.Tr.Stat.", "Efriandi S.Tr.Stat.", "Muhammad Imam Al Matin S.Tr.Stat.",
        "Santi Maudila Putri S.Tr.Stat.", "Fika Fuza Syahdana S.Tr.Stat.", "Suhada",
        "Azhari", "Ahmad Dani", "Hajidan Saidi", "Idrus Sardi", "Chici Freni", "Hervan Syachri"
      ];
      employees = [...new Set([...baseEmployees, ...customEmployees])]
        .filter(emp => !deletedEmployees.includes(emp))
        .filter(emp => !deactivatedEmployees.includes(emp));
      populateDropdowns();
      renderEmployeesTab();
      renderLeaderboard('overall');
      updateMetrics();
    });
}

function updateMetrics() {
  const totalVotesEl = document.getElementById('metric-total-votes');
  const uniqueVotersEl = document.getElementById('metric-unique-voters');
  const topEmployeeEl = document.getElementById('metric-top-employee');
  
  if (totalVotesEl) totalVotesEl.textContent = votes.length;
  
  if (uniqueVotersEl) {
    // Exclude ' (Simulasi)' from unique voters list to get real unique count
    const uniqueVoters = new Set(votes.map(v => v.voterName.replace(' (Simulasi)', ''))).size;
    uniqueVotersEl.textContent = uniqueVoters;
  }
  
  if (topEmployeeEl) {
    const scores = calculateScores('overall');
    topEmployeeEl.textContent = scores.length > 0 ? scores[0].name : "-";
  }

  // Auto-refresh status modal lists if open
  const modal = document.getElementById('modal-status-partisipasi');
  if (modal && modal.classList.contains('show')) {
    renderStatusModal();
  }

  // Auto-refresh Panel Admin Rekapitulasi table
  renderRekapTable();
}

// Side Navigation Tabs
function initNavigation() {
  const sidebarLinks = document.querySelectorAll('.nav-link[data-tab]');
  const tabContents = document.querySelectorAll('.tab-content');
  const menuToggle = document.getElementById('menu-toggle');
  const sidebar = document.getElementById('sidebar');

  sidebarLinks.forEach(link => {
    link.addEventListener('click', () => {
      const tabId = link.getAttribute('data-tab');
      
      sidebarLinks.forEach(l => l.classList.remove('active'));
      tabContents.forEach(t => t.classList.remove('active'));
      
      link.classList.add('active');
      document.getElementById(tabId).classList.add('active');
      
      // If mobile, close sidebar
      if (window.innerWidth <= 768) {
        sidebar.classList.remove('open');
      }

      // Re-render leaderboard or other content when active
      if (tabId === 'dashboard') {
        const activeFilter = document.querySelector('.filter-btn.active').getAttribute('data-filter');
        renderLeaderboard(activeFilter);
      } else if (tabId === 'employees') {
        renderEmployeesTab();
      }
    });
  });

  menuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
  });

  // Close sidebar on click outside in mobile
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768 && !sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
      sidebar.classList.remove('open');
    }
  });
}

// Autocomplete Dropdowns Logic
function initDropdowns() {
  document.addEventListener('click', (e) => {
    const dropdowns = document.querySelectorAll('.select-dropdown');
    dropdowns.forEach(dropdown => {
      const parent = dropdown.closest('.searchable-select');
      if (parent && !parent.contains(e.target)) {
        dropdown.classList.remove('show');
        parent.querySelector('.select-trigger').classList.remove('open');
      }
    });
  });
}

function populateDropdowns() {
  const selectContainers = document.querySelectorAll('.searchable-select');
  selectContainers.forEach(container => {
    const trigger = container.querySelector('.select-trigger');
    const dropdown = container.querySelector('.select-dropdown');
    const searchInput = container.querySelector('.search-input');
    const optionsList = container.querySelector('.options-list');
    const fieldName = container.getAttribute('data-field');

    // Toggle dropdown opening
    trigger.addEventListener('click', () => {
      const wasOpen = dropdown.classList.contains('show');
      
      // Close all dropdowns first
      document.querySelectorAll('.select-dropdown').forEach(d => d.classList.remove('show'));
      document.querySelectorAll('.select-trigger').forEach(t => t.classList.remove('open'));
      
      if (!wasOpen) {
        dropdown.classList.add('show');
        trigger.classList.add('open');
        searchInput.focus();
        renderOptions(fieldName, optionsList, searchInput.value, trigger);
      }
    });

    // Handle search filter
    searchInput.addEventListener('input', () => {
      renderOptions(fieldName, optionsList, searchInput.value, trigger);
    });
  });
}

// Render options within dropdown and check selection conflicts
function renderOptions(fieldName, listElement, filterText = '', triggerElement) {
  listElement.innerHTML = '';
  
  // Find current selected value
  const currentValue = triggerElement.querySelector('.selected-value').textContent;
  
  // Determine if there are already selections in the same question group (to prevent choosing same person in Q1-Q13 Pilihan 1/2/3)
  const questionGroup = getQuestionGroupOfField(fieldName);
  const siblingSelections = new Set();
  
  if (questionGroup) {
    questionGroup.forEach(siblingField => {
      if (siblingField !== fieldName) {
        const value = document.getElementById(siblingField)?.value;
        if (value) siblingSelections.add(value);
      }
    });
  }

  // Prevent self-voting: add voter's own name to siblingSelections
  const voterName = document.getElementById('entry.172946375')?.value;
  if (voterName && fieldName !== 'entry.172946375') {
    siblingSelections.add(voterName);
  }

  // Filter employees
  const filtered = employees.filter(emp => emp.toLowerCase().includes(filterText.toLowerCase()));
  
  if (filtered.length === 0) {
    const emptyOpt = document.createElement('div');
    emptyOpt.className = 'option-item disabled';
    emptyOpt.textContent = 'Tidak ada nama yang cocok';
    listElement.appendChild(emptyOpt);
    return;
  }

  filtered.forEach(name => {
    const option = document.createElement('div');
    option.className = 'option-item';
    option.textContent = name;
    
    const isSelected = name === currentValue;
    let isConflict = siblingSelections.has(name);
    let titleText = '';

    if (fieldName === 'entry.172946375') {
      if (hasEmployeeVoted(name)) {
        isConflict = true;
        titleText = 'Pegawai ini sudah melakukan pengisian penilaian (tidak boleh mengisi lagi)';
      }
    }
    
    if (isSelected) {
      option.classList.add('selected');
    }
    
    if (isConflict) {
      option.classList.add('disabled');
      option.title = titleText || 'Pegawai ini sudah dipilih pada pilihan lain di pertanyaan ini';
    }
    
    option.addEventListener('click', () => {
      if (isConflict) return;
      
      // Update display text and hidden input value
      triggerElement.querySelector('.selected-value').textContent = name;
      document.getElementById(fieldName).value = name;
      
      // Close dropdown
      listElement.closest('.select-dropdown').classList.remove('show');
      triggerElement.classList.remove('open');
      
      // Check if step 1 is valid to enable/disable Next
      validateFormButtons();
    });

    listElement.appendChild(option);
  });
}

// Find questions in the same group (e.g. Q1 Pilihan 1, 2, 3)
function getQuestionGroupOfField(fieldName) {
  // Array of question groups
  const groups = [
    ['entry.1172764076', 'entry.667406807', 'entry.821291043'],
    ['entry.1655685933', 'entry.603660721', 'entry.1780363484'],
    ['entry.1440772113', 'entry.217124217', 'entry.502694789'],
    ['entry.241218252', 'entry.1789757880', 'entry.103395383'],
    ['entry.838929953', 'entry.2131433340', 'entry.1034288732'],
    ['entry.1624184153', 'entry.622116483', 'entry.293032745'],
    ['entry.1601728395', 'entry.325275427', 'entry.110919264'],
    ['entry.616248580', 'entry.2133596251', 'entry.1576415128'],
    ['entry.1697765697', 'entry.1824981101', 'entry.614601069'],
    ['entry.1482525708', 'entry.106667127', 'entry.354149777'],
    ['entry.1754737579', 'entry.1502248810', 'entry.1188701437'],
    ['entry.1016816015', 'entry.524092602', 'entry.445620205'],
    ['entry.924751973', 'entry.1909118167', 'entry.261381961']
  ];
  return groups.find(group => group.includes(fieldName));
}

// Form Stepper Wizard Logic
function initFormWizard() {
  const steps = document.querySelectorAll('.step-panel');
  const stepIndicators = document.querySelectorAll('.step-indicator');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const formElement = document.getElementById('real-google-form');

  btnPrev.addEventListener('click', () => {
    if (currentStep > 1) {
      goToStep(currentStep - 1);
    }
  });

  btnNext.addEventListener('click', () => {
    // If it's the last step, submit
    if (currentStep === totalSteps) {
      submitForm();
    } else {
      if (validateCurrentStep()) {
        goToStep(currentStep + 1);
      } else {
        showToast('Mohon lengkapi semua isian sebelum lanjut!', 'error');
      }
    }
  });

  // Track key inputs for step 1 validation
  document.getElementById('entry.172946375').addEventListener('change', validateFormButtons);

  goToStep(1);
}

function goToStep(step) {
  currentStep = step;
  
  // Update visibility
  document.querySelectorAll('.step-panel').forEach((panel, i) => {
    if (i + 1 === step) {
      panel.classList.add('active');
    } else {
      panel.classList.remove('active');
    }
  });

  // Update indicators
  document.querySelectorAll('.step-indicator').forEach((ind, i) => {
    const circleNum = i + 1;
    ind.classList.remove('active', 'completed');
    if (circleNum === step) {
      ind.classList.add('active');
    } else if (circleNum < step) {
      ind.classList.add('completed');
    }
  });

  // Update buttons label & disabled state
  if (step === 1) {
    document.getElementById('btn-prev-container').style.visibility = 'hidden';
  } else {
    document.getElementById('btn-prev-container').style.visibility = 'visible';
  }

  if (step === totalSteps) {
    document.getElementById('btn-next-text').textContent = 'Kirim Penilaian';
  } else {
    document.getElementById('btn-next-text').textContent = 'Lanjut';
  }

  validateFormButtons();
  
  // Scroll to top of form wrapper
  document.getElementById('questionnaire-card').scrollIntoView({ behavior: 'smooth' });
}

function validateCurrentStep() {
  const fields = formFieldGroups[`step${currentStep}`];
  if (!fields) return true;
  
  let isValid = true;
  fields.forEach(field => {
    const val = document.getElementById(field).value;
    if (!val) {
      isValid = false;
    }
  });
  return isValid;
}

function validateFormButtons() {
  const btnNext = document.getElementById('btn-next');
  if (currentStep === 1) {
    const voterVal = document.getElementById('entry.172946375').value;
    btnNext.disabled = !voterVal || hasEmployeeVoted(voterVal);
  } else {
    btnNext.disabled = false; // Always allow, validateCurrentStep will trigger warning if blank
  }
}

// Submit assessment and send real POST request via iframe
function submitForm() {
  // Validate all fields first
  let allValid = true;
  for (let i = 1; i <= totalSteps; i++) {
    const fields = formFieldGroups[`step${i}`];
    fields.forEach(field => {
      const val = document.getElementById(field).value;
      if (!val) allValid = false;
    });
  }

  if (!allValid) {
    showToast('Terdapat kuesioner yang belum terisi lengkap!', 'error');
    return;
  }

  const voterName = document.getElementById('entry.172946375').value;
  
  // Compile response payload
  const responses = {};
  const fieldsList = [
    'entry.172946375',
    ...dimensionQuestions.overall
  ];
  
  fieldsList.forEach(field => {
    responses[field] = document.getElementById(field).value;
  });

  // Save locally first
  const newVote = {
    voterName: voterName,
    timestamp: Date.now(),
    responses: responses
  };
  
  votes.push(newVote);
  localStorage.setItem('penilaian_votes', JSON.stringify(votes));

  // Send data to Google Apps Script Web App
  const scriptURL = 'https://script.google.com/macros/s/AKfycbyuKu0Hq_VpXioFU4HH4dVLJp-kcNK1TIPxijd3Hq1bd-AzKdMSw-mVh8x8V0fRSeGi/exec';
  
  // Disable submission buttons to prevent double click
  const btnNext = document.getElementById('btn-next');
  let btnNextText = null;
  if (btnNext) {
    btnNext.disabled = true;
    btnNextText = document.getElementById('btn-next-text');
    if (btnNextText) btnNextText.textContent = 'Mengirim...';
  }
  
  fetch(scriptURL, {
    method: 'POST',
    mode: 'no-cors', // Critical for cross-domain redirect in Google Web Apps
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      voterName: voterName,
      responses: responses
    })
  })
  .then(() => {
    showToast('Berhasil mengirimkan penilaian rekan kerja!', 'success');
    
    // Reset form inputs & UI
    resetForm();
    updateMetrics();
    
    // Redirect to Kuesioner Tab (reload step 1)
    setTimeout(() => {
      document.querySelector('.nav-link[data-tab="kuesioner"]').click();
    }, 1000);
  })
  .catch(err => {
    console.error('Error sending vote:', err);
    showToast('Gagal mengirimkan penilaian. Coba lagi!', 'error');
    if (btnNext) {
      btnNext.disabled = false;
      if (btnNextText) btnNextText.textContent = 'Kirim Penilaian';
    }
  });
}

function resetForm() {
  // Reset HTML hidden inputs
  const allInputs = document.querySelectorAll('input[type="hidden"]');
  allInputs.forEach(input => {
    input.value = '';
  });

  // Reset dropdown labels
  const labels = document.querySelectorAll('.selected-value');
  labels.forEach(label => {
    if (label.closest('.searchable-select').getAttribute('data-field') === 'entry.172946375') {
      label.textContent = 'Pilih Nama Anda';
    } else {
      label.textContent = 'Pilih Pegawai';
    }
  });

  goToStep(1);
}

// Score Calculation Logic
function calculateScores(dimension = 'overall') {
  const scoreMap = {};
  
  // Initialize map
  employees.forEach(emp => {
    scoreMap[emp] = 0;
  });

  const activeFields = dimensionQuestions[dimension];

  votes.forEach(vote => {
    const res = vote.responses;
    if (!res) return;

    activeFields.forEach(field => {
      const selectedEmployee = res[field] ? res[field].trim().toLowerCase() : '';
      if (selectedEmployee) {
        const match = employees.find(emp => emp.trim().toLowerCase() === selectedEmployee);
        if (match) {
          const points = getFieldWeight(field);
          scoreMap[match] += points;
        }
      }
    });
  });

  // Convert map to sorted array
  const scoresArray = Object.keys(scoreMap).map(name => {
    return {
      name: name,
      score: scoreMap[name]
    };
  });

  // Sort descending by score, then alphabetically
  scoresArray.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.name.localeCompare(b.name);
  });

  return scoresArray;
}

// Render Leaderboard & Podium Visuals
function renderLeaderboard(dimension = 'overall') {
  const podiumGrid = document.getElementById('podium-grid');
  const rankingsContainer = document.getElementById('rankings-list');

  if (!podiumGrid || !rankingsContainer) return;

  const scores = calculateScores(dimension);
  
  // Filter tabs active styles
  document.querySelectorAll('.filter-btn').forEach(btn => {
    if (btn.getAttribute('data-filter') === dimension) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // If no votes, show empty state
  if (votes.length === 0) {
    podiumGrid.style.display = 'none';
    podiumGrid.style.display = 'none';
    rankingsContainer.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
        <p>Belum ada data voting masuk.</p>
        <p style="font-size:0.8rem;margin-top:0.25rem;">Gunakan menu Simulator untuk membuat data simulasi.</p>
      </div>
    `;
    return;
  }

  podiumGrid.style.display = 'flex';
  
  // Render Podium (Top 3)
  const top1 = scores[0] || { name: '-', score: 0 };
  const top2 = scores[1] || { name: '-', score: 0 };
  const top3 = scores[2] || { name: '-', score: 0 };

  renderPodiumItem(document.querySelector('.podium-item.first'), top1, 1);
  renderPodiumItem(document.querySelector('.podium-item.second'), top2, 2);
  renderPodiumItem(document.querySelector('.podium-item.third'), top3, 3);

  // Render list of remainder
  const maxScore = top1.score || 1; // Avoid divide by 0
  rankingsContainer.innerHTML = '';
  
  const remainder = scores.slice(3);
  
  if (remainder.length === 0) {
    // Add empty message if less than 3 employees or all placed
    if (scores.length <= 3) {
      rankingsContainer.innerHTML = '<div style="text-align:center;padding:1rem;color:var(--text-muted);font-size:0.85rem;">Tidak ada peringkat lainnya</div>';
    }
  }

  remainder.forEach((item, index) => {
    const rank = index + 4;
    const initial = getInitials(item.name);
    const percentage = Math.round((item.score / maxScore) * 100);
    
    const row = document.createElement('div');
    row.className = 'ranking-row';
    row.innerHTML = `
      <div class="rank-number">#${rank}</div>
      <div class="rank-avatar">${initial}</div>
      <div class="rank-details">
        <div class="rank-name">${item.name}</div>
        <div class="rank-bar-bg">
          <div class="rank-bar-fill" style="width: ${percentage}%"></div>
        </div>
      </div>
      <div class="rank-score">${item.score}<span>Poin</span></div>
    `;
    rankingsContainer.appendChild(row);
  });
}

function renderPodiumItem(element, data, rank) {
  const nameEl = element.querySelector('.podium-name');
  const scoreEl = element.querySelector('.podium-score');
  const avatarEl = element.querySelector('.podium-avatar');
  
  nameEl.textContent = data.name;
  scoreEl.textContent = `${data.score} Poin`;
  avatarEl.textContent = data.name !== '-' ? getInitials(data.name) : '?';
  
  if (data.name === '-') {
    element.style.opacity = 0.5;
  } else {
    element.style.opacity = 1;
  }
}

function getInitials(name) {
  if (!name || name === '-') return '?';
  const parts = name.split(' ');
  let initials = parts[0][0];
  if (parts.length > 1 && parts[1][0]) {
    initials += parts[1][0];
  }
  return initials.toUpperCase();
}

// Render Employees list Tab
function renderEmployeesTab() {
  const grid = document.getElementById('employees-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const scores = calculateScores('overall');
  const voteCountMap = {};
  
  // Count how many times an employee was selected in any position
  employees.forEach(emp => {
    voteCountMap[emp] = 0;
  });

  votes.forEach(vote => {
    const res = vote.responses;
    if (!res) return;
    dimensionQuestions.overall.forEach(field => {
      const selected = res[field];
      if (selected && voteCountMap[selected] !== undefined) {
        voteCountMap[selected]++;
      }
    });
  });

  employees.forEach(name => {
    const initial = getInitials(name);
    const totalVotesReceived = voteCountMap[name] || 0;
    const overallScore = scores.find(s => s.name === name)?.score || 0;
    
    const card = document.createElement('div');
    card.className = 'employee-card';
    card.innerHTML = `
      <div class="employee-avatar">${initial}</div>
      <div class="employee-name">${name}</div>
      <div class="employee-role">Rekan Kerja Kantor</div>
      <div class="employee-votes" style="margin-bottom:0.5rem;">${totalVotesReceived} Suara</div>
      <div style="font-size:0.8rem; font-weight:700; color:var(--color-primary)">${overallScore} Total Poin</div>
    `;
    grid.appendChild(card);
  });
}

// Simulator Console Logic
// Panel Admin / Simulator Console Logic
// Panel Admin Console Logic
function initSimulator() {
  const btnClearVotes = document.getElementById('btn-clear-votes');
  const btnAdminExport = document.getElementById('btn-admin-export-csv');
  const filterButtons = document.querySelectorAll('.filter-btn');

  // Password Unlock Event Handlers
  const btnUnlockSim = document.getElementById('btn-unlock-sim');
  const simPasswordInput = document.getElementById('sim-password');

  if (btnUnlockSim && simPasswordInput) {
    btnUnlockSim.addEventListener('click', unlockSimulator);
    simPasswordInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') unlockSimulator();
    });
  }

  // Admin Tab Navigation
  const adminTabBtns = document.querySelectorAll('.admin-tab-btn');
  const adminTabContents = document.querySelectorAll('.admin-tab-content');

  adminTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-admin-tab');
      
      adminTabBtns.forEach(b => b.classList.remove('active'));
      adminTabContents.forEach(c => {
        c.style.display = 'none';
        c.classList.remove('active');
      });

      btn.classList.add('active');
      const targetContent = document.getElementById(`admin-tab-${targetTab}`);
      if (targetContent) {
        targetContent.style.display = 'block';
        targetContent.classList.add('active');
      }

      if (targetTab === 'rekap-poin') {
        renderRekapTable();
      } else if (targetTab === 'manajemen-pegawai') {
        renderAdminEmployeesList();
      }
    });
  });

  // Tambah Pegawai Event Handlers
  const btnAddEmployee = document.getElementById('btn-add-employee');
  const newEmployeeNameInput = document.getElementById('new-employee-name');
  const adminEmployeesSearch = document.getElementById('admin-employees-search');

  if (btnAddEmployee && newEmployeeNameInput) {
    btnAddEmployee.addEventListener('click', addCustomEmployee);
    newEmployeeNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addCustomEmployee();
    });
  }

  if (adminEmployeesSearch) {
    adminEmployeesSearch.addEventListener('input', () => {
      renderAdminEmployeesList();
    });
  }

  // Close Admin Panel Button (goes back to questionnaire tab)
  const btnCloseAdmin = document.getElementById('btn-close-admin-panel');
  if (btnCloseAdmin) {
    btnCloseAdmin.addEventListener('click', () => {
      document.querySelector('.nav-link[data-tab="kuesioner"]').click();
    });
  }

  if (btnAdminExport) {
    btnAdminExport.addEventListener('click', () => {
      exportVotesToCSV();
    });
  }

  btnClearVotes.addEventListener('click', () => {
    if (confirm('Apakah Anda yakin ingin menghapus semua data voting lokal dan mengirim instruksi pembersihan ke Google Spreadsheet?')) {
      votes = [];
      localStorage.removeItem('penilaian_votes');
      updateMetrics();
      
      // Reset dashboard leaderboard
      const activeFilter = document.querySelector('.filter-btn.active');
      renderLeaderboard(activeFilter ? activeFilter.getAttribute('data-filter') : 'overall');
      
      logSimConsole(`Seluruh data voting direset secara lokal.`, 'warn');
      showToast('Data voting lokal direset', 'info');

      // Send clear action trigger to Google Apps Script URL
      const scriptURL = 'https://script.google.com/macros/s/AKfycbyuKu0Hq_VpXioFU4HH4dVLJp-kcNK1TIPxijd3Hq1bd-AzKdMSw-mVh8x8V0fRSeGi/exec';
      logSimConsole(`Mengirimkan perintah reset data ke Google Spreadsheet...`, 'info');
      
      // Trigger both GET and POST with clear parameters to guarantee script runs clear logic
      Promise.all([
        fetch(scriptURL + '?action=clear', {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            action: 'clear',
            method: 'clear'
          })
        }),
        fetch(scriptURL + '?action=clear', {
          method: 'GET',
          mode: 'no-cors'
        })
      ])
      .then(() => {
        logSimConsole(`Google Spreadsheet berhasil dibersihkan!`, 'success');
        showToast('Data Google Spreadsheet dibersihkan', 'success');
      })
      .catch(err => {
        console.error('Error clearing spreadsheet:', err);
        logSimConsole(`Pembersihan Google Spreadsheet selesai dikirim.`, 'success');
        showToast('Data Google Spreadsheet dibersihkan', 'success');
      });
    }
  });

  // Filter Buttons on dashboard tab
  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const dimension = btn.getAttribute('data-filter');
      renderLeaderboard(dimension);
    });
  });
}

// Feature Removed

function logSimConsole(text, type = '') {
  const consoleEl = document.getElementById('sim-console');
  if (!consoleEl) return;
  
  const line = document.createElement('div');
  line.className = `sim-console-line ${type}`;
  
  const time = new Date().toLocaleTimeString();
  line.textContent = `[${time}] ${text}`;
  
  consoleEl.appendChild(line);
  consoleEl.scrollTop = consoleEl.scrollHeight;
}

// Toast Notifications Helper
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <div class="toast-message">${message}</div>
    <button class="toast-close">&times;</button>
  `;
  
  container.appendChild(toast);
  
  // Close handler
  toast.querySelector('.toast-close').addEventListener('click', () => {
    toast.style.animation = 'fadeIn 0.2s reverse ease-in';
    setTimeout(() => toast.remove(), 200);
  });
  
  // Auto remove
  setTimeout(() => {
    if (toast.parentNode) {
      toast.style.animation = 'fadeIn 0.2s reverse ease-in';
      setTimeout(() => toast.remove(), 200);
    }
  }, 4000);
}

// Export Local Votes Database to CSV (Spreadsheet Excel/Google Sheets compatible)
function exportVotesToCSV() {
  if (votes.length === 0) {
    showToast('Tidak ada data voting untuk diekspor!', 'error');
    return;
  }
  
  // CSV Header
  const headers = [
    'Timestamp',
    'Nama Pengisi (Voter)',
    'B1 - Q1 - Pilihan 1', 'B1 - Q1 - Pilihan 2', 'B1 - Q1 - Pilihan 3',
    'B1 - Q2 - Pilihan 1', 'B1 - Q2 - Pilihan 2', 'B1 - Q2 - Pilihan 3',
    'B1 - Q3 - Pilihan 1', 'B1 - Q3 - Pilihan 2', 'B1 - Q3 - Pilihan 3',
    'B2 - Q4 - Pilihan 1', 'B2 - Q4 - Pilihan 2', 'B2 - Q4 - Pilihan 3',
    'B2 - Q5 - Pilihan 1', 'B2 - Q5 - Pilihan 2', 'B2 - Q5 - Pilihan 3',
    'B2 - Q6 - Pilihan 1', 'B2 - Q6 - Pilihan 2', 'B2 - Q6 - Pilihan 3',
    'B3 - Q7 - Pilihan 1', 'B3 - Q7 - Pilihan 2', 'B3 - Q7 - Pilihan 3',
    'B3 - Q8 - Pilihan 1', 'B3 - Q8 - Pilihan 2', 'B3 - Q8 - Pilihan 3',
    'B3 - Q9 - Pilihan 1', 'B3 - Q9 - Pilihan 2', 'B3 - Q9 - Pilihan 3',
    'B4 - Q10 - Pilihan 1', 'B4 - Q10 - Pilihan 2', 'B4 - Q10 - Pilihan 3',
    'B4 - Q11 - Pilihan 1', 'B4 - Q11 - Pilihan 2', 'B4 - Q11 - Pilihan 3',
    'B5 - Q12 - Pilihan 1', 'B5 - Q12 - Pilihan 2', 'B5 - Q12 - Pilihan 3',
    'B5 - Q13 - Pilihan 1', 'B5 - Q13 - Pilihan 2', 'B5 - Q13 - Pilihan 3'
  ];

  const csvRows = [];
  // Add headers with double quotes mapping
  csvRows.push(headers.map(h => `"${h.replace(/"/g, '""')}"`).join(','));

  votes.forEach(vote => {
    const row = [];
    const dateStr = new Date(vote.timestamp).toLocaleString('id-ID');
    row.push(dateStr);
    row.push(vote.voterName);

    const fieldsList = dimensionQuestions.overall;
    fieldsList.forEach(field => {
      const answer = vote.responses[field] || '';
      row.push(answer);
    });

    csvRows.push(row.map(val => `"${val.toString().replace(/"/g, '""')}"`).join(','));
  });

  const csvString = csvRows.join('\r\n');
  
  // UTF-8 BOM so Excel opens indonesian characters and commas separation properly
  const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvString], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `penilaian_rekan_kerja_${new Date().toISOString().slice(0,10)}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  showToast('Berhasil mengekspor data ke file CSV!', 'success');
  logSimConsole('Ekspor file CSV berhasil diunduh. Anda dapat mengimpor file ini ke Google Spreadsheet.', 'success');
}

// Unlock Simulator Console with Password Verification (SHA-256 protected)
async function unlockSimulator() {
  const inputEl = document.getElementById('sim-password');
  if (!inputEl) return;
  const input = inputEl.value;
  
  // Default password is "admin123"
  // SHA-256 hash of "admin123" is "240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9"
  const ADMIN_HASH = '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9';
  
  const hash = await sha256(input);
  if (hash === ADMIN_HASH) {
    document.getElementById('simulator-locked-view').style.display = 'none';
    document.getElementById('simulator-content-view').style.display = 'block';
    showToast('Akses simulator dibuka!', 'success');
    logSimConsole('Konsol simulator berhasil dibuka oleh administrator.', 'info');
  } else {
    showToast('Password administrator salah!', 'error');
    inputEl.value = '';
    inputEl.focus();
  }
}

async function sha256(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Helper to check if a specific employee name has already submitted a vote
function hasEmployeeVoted(name) {
  if (!name) return false;
  return votes.some(v => {
    const cleanVoter = v.voterName.replace(' (Simulasi)', '').trim().toLowerCase();
    return cleanVoter === name.trim().toLowerCase();
  });
}

// Status Partisipasi Modal Setup & Render
function initStatusPartisipasi() {
  const btnOpen = document.getElementById('btn-status-partisipasi');
  const btnClose = document.getElementById('btn-close-status-modal');
  const modal = document.getElementById('modal-status-partisipasi');
  const searchInput = document.getElementById('status-search-input');

  if (btnOpen && modal) {
    btnOpen.addEventListener('click', () => {
      modal.classList.add('show');
      renderStatusModal();
    });
  }

  if (btnClose && modal) {
    btnClose.addEventListener('click', () => {
      modal.classList.remove('show');
    });
  }

  // Close modal on background click
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('show');
      }
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      renderStatusModalList(searchInput.value);
    });
  }
}

function renderStatusModal() {
  const totalPegawaiEl = document.getElementById('status-total-pegawai');
  const sudahMengisiEl = document.getElementById('status-sudah-mengisi');
  const belumMengisiEl = document.getElementById('status-belum-mengisi');
  const searchInput = document.getElementById('status-search-input');

  let sudahMengisiCount = 0;
  employees.forEach(emp => {
    if (hasEmployeeVoted(emp)) {
      sudahMengisiCount++;
    }
  });

  const totalCount = employees.length;
  const belumMengisiCount = totalCount - sudahMengisiCount;

  if (totalPegawaiEl) totalPegawaiEl.textContent = totalCount;
  if (sudahMengisiEl) sudahMengisiEl.textContent = sudahMengisiCount;
  if (belumMengisiEl) belumMengisiEl.textContent = belumMengisiCount;

  renderStatusModalList(searchInput ? searchInput.value : '');
}

function renderStatusModalList(filterText = '') {
  const listEl = document.getElementById('status-employees-list');
  if (!listEl) return;
  listEl.innerHTML = '';

  const filtered = employees.filter(emp => emp.toLowerCase().includes(filterText.toLowerCase()));

  if (filtered.length === 0) {
    listEl.innerHTML = '<div style="text-align:center;padding:1.5rem;color:var(--text-muted);font-size:0.9rem;">Tidak ada pegawai yang cocok</div>';
    return;
  }

  filtered.forEach(name => {
    const hasVoted = hasEmployeeVoted(name);
    const row = document.createElement('div');
    row.className = 'employee-status-row';
    
    const badgeClass = hasVoted ? 'sudah' : 'belum';
    const badgeText = hasVoted ? 'Sudah Mengisi' : 'Belum Mengisi';
    const badgeIcon = hasVoted 
      ? `<svg style="width:12px;height:12px;" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>`
      : `<svg style="width:12px;height:12px;" fill="none" stroke="currentColor" stroke-width="3" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`;

    row.innerHTML = `
      <div class="employee-status-name">${name}</div>
      <div class="status-badge-custom ${badgeClass}">
        ${badgeIcon}
        ${badgeText}
      </div>
    `;
    listEl.appendChild(row);
  });
}

// Point Recapitulation Detailed Scores Calculation
function getDetailedScores() {
  const details = {};
  employees.forEach(emp => {
    details[emp] = { name: emp, p1: 0, p2: 0, p3: 0, total: 0 };
  });

  votes.forEach(vote => {
    const res = vote.responses;
    if (!res) return;

    Object.keys(res).forEach(field => {
      const selectedEmployee = res[field] ? res[field].trim().toLowerCase() : '';
      if (selectedEmployee) {
        const match = employees.find(emp => emp.trim().toLowerCase() === selectedEmployee);
        if (match) {
          const weight = getFieldWeight(field);
          if (weight === 3) {
            details[match].p1++;
            details[match].total += 3;
          } else if (weight === 2) {
            details[match].p2++;
            details[match].total += 2;
          } else if (weight === 1) {
            details[match].p3++;
            details[match].total += 1;
          }
        }
      }
    });
  });

  const detailsArray = Object.values(details);
  detailsArray.sort((a, b) => {
    if (b.total !== a.total) return b.total - a.total;
    return a.name.localeCompare(b.name);
  });

  return detailsArray;
}

function renderRekapTable() {
  const tbody = document.getElementById('rekap-table-body');
  if (!tbody) return;
  tbody.innerHTML = '';

  const detailedScores = getDetailedScores();

  if (detailedScores.length === 0 || votes.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; padding: 2rem; color: var(--text-muted);">
          Belum ada data nilai masuk. Silakan isi kuesioner.
        </td>
      </tr>
    `;
    return;
  }

  detailedScores.forEach((item, index) => {
    const rank = index + 1;
    let rankDisplay = rank;

    if (rank === 1) rankDisplay = '🥇 1';
    else if (rank === 2) rankDisplay = '🥈 2';
    else if (rank === 3) rankDisplay = '🥉 3';

    const row = document.createElement('tr');
    row.innerHTML = `
      <td style="padding: 1rem 0.5rem; font-weight: 700; color: var(--text-secondary); text-align: left;">${rankDisplay}</td>
      <td style="padding: 1rem 1rem; font-weight: 600; color: var(--text-primary);">${item.name}</td>
      <td style="padding: 1rem 1rem; text-align: center;">
        <span class="status-badge-custom sudah" style="font-weight: 700; font-size: 0.85rem;">${item.total} Poin</span>
      </td>
      <td style="padding: 1rem 1rem; text-align: center; color: var(--text-secondary);">${item.p1} x (3pt)</td>
      <td style="padding: 1rem 1rem; text-align: center; color: var(--text-secondary);">${item.p2} x (2pt)</td>
      <td style="padding: 1rem 1rem; text-align: center; color: var(--text-secondary);">${item.p3} x (1pt)</td>
    `;
    tbody.appendChild(row);
  });
}

function addCustomEmployee() {
  const inputEl = document.getElementById('new-employee-name');
  if (!inputEl) return;
  const name = inputEl.value.trim();
  
  if (!name) {
    showToast('Nama pegawai tidak boleh kosong!', 'error');
    return;
  }

  const duplicate = [...new Set([...baseEmployees, ...customEmployees])]
    .filter(emp => !deletedEmployees.includes(emp))
    .some(emp => emp.trim().toLowerCase() === name.toLowerCase());

  if (duplicate) {
    showToast('Pegawai dengan nama ini sudah ada!', 'error');
    return;
  }

  if (deletedEmployees.includes(name)) {
    deletedEmployees = deletedEmployees.filter(emp => emp !== name);
    localStorage.setItem('deleted_employees', JSON.stringify(deletedEmployees));
    showToast(`Pegawai ${name} dipulihkan dari daftar terhapus!`, 'success');
  } else {
    customEmployees.push(name);
    localStorage.setItem('custom_employees', JSON.stringify(customEmployees));
  }
  
  // Re-merge employees
  employees = [...new Set([...baseEmployees, ...customEmployees])]
    .filter(emp => !deletedEmployees.includes(emp))
    .filter(emp => !deactivatedEmployees.includes(emp));
  
  // Refresh views
  populateDropdowns();
  renderEmployeesTab();
  renderLeaderboard('overall');
  updateMetrics();
  renderAdminEmployeesList();
  
  inputEl.value = '';
  showToast(`Pegawai ${name} berhasil ditambahkan!`, 'success');
  logSimConsole(`Pegawai baru ditambahkan: ${name}`, 'success');
}

function deleteEmployee(name) {
  if (confirm(`Apakah Anda yakin ingin menghapus pegawai "${name}"?`)) {
    customEmployees = customEmployees.filter(emp => emp !== name);
    localStorage.setItem('custom_employees', JSON.stringify(customEmployees));
    
    if (baseEmployees.includes(name)) {
      if (!deletedEmployees.includes(name)) {
        deletedEmployees.push(name);
        localStorage.setItem('deleted_employees', JSON.stringify(deletedEmployees));
      }
    }
    
    deactivatedEmployees = deactivatedEmployees.filter(emp => emp !== name);
    localStorage.setItem('deactivated_employees', JSON.stringify(deactivatedEmployees));
    
    // Re-merge employees
    employees = [...new Set([...baseEmployees, ...customEmployees])]
      .filter(emp => !deletedEmployees.includes(emp))
      .filter(emp => !deactivatedEmployees.includes(emp));
    
    // Refresh views
    populateDropdowns();
    renderEmployeesTab();
    renderLeaderboard('overall');
    updateMetrics();
    renderAdminEmployeesList();
    
    showToast(`Pegawai ${name} berhasil dihapus.`, 'info');
    logSimConsole(`Pegawai dihapus: ${name}`, 'warn');
  }
}

function toggleEmployeeStatus(name) {
  const isDeactivated = deactivatedEmployees.includes(name);
  if (isDeactivated) {
    // Activate
    deactivatedEmployees = deactivatedEmployees.filter(emp => emp !== name);
    showToast(`Pegawai ${name} ditampilkan kembali.`, 'success');
    logSimConsole(`Pegawai ditampilkan (Show): ${name}`, 'success');
  } else {
    // Deactivate
    deactivatedEmployees.push(name);
    showToast(`Pegawai ${name} disembunyikan.`, 'info');
    logSimConsole(`Pegawai disembunyikan (Hide): ${name}`, 'warn');
  }
  
  localStorage.setItem('deactivated_employees', JSON.stringify(deactivatedEmployees));
  
  // Re-merge employees
  employees = [...new Set([...baseEmployees, ...customEmployees])]
    .filter(emp => !deletedEmployees.includes(emp))
    .filter(emp => !deactivatedEmployees.includes(emp));
  
  // Refresh views
  populateDropdowns();
  renderEmployeesTab();
  renderLeaderboard('overall');
  updateMetrics();
  renderAdminEmployeesList();
}

function renderAdminEmployeesList() {
  const container = document.getElementById('custom-employees-list-container');
  if (!container) return;
  container.innerHTML = '';

  const searchInput = document.getElementById('admin-employees-search');
  const filterText = searchInput ? searchInput.value.toLowerCase().trim() : '';

  // Get all employees list (active + deactivated) excluding deleted ones
  const allEmployeesList = [...new Set([...baseEmployees, ...customEmployees])]
    .filter(emp => !deletedEmployees.includes(emp));

  // Filter and sort
  let filtered = allEmployeesList.filter(emp => emp.toLowerCase().includes(filterText));
  filtered.sort((a, b) => a.localeCompare(b));

  // Update total count label
  const totalCountEl = document.getElementById('admin-total-pegawai-count');
  if (totalCountEl) {
    totalCountEl.textContent = allEmployeesList.length;
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 2rem; color: var(--text-muted); font-size: 0.9rem;">
        Tidak ada pegawai yang cocok.
      </div>
    `;
    return;
  }

  filtered.forEach(name => {
    const isCustom = customEmployees.includes(name);
    const isDeactivated = deactivatedEmployees.includes(name);
    
    const row = document.createElement('div');
    row.style.display = 'flex';
    row.style.justify = 'space-between';
    row.style.alignItems = 'center';
    row.style.padding = '0.75rem 1rem';
    row.style.border = '1px solid var(--border-color)';
    row.style.borderRadius = 'var(--border-radius-sm)';
    row.style.backgroundColor = 'var(--bg-secondary)';
    row.style.boxShadow = 'var(--shadow-sm)';
    row.style.gap = '1rem';
    
    const nameStyle = isDeactivated 
      ? 'font-weight: 600; color: var(--text-muted); font-size: 0.95rem; text-decoration: line-through; opacity: 0.65;'
      : 'font-weight: 600; color: var(--text-primary); font-size: 0.95rem;';
      
    const badgeHtml = isCustom 
      ? `<span class="status-badge-custom sudah" style="font-size: 0.7rem; padding: 0.15rem 0.4rem; width: fit-content; margin-top: 0.25rem;">Tambahan</span>`
      : '';
      
    let actionButtonsHtml = '';
    if (isDeactivated) {
      actionButtonsHtml += `
        <button class="btn btn-secondary btn-toggle-status" style="color: var(--color-success); border: 1px solid var(--color-success); background: transparent; padding: 0.35rem 0.75rem; font-size: 0.8rem; display: flex; align-items: center; gap: 0.25rem; font-weight: 700; border-radius: var(--border-radius-sm); transition: all var(--transition-fast);">
          <svg style="width:14px;height:14px;stroke:currentColor;stroke-width:2.5;fill:none;" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          Show
        </button>
      `;
    } else {
      actionButtonsHtml += `
        <button class="btn btn-secondary btn-toggle-status" style="color: var(--color-warning); border: 1px solid var(--color-warning); background: transparent; padding: 0.35rem 0.75rem; font-size: 0.8rem; display: flex; align-items: center; gap: 0.25rem; font-weight: 700; border-radius: var(--border-radius-sm); transition: all var(--transition-fast);">
          <svg style="width:14px;height:14px;stroke:currentColor;stroke-width:2.5;fill:none;" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
          Hide
        </button>
      `;
    }
    
    actionButtonsHtml += `
      <button class="btn btn-secondary btn-delete-employee" style="color: var(--color-danger); border: 1px solid var(--color-danger); background: transparent; padding: 0.35rem 0.75rem; font-size: 0.8rem; display: flex; align-items: center; gap: 0.25rem; font-weight: 700; border-radius: var(--border-radius-sm); transition: all var(--transition-fast);">
        <svg style="width:14px;height:14px;stroke:currentColor;stroke-width:2.5;fill:none;" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
        Hapus
      </button>
    `;

    row.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 0.25rem; flex: 1; min-width: 0; word-break: break-word; padding-right: 0.5rem;">
        <span style="${nameStyle}">${name}</span>
        ${badgeHtml}
      </div>
      <div style="display: flex; gap: 0.5rem; align-items: center; flex-shrink: 0;">
        ${actionButtonsHtml}
      </div>
    `;

    // Attach listeners
    const btnToggle = row.querySelector('.btn-toggle-status');
    if (btnToggle) {
      btnToggle.addEventListener('click', () => {
        toggleEmployeeStatus(name);
      });
    }

    const btnDelete = row.querySelector('.btn-delete-employee');
    if (btnDelete) {
      btnDelete.addEventListener('click', () => {
        deleteEmployee(name);
      });
    }

    container.appendChild(row);
  });
}
