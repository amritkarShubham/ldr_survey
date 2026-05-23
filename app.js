'use strict';
(function initStarfield() {
  const canvas = document.getElementById('starfield');
  const ctx = canvas.getContext('2d');
  let stars = [];
  let rafId;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createStars(n = 160) {
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.4 + 0.3,
      alpha: Math.random() * 0.7 + 0.15,
      speed: Math.random() * 0.015 + 0.005,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  function drawStars(ts) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    stars.forEach(s => {
      const a = s.alpha + Math.sin(ts * s.speed + s.phase) * 0.25;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(240, 60%, 95%, ${Math.max(0, a)})`;
      ctx.fill();
    });
    rafId = requestAnimationFrame(drawStars);
  }

  resize();
  createStars();
  requestAnimationFrame(drawStars);

  window.addEventListener('resize', () => { resize(); createStars(); });
})();

(function initParticles() {
  const container = document.getElementById('particles');
  const emojis = ['♥', '✦', '✨', '💫', '🌙', '⭐', '💜'];
  const colors = [
    'hsl(280,80%,70%)', 'hsl(330,80%,70%)', 'hsl(42,85%,65%)',
    'hsl(200,80%,70%)', 'hsl(310,70%,75%)'
  ];

  function spawnParticle() {
    const el = document.createElement('div');
    el.classList.add('particle');
    const useEmoji = Math.random() > 0.5;
    const size = Math.random() * 10 + 4;
    el.style.cssText = `
      left: ${Math.random() * 100}%;
      width: ${size}px;
      height: ${size}px;
      font-size: ${size * 1.1}px;
      color: ${colors[Math.floor(Math.random() * colors.length)]};
      animation-duration: ${Math.random() * 12 + 10}s;
      animation-delay: ${Math.random() * 8}s;
    `;
    if (useEmoji) {
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      el.style.background = 'transparent';
      el.style.width = 'auto';
      el.style.height = 'auto';
      el.style.borderRadius = '0';
    } else {
      el.style.background = colors[Math.floor(Math.random() * colors.length)];
      el.style.opacity = '0.3';
    }
    container.appendChild(el);
    setTimeout(() => el.remove(), 24000);
  }

  for (let i = 0; i < 12; i++) spawnParticle();
  setInterval(spawnParticle, 2200);
})();

const state = {
  currentStep: 1,
  totalSteps: 8,
  answers: {
    distance: null,
    duration: null,
    hardest: null,
    rituals: [],
    magicMoment: '',
    dreamFeature: null,
    confidence: 50,
    name: '',
    email: '',
    sharePartner: false,
  }
};

function switchSection(hideId, showId) {
  const hideEl = document.getElementById(hideId);
  const showEl = document.getElementById(showId);

  function doSwitch() {
    hideEl.classList.remove('active');
    hideEl.classList.add('hidden');
    showEl.classList.remove('hidden');
    showEl.classList.add('active');
  }

  if (!document.startViewTransition) {
    doSwitch();
    return;
  }

  document.startViewTransition(doSwitch);
}

function goToStep(nextStep) {
  const currentEl = document.getElementById(`step-${state.currentStep}`);
  const nextEl = document.getElementById(`step-${nextStep}`);
  if (!nextEl) return;

  // Animate out
  currentEl.classList.add('exiting');

  setTimeout(() => {
    currentEl.classList.remove('active', 'exiting');
    currentEl.classList.add('hidden');

    nextEl.classList.remove('hidden');
    nextEl.classList.add('active');

    // Focus management for accessibility
    nextEl.querySelector('h2')?.focus?.();

    state.currentStep = nextStep;
    updateProgress();
  }, 280);
}

function goToPrevStep(prevStep) {
  const currentEl = document.getElementById(`step-${state.currentStep}`);
  const prevEl = document.getElementById(`step-${prevStep}`);
  if (!prevEl) return;

  currentEl.classList.add('exiting');

  setTimeout(() => {
    currentEl.classList.remove('active', 'exiting');
    currentEl.classList.add('hidden');

    prevEl.classList.remove('hidden');
    prevEl.classList.add('active');

    prevEl.querySelector('h2')?.focus?.();

    state.currentStep = prevStep;
    updateProgress();
  }, 280);
}

function updateProgress() {
  const pct = ((state.currentStep - 1) / (state.totalSteps - 1)) * 100;
  const fill = document.getElementById('progress-fill');
  const label = document.getElementById('progress-label');
  const wrap = document.getElementById('progress-bar-wrap');

  fill.style.width = `${pct}%`;
  label.textContent = `Step ${state.currentStep} of ${state.totalSteps}`;
  wrap.setAttribute('aria-valuenow', Math.round(pct));
}

function initOptionButtons() {
  // Single-select steps
  const singleStepMap = {
    1: 'distance',
    2: 'duration',
    3: 'hardest',
    6: 'dreamFeature',
  };

  [1, 2, 3, 6].forEach(step => {
    const stepEl = document.getElementById(`step-${step}`);
    const btns = stepEl.querySelectorAll('.option-btn:not(.multi)');
    const nextBtn = document.getElementById(`next-${step}`);

    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        btns.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        state.answers[singleStepMap[step]] = btn.dataset.value;
        if (nextBtn) nextBtn.disabled = false;
      });
    });
  });

  // Multi-select step 4
  const step4 = document.getElementById('step-4');
  const multiBtns = step4.querySelectorAll('.option-btn.multi');
  const next4 = document.getElementById('next-4');

  multiBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('selected');
      const val = btn.dataset.value;
      if (btn.classList.contains('selected')) {
        state.answers.rituals.push(val);
      } else {
        state.answers.rituals = state.answers.rituals.filter(v => v !== val);
      }
      next4.disabled = state.answers.rituals.length === 0;
    });
  });
}

function initTextarea() {
  const ta = document.getElementById('magic-moment-text');
  const counter = document.getElementById('char-count');
  const next5 = document.getElementById('next-5');

  ta.addEventListener('input', () => {
    const len = ta.value.trim().length;
    counter.textContent = ta.value.length;
    state.answers.magicMoment = ta.value;
    next5.disabled = len < 10;
  });
}

function initSlider() {
  const slider = document.getElementById('confidence-slider');
  const display = document.getElementById('slider-value-display');
  const emoji = document.getElementById('mood-emoji');
  const text = document.getElementById('mood-text');

  const moods = [
    { max: 15,  e: '😔', t: 'Just trying to hold on...' },
    { max: 30,  e: '😟', t: 'It\'s really hard right now' },
    { max: 45,  e: '🤔', t: 'Taking it one day at a time' },
    { max: 60,  e: '🌤️', t: 'Cautiously optimistic' },
    { max: 75,  e: '😊', t: 'Feeling good about the future' },
    { max: 88,  e: '🥰', t: 'Deeply confident in us' },
    { max: 101, e: '💪', t: 'Distance is just a detail!' },
  ];

  function updateMood(val) {
    const mood = moods.find(m => val < m.max);
    emoji.textContent = mood.e;
    text.textContent = mood.t;
    display.textContent = `${val}%`;
    slider.style.setProperty('--slider-pct', `${val}%`);
    state.answers.confidence = val;
  }

  slider.addEventListener('input', () => updateMood(parseInt(slider.value)));
  updateMood(50);
}

function initNavigation() {
  // Next buttons
  document.querySelectorAll('.next-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = parseInt(btn.dataset.next);
      if (!btn.disabled) goToStep(next);
    });
  });

  // Back buttons
  document.querySelectorAll('.back-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const prev = parseInt(btn.dataset.back);
      goToPrevStep(prev);
    });
  });
}

function initSubmit() {
  const submitBtn = document.getElementById('submit-btn');
  const nameInput = document.getElementById('your-name');
  const emailInput = document.getElementById('your-email');
  const shareCheck = document.getElementById('share-partner');

  submitBtn.addEventListener('click', () => {
    state.answers.name = nameInput.value.trim();
    state.answers.email = emailInput.value.trim();
    state.answers.sharePartner = shareCheck.checked;

    // Basic validation
    if (!state.answers.email || !isValidEmail(state.answers.email)) {
      emailInput.focus();
      emailInput.style.borderColor = 'hsl(340,80%,60%)';
      emailInput.style.boxShadow = '0 0 0 3px hsl(340,80%,60%,0.2)';
      setTimeout(() => {
        emailInput.style.borderColor = '';
        emailInput.style.boxShadow = '';
      }, 2500);
      return;
    }

    console.log('📊 Survey Submitted:', JSON.stringify(state.answers, null, 2));

    // Switch to thank you
    switchSection('survey-section', 'thankyou-section');
    launchConfetti();
  });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function launchConfetti() {
  const container = document.getElementById('confetti-container');
  const colors = ['#c084fc', '#f472b6', '#fbbf24', '#60a5fa', '#a78bfa', '#fb7185', '#34d399'];

  for (let i = 0; i < 80; i++) {
    const el = document.createElement('div');
    el.classList.add('confetti-piece');
    const size = Math.random() * 10 + 5;
    el.style.cssText = `
      left: ${Math.random() * 100}%;
      top: 0;
      width: ${size}px;
      height: ${size}px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      animation-duration: ${Math.random() * 2.5 + 1.5}s;
      animation-delay: ${Math.random() * 1.2}s;
    `;
    container.appendChild(el);
    setTimeout(() => el.remove(), 5000);
  }
}

document.getElementById('start-survey-btn').addEventListener('click', () => {
  switchSection('hero-section', 'survey-section');
  updateProgress();
});

window.shareLink = function() {
  const url = window.location.href;
  const text = '💌 My partner is building something special for long-distance couples — take this quick survey and help shape it!';

  if (navigator.share) {
    navigator.share({ title: 'Miles Apart, Hearts Together', text, url }).catch(() => {});
  } else {
    navigator.clipboard?.writeText(url).then(() => {
      const btn = document.getElementById('share-btn');
      const orig = btn.innerHTML;
      btn.innerHTML = '<span class="btn-text">Link copied! ✓</span>';
      setTimeout(() => { btn.innerHTML = orig; }, 2500);
    });
  }
};

initOptionButtons();
initTextarea();
initSlider();
initNavigation();
initSubmit();
