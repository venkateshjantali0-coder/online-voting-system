/* ============================================================
   INDIAN ELECTION VOTING SYSTEM — app.js
   Handles: Login, Photo Preview, Candidate Selection,
            Vote Casting, SMS Success Message
   ============================================================ */

// ─────────────────────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);

function formatTime(date) {
  return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}
function formatDate(date) {
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
}
function genRef() {
  return 'ECI-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substr(2, 4).toUpperCase();
}

// ─────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────
function createParticles() {
  const wrap = $('particles');
  if (!wrap) return;
  const colors = ['#FF6B00', '#138808', '#FFD700', '#FFFFFF', '#FF9B4D', '#22C55E'];
  for (let i = 0; i < 36; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 10 + 4;
    p.style.cssText = `
      left:${Math.random() * 100}%;
      width:${size}px; height:${size}px;
      background:${colors[Math.floor(Math.random() * colors.length)]};
      animation-duration:${Math.random() * 12 + 8}s;
      animation-delay:${Math.random() * 10}s;
      opacity:0;
    `;
    wrap.appendChild(p);
  }
}

// ─────────────────────────────────────────────────────────────
// ASHOKA CHAKRA SPOKES
// ─────────────────────────────────────────────────────────────
function buildChakra() {
  const containers = document.querySelectorAll('.chakra-spokes');
  containers.forEach(container => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 50 50');
    svg.style.width = '50px';
    svg.style.height = '50px';
    svg.style.position = 'absolute';
    for (let i = 0; i < 24; i++) {
      const angle = (i * 360) / 24;
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', '25'); line.setAttribute('y1', '25');
      line.setAttribute('x2', 25 + 22 * Math.cos((angle * Math.PI) / 180));
      line.setAttribute('y2', 25 + 22 * Math.sin((angle * Math.PI) / 180));
      line.setAttribute('stroke', '#1a6fbf');
      line.setAttribute('stroke-width', '0.8');
      svg.appendChild(line);
    }
    container.appendChild(svg);
    container.style.position = 'absolute';
    container.style.inset = '0';
    container.style.display = 'flex';
    container.style.alignItems = 'center';
    container.style.justifyContent = 'center';
  });
}

// ─────────────────────────────────────────────────────────────
// SESSION STORAGE HELPER
// ─────────────────────────────────────────────────────────────
const Session = {
  save(data) { sessionStorage.setItem('voter_session', JSON.stringify(data)); },
  load() { try { return JSON.parse(sessionStorage.getItem('voter_session')); } catch (e) { return null; } },
  clear() { sessionStorage.removeItem('voter_session'); }
};

// ─────────────────────────────────────────────────────────────
// ─── LOGIN PAGE ──────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────
function initLoginPage() {
  // Photo upload / preview
  const photoInput = $('voterPhoto');
  const photoPreview = $('photoPreview');
  const photoPlaceholder = $('photoPlaceholder');
  const photoDropZone = $('photoDropZone');

  if (!photoInput) return; // not on login page

  photoInput.addEventListener('change', () => {
    const file = photoInput.files[0];
    if (file) showPhotoPreview(file);
  });

  // Drag & Drop
  photoDropZone.addEventListener('dragover', e => { e.preventDefault(); photoDropZone.classList.add('drag-over'); });
  photoDropZone.addEventListener('dragleave', () => photoDropZone.classList.remove('drag-over'));
  photoDropZone.addEventListener('drop', e => {
    e.preventDefault();
    photoDropZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      photoInput.files = e.dataTransfer.files;
      showPhotoPreview(file);
    }
  });

  function showPhotoPreview(file) {
    const reader = new FileReader();
    reader.onload = ev => {
      photoPreview.src = ev.target.result;
      photoPreview.classList.remove('hidden');
      photoPlaceholder.classList.add('hidden');
    };
    reader.readAsDataURL(file);
  }

  // ── Form Validation & Submit ──
  const form = $('loginForm');
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (validateLoginForm()) {
      const photoFile = photoInput.files[0];
      const reader = new FileReader();
      reader.onload = ev => {
        Session.save({
          voterId: $('voterId').value.trim().toUpperCase(),
          voterName: $('voterName').value.trim(),
          voterDob: $('voterDob').value,
          voterMobile: $('voterMobile').value.trim(),
          voterPhoto: ev.target.result
        });
        // Animate button then redirect
        const btn = $('loginBtn');
        btn.innerHTML = '<span class="btn-text">Verifying... ✓</span>';
        btn.style.background = 'linear-gradient(135deg,#138808,#22C55E)';
        setTimeout(() => { window.location.href = 'vote.html'; }, 1200);
      };
      if (photoFile) {
        reader.readAsDataURL(photoFile);
      } else {
        // Allow proceeding with a default avatar
        Session.save({
          voterId: $('voterId').value.trim().toUpperCase(),
          voterName: $('voterName').value.trim(),
          voterDob: $('voterDob').value,
          voterMobile: $('voterMobile').value.trim(),
          voterPhoto: null
        });
        const btn = $('loginBtn');
        btn.innerHTML = '<span class="btn-text">Verifying... ✓</span>';
        btn.style.background = 'linear-gradient(135deg,#138808,#22C55E)';
        setTimeout(() => { window.location.href = 'vote.html'; }, 1200);
      }
    }
  });

  function validateLoginForm() {
    let valid = true;

    // Voter ID
    const vid = $('voterId').value.trim();
    if (!vid || vid.length < 6) {
      showError('fgVoterId', 'errVoterId', 'Enter a valid EPIC number (min 6 characters)'); valid = false;
    } else clearError('fgVoterId', 'errVoterId');

    // Name
    const name = $('voterName').value.trim();
    if (!name || name.length < 3) {
      showError('fgName', 'errName', 'Enter your full name'); valid = false;
    } else clearError('fgName', 'errName');

    // DOB
    const dob = $('voterDob').value;
    if (!dob) {
      showError('fgDob', 'errDob', 'Select your date of birth'); valid = false;
    } else {
      const age = new Date().getFullYear() - new Date(dob).getFullYear();
      if (age < 18) { showError('fgDob', 'errDob', 'You must be at least 18 to vote'); valid = false; }
      else clearError('fgDob', 'errDob');
    }

    // Mobile
    const mobile = $('voterMobile').value.trim();
    if (!/^[6-9]\d{9}$/.test(mobile)) {
      showError('fgMobile', 'errMobile', 'Enter a valid 10-digit Indian mobile number'); valid = false;
    } else clearError('fgMobile', 'errMobile');

    return valid;
  }

  function showError(groupId, errId, msg) {
    const grp = $(groupId);
    const inp = grp.querySelector('.form-input');
    if (inp) inp.classList.add('error');
    $(errId).textContent = msg;
  }
  function clearError(groupId, errId) {
    const grp = $(groupId);
    const inp = grp.querySelector('.form-input');
    if (inp) inp.classList.remove('error');
    $(errId).textContent = '';
  }

  // Live input shake on error
  ['voterId', 'voterName', 'voterDob', 'voterMobile'].forEach(id => {
    const el = $(id);
    if (el) el.addEventListener('input', () => el.classList.remove('error'));
  });
}

// ─────────────────────────────────────────────────────────────
// ─── VOTE PAGE ───────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────
function initVotePage() {
  if (!$('castVoteBtn')) return;

  const session = Session.load();

  // Guard: redirect if not logged in
  if (!session || !session.voterId) {
    alert('⚠️ Please login first to vote.');
    window.location.href = 'index.html';
    return;
  }

  // ── Populate Voter Info ──
  $('dispName').textContent = session.voterName;
  $('dispEpic').textContent = session.voterId;
  $('badgeVoterName').textContent = session.voterName.split(' ')[0];

  const photoEl = $('voterPhotoDisplay');
  if (session.voterPhoto) {
    photoEl.src = session.voterPhoto;
  } else {
    // Default avatar using initials
    photoEl.style.display = 'none';
    const av = document.createElement('div');
    av.style.cssText = `width:90px;height:90px;border-radius:50%;background:linear-gradient(135deg,#FF6B00,#FFD700);
      display:flex;align-items:center;justify-content:center;font-size:1.8rem;font-weight:800;
      border:3px solid var(--gold);color:white;`;
    av.textContent = session.voterName.charAt(0).toUpperCase();
    photoEl.parentNode.insertBefore(av, photoEl);
  }

  // ── Candidate Names Map ──
  const candidates = {
    '1': { name: 'Shri Narayan Kumar', party: '(BJP)', symbol: '🪷' },
    '2': { name: 'Smt. Priya Sharma', party: '(INC)', symbol: '✋' },
    '3': { name: 'Shri Ramesh Yadav', party: '(SP)', symbol: '🚲' },
    '4': { name: 'Smt. Anjali Devi', party: '(BSP)', symbol: '🐘' },
    '5': { name: 'NOTA', party: '(None of the Above)', symbol: '🚫' }
  };

  // ── Candidate Selection ──
  const radios = document.querySelectorAll('.cand-radio');
  const castBtn = $('castVoteBtn');
  const preview = $('selectedPreview');
  let selectedVal = null;

  radios.forEach(radio => {
    radio.addEventListener('change', () => {
      selectedVal = radio.value;
      const cand = candidates[selectedVal];
      castBtn.disabled = false;
      castBtn.style.animation = 'none';
      void castBtn.offsetWidth;
      castBtn.style.animation = '';
      preview.innerHTML = `<span>Selected: <strong>${cand.symbol} ${cand.name} ${cand.party}</strong></span>`;
      preview.style.color = 'var(--gold)';
      preview.style.borderColor = 'var(--gold)';
    });
  });

  // ── Open Confirm Modal ──
  castBtn.addEventListener('click', () => {
    if (!selectedVal) return;
    const cand = candidates[selectedVal];
    $('modalCandName').textContent = `${cand.symbol} ${cand.name} ${cand.party}`;
    openModal('confirmModal');
  });

  $('cancelVoteBtn').addEventListener('click', () => closeModal('confirmModal'));

  // ── Confirm & Show Success ──
  $('confirmVoteBtn').addEventListener('click', () => {
    closeModal('confirmModal');

    if (!selectedVal) return;
    const cand = candidates[selectedVal];
    const now = new Date();
    const ref = genRef();
    const dateStr = formatDate(now);
    const timeStr = formatTime(now);

    // Populate Receipt
    $('rcptVoterId').textContent = session.voterId;
    $('rcptCandidate').textContent = `${cand.symbol} ${cand.name}`;
    $('rcptDateTime').textContent = `${dateStr}, ${timeStr}`;
    $('rcptRef').textContent = ref;
    $('successVoterName').textContent = `Dear ${session.voterName}, your vote has been recorded.`;

    // ── SMS Message ──
    const smsMsg =
      `✅ SUCCESS! Your vote has been cast in the INDIAN ELECTION SYSTEM 2024.

Voter: ${session.voterName}
EPIC No.: ${session.voterId}
Voted for: ${cand.symbol} ${cand.name}
Date: ${dateStr}
Time: ${timeStr}
Ref: ${ref}

🇮🇳 Thank you for participating in democracy!
– Election Commission of India
  Helpline: 1950`;

    $('smsText').textContent = smsMsg;
    $('smsTime').textContent = timeStr + ' ✓✓';

    // Confetti
    spawnConfetti();

    openModal('successModal');

    // Clear session so user can't vote twice
    Session.clear();
  });

  $('doneBtn').addEventListener('click', () => {
    closeModal('successModal');
    setTimeout(() => { window.location.href = 'index.html'; }, 400);
  });
}

function openModal(id) {
  const el = $(id);
  el.classList.add('active');
  document.body.style.overflow = 'hidden';
}
function closeModal(id) {
  const el = $(id);
  el.classList.remove('active');
  document.body.style.overflow = '';
}

// ─────────────────────────────────────────────────────────────
// CONFETTI
// ─────────────────────────────────────────────────────────────
function spawnConfetti() {
  const wrap = $('confettiWrap');
  if (!wrap) return;
  wrap.innerHTML = '';
  const colors = ['#FF6B00', '#FFD700', '#138808', '#FF9B4D', '#22C55E', '#FFFFFF', '#FF4500', '#00BFFF'];
  for (let i = 0; i < 60; i++) {
    const p = document.createElement('div');
    p.className = 'confetti-piece';
    const size = Math.random() * 10 + 5;
    p.style.cssText = `
      left:${Math.random() * 100}%;
      width:${size}px; height:${size}px;
      background:${colors[Math.floor(Math.random() * colors.length)]};
      border-radius:${Math.random() > 0.5 ? '50%' : '2px'};
      animation-duration:${Math.random() * 1.5 + 1}s;
      animation-delay:${Math.random() * 1.2}s;
    `;
    wrap.appendChild(p);
  }
}

// ─────────────────────────────────────────────────────────────
// INIT
// ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  buildChakra();
  createParticles();
  initLoginPage();
  initVotePage();
});
