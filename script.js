/* ============================================
   SOCIAL ART CAFÉ — script.js
   Navigation · Scroll · Formulaires · Matching
   Slider Avis · FAQ · Menu Tabs · Back to top
============================================ */

/* ===========================================
   1. NAVBAR — sticky & burger menu
=========================================== */
const navbar = document.getElementById('navbar');
const navBurger = document.getElementById('navBurger');
const navLinks = document.getElementById('navLinks');

// Sticky shadow
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
  // Back to top
  const btn = document.getElementById('backToTop');
  if (window.scrollY > 400) btn.classList.add('visible');
  else btn.classList.remove('visible');
});

// Burger menu
navBurger.addEventListener('click', () => {
  navBurger.classList.toggle('active');
  navLinks.classList.toggle('open');
});

// Fermer le menu au clic sur un lien
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navBurger.classList.remove('active');
    navLinks.classList.remove('open');
  });
});

/* ===========================================
   2. REVEAL AU SCROLL (Intersection Observer)
=========================================== */
const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Délai en cascade pour les éléments dans un même parent
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, 80 * (entry.target.dataset.delay || 0));
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

// Ajouter des délais en cascade pour les grilles
document.querySelectorAll('.ateliers-grid .atelier-card, .offres-grid .offre-card, .rencontres-grid .rencontre-card').forEach((el, i) => {
  el.dataset.delay = i;
});

revealElements.forEach(el => revealObserver.observe(el));

/* ===========================================
   3. BACK TO TOP
=========================================== */
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ===========================================
   4. FORMULAIRE DE RÉSERVATION
=========================================== */

// Définir la date min à aujourd'hui
const resDateInput = document.getElementById('resDate');
if (resDateInput) {
  const today = new Date().toISOString().split('T')[0];
  resDateInput.min = today;
  resDateInput.value = today;
}

function validateReservation() {
  let isValid = true;
  const fields = [
    { id: 'resPrenom', errId: 'errPrenom', msg: 'Prénom requis.' },
    { id: 'resNom',    errId: 'errNom',    msg: 'Nom requis.' },
    { id: 'resEmail',  errId: 'errEmail',  msg: 'Email valide requis.' },
    { id: 'resActivite', errId: 'errActivite', msg: 'Veuillez choisir une activité.' },
    { id: 'resDate',   errId: 'errDate',   msg: 'Date requise.' },
    { id: 'resHeure',  errId: 'errHeure',  msg: 'Heure requise.' },
    { id: 'resPersonnes', errId: 'errPersonnes', msg: 'Nombre de personnes requis.' },
  ];

  fields.forEach(f => {
    const el = document.getElementById(f.id);
    const errEl = document.getElementById(f.errId);
    const val = el ? el.value.trim() : '';
    if (!val) {
      if (errEl) errEl.textContent = f.msg;
      if (el) el.style.borderColor = '#c0392b';
      isValid = false;
    } else if (f.id === 'resEmail' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      if (errEl) errEl.textContent = 'Format email invalide.';
      if (el) el.style.borderColor = '#c0392b';
      isValid = false;
    } else {
      if (errEl) errEl.textContent = '';
      if (el) el.style.borderColor = '';
    }
  });

  return isValid;
}

function submitReservation() {
  if (!validateReservation()) return;

  const prenom = document.getElementById('resPrenom').value.trim();
  const email  = document.getElementById('resEmail').value.trim();

  // Sauvegarder dans localStorage (optionnel)
  const reservation = {
    prenom,
    nom: document.getElementById('resNom').value.trim(),
    email,
    tel: document.getElementById('resTel').value.trim(),
    activite: document.getElementById('resActivite').value,
    date: document.getElementById('resDate').value,
    heure: document.getElementById('resHeure').value,
    personnes: document.getElementById('resPersonnes').value,
    message: document.getElementById('resMessage').value.trim(),
    timestamp: new Date().toISOString(),
  };
  try {
    const reservations = JSON.parse(localStorage.getItem('sac_reservations') || '[]');
    reservations.push(reservation);
    localStorage.setItem('sac_reservations', JSON.stringify(reservations));
  } catch(e) { /* ignore localStorage errors */ }

  // Afficher confirmation
  document.getElementById('confirmName').textContent = prenom;
  document.getElementById('confirmEmail').textContent = email;
  document.getElementById('reservationForm').style.display = 'none';
  const confirm = document.getElementById('reservationConfirm');
  confirm.classList.remove('hidden');
  confirm.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function resetReservation() {
  document.getElementById('reservationForm').style.display = 'block';
  document.getElementById('reservationConfirm').classList.add('hidden');
  document.getElementById('reservationForm').querySelectorAll('input, select, textarea').forEach(el => {
    if (el.id !== 'resDate') el.value = '';
  });
}

/* ===========================================
   5. QUESTIONNAIRE DE MATCHING
=========================================== */
let currentStep = 1;
const totalSteps = 5;

function updateProgress() {
  const pct = ((currentStep - 1) / totalSteps) * 100;
  const progressEl = document.getElementById('matchingProgress');
  const labelEl = document.getElementById('matchingStepLabel');
  if (progressEl) progressEl.style.width = pct + '%';
  if (labelEl) labelEl.textContent = `Étape ${currentStep} / ${totalSteps}`;
}

function nextStep(from) {
  // Validation légère
  if (from === 1) {
    const prenom = document.getElementById('mPrenom').value.trim();
    const age = document.getElementById('mAge').value.trim();
    const objectif = document.querySelector('input[name="mObjectif"]:checked');
    if (!prenom || !age || !objectif) {
      alert('Merci de remplir tous les champs obligatoires avant de continuer 🙏');
      return;
    }
  }

  if (from === 2) {
    // Limiter les intérêts sélectionnés — pas de limite ici, tous autorisés
  }

  if (from === 4) {
    // Valeurs — max 3
    const valeurs = document.querySelectorAll('input[name="mValeurs"]:checked');
    if (valeurs.length > 3) {
      alert('Tu peux choisir maximum 3 valeurs 😊');
      return;
    }
  }

  // Masquer étape actuelle, afficher suivante
  document.getElementById(`step${from}`).classList.remove('active');
  currentStep = from + 1;
  const next = document.getElementById(`step${currentStep}`);
  if (next) {
    next.classList.add('active');
    // Animation
    next.style.opacity = '0';
    next.style.transform = 'translateX(20px)';
    setTimeout(() => {
      next.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
      next.style.opacity = '1';
      next.style.transform = 'translateX(0)';
    }, 10);
  }
  updateProgress();
}

function prevStep(from) {
  document.getElementById(`step${from}`).classList.remove('active');
  currentStep = from - 1;
  document.getElementById(`step${currentStep}`).classList.add('active');
  updateProgress();
}

function submitMatching() {
  const email = document.getElementById('email').value.trim();
  const dimanche = document.getElementById('mDimanche').value.trim();

  // Validation
  if (!email) {
    alert('Merci de rentrer ton email 📧');
    return;
  }

  // Simuler un calcul de matching
  const interets = document.querySelectorAll('input[name="mInterets"]:checked').length;
  const valeurs = document.querySelectorAll('input[name="mValeurs"]:checked').length;
  const objectif = document.querySelector('input[name="mObjectif"]:checked');
  const rythme = document.querySelector('input[name="mRythme"]:checked');

  // Score fictif (entre 72% et 94%)
  const baseScore = 72 + Math.floor(Math.random() * 22);

  // Phrases de résultat selon objectif
  const phrases = {
    amis: "Ton profil semble compatible avec des personnes créatives, spontanées et ouvertes d'esprit qui cherchent à élargir leur cercle social dans une ambiance authentique.",
    dating: "Ton profil semble compatible avec quelqu'un de sensible, créatif et authentique, qui apprécie les rencontres en dehors des applications classiques.",
    decouvrir: "Ton profil correspond à des personnes curieuses et ouvertes, prêtes à découvrir de nouvelles perspectives dans un cadre bienveillant et inspirant.",
  };
  const phraseKey = objectif ? objectif.value : 'amis';

  // Sauvegarder dans localStorage
  const profil = {
    prenom: document.getElementById('mPrenom').value.trim(),
    age: document.getElementById('mAge').value.trim(),
    ville: document.getElementById('mVille').value.trim(),
    email: email,
    objectif: phraseKey,
    bio: document.getElementById('mBio').value.trim(),
    vibe: document.getElementById('mVibe').value.trim(),
    interets: Array.from(document.querySelectorAll('input[name="mInterets"]:checked')).map(c => c.value),
    valeurs: Array.from(document.querySelectorAll('input[name="mValeurs"]:checked')).map(c => c.value),
    rythme: rythme ? rythme.value : '',
    dimanche: dimanche,
    newsletter: document.querySelector('input[name="newsletter"]').checked,
    score: baseScore,
    timestamp: new Date().toISOString(),
  };
  try {
    localStorage.setItem('sac_profil', JSON.stringify(profil));
  } catch(e) { /* ignore */ }

  // Afficher résultat
  document.getElementById(`step${currentStep}`).classList.remove('active');
  document.getElementById('matchingResult').classList.remove('hidden');
  document.getElementById('matchingProgress').parentElement.style.display = 'none';
  document.getElementById('matchingStepLabel').style.display = 'none';

  // Remplir l'email
  document.getElementById('resultEmail').textContent = email;

  // Animer la barre de score
  setTimeout(() => {
    document.getElementById('scoreBar').style.width = baseScore + '%';
    document.getElementById('scorePct').textContent = baseScore;
  }, 300);

  document.getElementById('resultPhrase').textContent = phrases[phraseKey];

  document.getElementById('matchingResult').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function resetMatching() {
  // Reset toutes les étapes
  for (let i = 1; i <= totalSteps; i++) {
    const step = document.getElementById(`step${i}`);
    if (step) step.classList.remove('active');
  }
  document.getElementById('step1').classList.add('active');
  currentStep = 1;
  updateProgress();
  document.getElementById('matchingResult').classList.add('hidden');
  document.getElementById('scoreBar').style.width = '0%';

  // Reset form inputs
  document.querySelector('.matching-wrapper').querySelectorAll('input, textarea').forEach(el => {
    if (el.type === 'radio' || el.type === 'checkbox') el.checked = false;
    else el.value = '';
  });

  document.getElementById('matchingProgress').style.width = '0%';
}

/* Scroll vers matching depuis les cartes rencontres */
function scrollToMatching(type) {
  document.getElementById('matching').scrollIntoView({ behavior: 'smooth' });
  // Pré-sélectionner l'objectif si possible
  setTimeout(() => {
    if (type === 'amour') {
      const radio = document.querySelector('input[name="mObjectif"][value="dating"]');
      if (radio) radio.checked = true;
    } else if (type === 'amitie') {
      const radio = document.querySelector('input[name="mObjectif"][value="amis"]');
      if (radio) radio.checked = true;
    }
  }, 600);
}

/* ===========================================
   6. MENU TABS
=========================================== */
function showMenuTab(tabId) {
  // Désactiver tous les onglets et panels
  document.querySelectorAll('.menu-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.menu-panel').forEach(p => p.classList.remove('active'));

  // Activer l'onglet et le panel
  document.querySelectorAll('.menu-tab').forEach(t => {
    if (t.getAttribute('data-panel') === tabId) {
      t.classList.add('active');
    }
  });
  
  const panel = document.getElementById(tabId);
  if (panel) panel.classList.add('active');
}

/* ===========================================
   7. SLIDER AVIS CLIENTS
=========================================== */
const avisTrack = document.getElementById('avisTrack');
let currentSlide = 0;

function getCardWidth() {
  const card = avisTrack ? avisTrack.querySelector('.avis-card') : null;
  if (!card) return 0;
  return card.offsetWidth + 24; // gap
}

function buildDots() {
  const dotsContainer = document.getElementById('avisDots');
  if (!dotsContainer) return;
  const cards = avisTrack ? avisTrack.querySelectorAll('.avis-card') : [];
  dotsContainer.innerHTML = '';
  cards.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = 'avis-dot' + (i === 0 ? ' active' : '');
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  });
}

function goToSlide(index) {
  const cards = avisTrack ? avisTrack.querySelectorAll('.avis-card') : [];
  const maxIndex = cards.length - 1;
  currentSlide = Math.max(0, Math.min(index, maxIndex));
  const offset = currentSlide * getCardWidth();
  if (avisTrack) avisTrack.style.transform = `translateX(-${offset}px)`;

  // Mettre à jour les dots
  document.querySelectorAll('.avis-dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === currentSlide);
  });
}

function slideNext() {
  const cards = avisTrack ? avisTrack.querySelectorAll('.avis-card') : [];
  const maxIndex = cards.length - 1;
  goToSlide(currentSlide < maxIndex ? currentSlide + 1 : 0);
}

function slidePrev() {
  const cards = avisTrack ? avisTrack.querySelectorAll('.avis-card') : [];
  const maxIndex = cards.length - 1;
  goToSlide(currentSlide > 0 ? currentSlide - 1 : maxIndex);
}

// Auto-play toutes les 5 secondes
let avisAutoPlay = setInterval(slideNext, 5000);

// Pause au survol
if (avisTrack) {
  avisTrack.addEventListener('mouseenter', () => clearInterval(avisAutoPlay));
  avisTrack.addEventListener('mouseleave', () => {
    avisAutoPlay = setInterval(slideNext, 5000);
  });
}

// Swipe mobile
let startX = 0;
if (avisTrack) {
  avisTrack.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; });
  avisTrack.addEventListener('touchend', (e) => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? slideNext() : slidePrev();
  });
}

/* ===========================================
   8. FAQ ACCORDION
=========================================== */
function toggleFaq(btn) {
  const item = btn.parentElement;
  const answer = item.querySelector('.faq-answer');
  const isOpen = answer.classList.contains('open');

  // Fermer tous les autres
  document.querySelectorAll('.faq-answer.open').forEach(a => {
    a.classList.remove('open');
    a.previousElementSibling && a.previousElementSibling.classList.remove('active');
  });

  // Ouvrir / fermer celui-ci
  if (!isOpen) {
    answer.classList.add('open');
    btn.classList.add('active');
  }
}

/* ===========================================
   9. LIMITE DE CHECKBOXES (valeurs : max 3)
=========================================== */
document.addEventListener('change', (e) => {
  if (e.target.name === 'mValeurs') {
    const checked = document.querySelectorAll('input[name="mValeurs"]:checked');
    if (checked.length > 3) {
      e.target.checked = false;
      // Feedback visuel
      const label = e.target.closest('.checkbox-option');
      if (label) {
        label.style.animation = 'shake 0.3s ease';
        setTimeout(() => label.style.animation = '', 300);
      }
    }
  }
});

// Animation shake CSS
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-4px); }
    75% { transform: translateX(4px); }
  }
`;
document.head.appendChild(shakeStyle);

/* ===========================================
   10. INIT AU CHARGEMENT
=========================================== */
document.addEventListener('DOMContentLoaded', () => {
  buildDots();
  updateProgress();

  // Animer le hero au chargement
  const heroElements = document.querySelectorAll('.hero .reveal');
  heroElements.forEach((el, i) => {
    setTimeout(() => {
      el.classList.add('visible');
    }, 200 + i * 150);
  });

  // Active link highlighting selon la section visible
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navAnchors.forEach(a => {
          a.style.color = '';
          if (a.getAttribute('href') === `#${id}`) {
            a.style.color = 'var(--bordeaux)';
          }
        });
      }
    });
  }, { threshold: 0.3 });

  sections.forEach(s => sectionObserver.observe(s));

  // Menu tabs event listeners
  document.querySelectorAll('.menu-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const panelId = tab.getAttribute('data-panel');
      if (panelId) showMenuTab(panelId);
    });
  });

  // Réservation form submission
  const reservationForm = document.getElementById('reservationForm');
  if (reservationForm) {
    reservationForm.addEventListener('submit', (e) => {
      e.preventDefault();
      submitReservation();
    });
  }
});
