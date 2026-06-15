// ============================================
// Carrusel de tarjetas premium
// ============================================

const allCards = document.querySelectorAll('.card');
const carousel = document.getElementById('carousel');
const dotsContainer = document.getElementById('dots');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const secret = document.getElementById('secret');
const secretText = document.getElementById('secretText');
const unlockFlash = document.getElementById('unlockFlash');

const founderCard = document.querySelector('.card-founder');

let unlocked = false;
let currentIndex = 0;

// Solo las 3 tarjetas visibles inicialmente
function visibleCards() {
  return unlocked ? Array.from(allCards) : Array.from(allCards).slice(0, 3);
}

let total = visibleCards().length;

// Crear los puntos de navegación
function buildDots() {
  dotsContainer.innerHTML = '';
  visibleCards().forEach((_, i) => {
    const dot = document.createElement('div');
    dot.className = 'dot';
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
  });
}

buildDots();

// Actualiza las clases de cada tarjeta según su posición relativa
function render() {
  const visible = visibleCards();
  total = visible.length;

  allCards.forEach(card => {
    card.classList.remove('is-active', 'is-prev', 'is-next', 'is-hidden');
  });

  visible.forEach((card, i) => {
    if (i === currentIndex) {
      card.classList.add('is-active');
    } else if (i === (currentIndex - 1 + total) % total) {
      card.classList.add('is-prev');
    } else if (i === (currentIndex + 1) % total) {
      card.classList.add('is-next');
    } else {
      card.classList.add('is-hidden');
    }
  });

  // La tarjeta founder, si no está desbloqueada, queda completamente oculta
  if (!unlocked) {
    founderCard.classList.remove('is-active', 'is-prev', 'is-next', 'is-hidden');
    founderCard.style.opacity = '0';
    founderCard.style.pointerEvents = 'none';
  } else {
    founderCard.style.opacity = '';
    founderCard.style.pointerEvents = '';
  }

  const dots = document.querySelectorAll('.dot');
  dots.forEach((dot, i) => dot.classList.toggle('active', i === currentIndex));
}

function goTo(index) {
  currentIndex = (index + total) % total;
  render();
}

prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
nextBtn.addEventListener('click', () => goTo(currentIndex + 1));

render();

// ---------- Efecto tilt 3D al mover el mouse ----------
allCards.forEach(card => {
  const inner = card.querySelector('.card-inner');

  card.addEventListener('mousemove', (e) => {
    if (!card.classList.contains('is-active')) return;

    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    const tiltX = (y - 0.5) * -10;
    const tiltY = (x - 0.5) * 10;

    inner.style.setProperty('--tilt-x', `${tiltX}deg`);
    inner.style.setProperty('--tilt-y', `${tiltY}deg`);
    inner.classList.add('tilting');

    card.querySelectorAll('.card-shine').forEach(shine => {
      shine.style.backgroundPosition = `${x * 100}% ${y * 100}%`;
    });
  });

  card.addEventListener('mouseleave', () => {
    if (!card.classList.contains('is-active')) return;
    inner.classList.remove('tilting');
    card.querySelectorAll('.card-shine').forEach(shine => {
      shine.style.backgroundPosition = '0% 0%';
    });
  });

  // ---------- Click para girar la tarjeta ----------
  card.addEventListener('click', () => {
    if (!card.classList.contains('is-active')) return;
    inner.classList.remove('tilting');
    inner.style.setProperty('--tilt-x', '0deg');
    inner.style.setProperty('--tilt-y', '0deg');
    card.classList.toggle('is-flipped');
  });
});

// ---------- Easter egg ----------
let typed = '';
const foundWords = new Set();

document.addEventListener('keydown', (e) => {
  typed += e.key.toLowerCase();
  if (typed.length > 30) typed = typed.slice(-30);

  checkSecret();
});

function checkSecret() {
  const hints = {
    'gold':     '✨ Código GOLD encontrado.',
    'platinum': '🔷 Código PLATINUM encontrado.',
    'black':    '🖤 Código BLACK encontrado.'
  };

  for (const key in hints) {
    if (typed.includes(key) && !foundWords.has(key)) {
      foundWords.add(key);
      typed = '';

      if (foundWords.size < 3) {
        showSecret(`${hints[key]} (${foundWords.size}/3)`);
      } else {
        unlockFounder();
      }
    }
  }
}

function showSecret(message) {
  secretText.textContent = message;
  secret.classList.add('visible');

  clearTimeout(showSecret._timeout);
  showSecret._timeout = setTimeout(() => {
    secret.classList.remove('visible');
  }, 4000);
}

// ---------- Desbloqueo dramático ----------
function unlockFounder() {
  if (unlocked) return;

  unlocked = true;

  // Flash de luz
  unlockFlash.classList.add('active');
  setTimeout(() => unlockFlash.classList.remove('active'), 900);

  // Cambio de escena (fondo + estrellas)
  document.body.classList.add('unlocked');

  // Reconstruir dots con la nueva tarjeta incluida
  buildDots();

  // Mensaje de revelación
  showSecret('🌌 ¡FOUNDER\'S EDITION DESBLOQUEADA! Navega hasta el final del carrusel para verla.');

  // Mensaje en consola
  console.log(
    '%c🔓 FOUNDER\'S EDITION DESBLOQUEADA',
    'color:#c084fc; font-size:20px; font-weight:bold; text-shadow: 0 0 10px #c084fc;'
  );

  render();
}