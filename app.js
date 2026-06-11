// Audio setup
const AUDIO_URL = 'https://www.myinstants.com/media/sounds/ta-da_yrvBrlS.mp3';
const audio = new Audio(AUDIO_URL);
audio.preload = 'auto';

// Canvas Setup
const canvas = document.getElementById('canvas-bg');
const ctx = canvas.getContext('2d');

let width = (canvas.width = window.innerWidth);
let height = (canvas.height = window.innerHeight);

window.addEventListener('resize', () => {
  width = (canvas.width = window.innerWidth);
  height = (canvas.height = window.innerHeight);
});

// Mouse coordinates
const mouse = {
  x: -1000,
  y: -1000,
  radius: 180, // Repelling radius
  active: false
};

// Track mouse position
window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
  mouse.active = true;

  // Move the cursor glow element
  const glow = document.getElementById('cursor-glow');
  if (glow) {
    glow.style.left = `${e.clientX}px`;
    glow.style.top = `${e.clientY}px`;
  }
});

window.addEventListener('mouseleave', () => {
  mouse.active = false;
});

// Particle Types: 'heart', 'petal', 'gift'
class Particle {
  constructor(isBurst = false, burstX = 0, burstY = 0) {
    this.reset(isBurst, burstX, burstY);
  }

  reset(isBurst = false, burstX = 0, burstY = 0) {
    if (isBurst) {
      this.x = burstX;
      this.y = burstY;
      this.z = Math.random() * 100 - 50; // Spreads them in depth
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 8 + 3;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed - Math.random() * 3; // Upward initial burst
      this.vz = (Math.random() - 0.5) * 4;
    } else {
      this.x = Math.random() * width;
      this.y = Math.random() * -height - 50; // Start offscreen
      this.z = Math.random() * 200 - 50;
      this.vx = (Math.random() - 0.5) * 1.5;
      this.vy = Math.random() * 1.5 + 0.8; // Falling speed
      this.vz = (Math.random() - 0.5) * 0.5;
    }

    this.type = ['petal', 'heart', 'gift'][Math.floor(Math.random() * 3)];
    this.size = Math.random() * 12 + 10;
    
    // Glowing neon color palette
    if (this.type === 'heart') {
      this.color = `hsl(${Math.random() * 20 + 340}, 100%, 65%)`; // Pink / Red
    } else if (this.type === 'petal') {
      this.color = `hsl(${Math.random() * 30 + 330}, 100%, 75%)`; // Light Cherry Blossom Pink
    } else {
      this.color = `hsl(${Math.random() * 40 + 40}, 100%, 60%)`; // Gold / Amber
    }

    // 3D rotations (in radians)
    this.rx = Math.random() * Math.PI * 2;
    this.ry = Math.random() * Math.PI * 2;
    this.rz = Math.random() * Math.PI * 2;

    // Rotation speeds
    this.vrx = (Math.random() - 0.5) * 0.04;
    this.vry = (Math.random() - 0.5) * 0.04;
    this.vrz = (Math.random() - 0.5) * 0.04;

    this.alpha = Math.random() * 0.3 + 0.6; // High opacity glowing cores
    this.isBurst = isBurst;
    this.life = isBurst ? Math.random() * 60 + 90 : 1; // Lifetime for burst particles
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.z += this.vz;

    this.rx += this.vrx;
    this.ry += this.vry;
    this.rz += this.vrz;

    if (!this.isBurst) {
      this.vx += Math.sin(this.y * 0.01 + this.x * 0.005) * 0.01;
    }

    const fov = 350;
    const projX = this.x;
    const projY = this.y;

    // Interactive Mouse Repelling Logic
    if (mouse.active) {
      const dx = projX - mouse.x;
      const dy = projY - mouse.y;
      const dist = Math.hypot(dx, dy);

      if (dist < mouse.radius) {
        const force = (mouse.radius - dist) / mouse.radius;
        const pushStrength = 6;
        
        const pushX = (dx / dist) * force * pushStrength;
        const pushY = (dy / dist) * force * pushStrength;

        this.x += pushX;
        this.y += pushY;

        this.vx += pushX * 0.08;
        this.vy += pushY * 0.08;
      }
    }

    if (this.isBurst) {
      this.vy += 0.06;
      this.vx *= 0.98;
      this.vy *= 0.98;
      this.vz *= 0.98;
      this.life--;
      this.alpha = this.life / 150;
    }

    if (!this.isBurst) {
      if (this.y > height + 50 || this.x < -50 || this.x > width + 50 || this.z > 400 || this.z < -200) {
        this.reset();
      }
    }
  }

  draw() {
    const fov = 350;
    const scale = fov / (fov + this.z);
    const renderSize = Math.max(1, this.size * scale);
    
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rz);
    ctx.globalAlpha = Math.max(0, this.alpha);

    ctx.shadowColor = this.color;
    ctx.shadowBlur = renderSize * 0.8;
    ctx.fillStyle = this.color;
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 2;

    if (this.type === 'heart') {
      const squeezeX = Math.abs(Math.sin(this.ry));
      const squeezeY = Math.abs(Math.cos(this.rx));
      ctx.scale(squeezeX, squeezeY);
      drawHeartShape(0, 0, renderSize);
    } else if (this.type === 'petal') {
      const cosX = Math.cos(this.rx);
      const sinY = Math.sin(this.ry);
      ctx.beginPath();
      ctx.ellipse(0, 0, renderSize * 0.8, renderSize * Math.abs(cosX), sinY, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === 'gift') {
      ctx.rotate(this.rx + this.ry);
      drawGiftShape(renderSize);
    }

    ctx.restore();
  }
}

// Draw Heart helper
function drawHeartShape(x, y, size) {
  ctx.beginPath();
  const topCurveHeight = size * 0.3;
  ctx.moveTo(x, y + topCurveHeight);
  ctx.bezierCurveTo(x - size/2, y - size/2, x - size, y + size/3, x, y + size);
  ctx.bezierCurveTo(x + size, y + size/3, x + size/2, y - size/2, x, y + topCurveHeight);
  ctx.closePath();
  ctx.fill();
}

// Draw Gift Box helper
function drawGiftShape(size) {
  ctx.fillStyle = 'rgba(255, 183, 3, 0.4)';
  ctx.fillRect(-size/2, -size/2, size, size);
  ctx.strokeRect(-size/2, -size/2, size, size);

  ctx.strokeStyle = '#ff4d6d';
  ctx.lineWidth = size * 0.15;
  ctx.beginPath();
  ctx.moveTo(0, -size/2);
  ctx.lineTo(0, size/2);
  ctx.moveTo(-size/2, 0);
  ctx.lineTo(size/2, 0);
  ctx.stroke();

  ctx.fillStyle = '#ff4d6d';
  ctx.beginPath();
  ctx.arc(-size*0.15, -size*0.6, size*0.15, 0, Math.PI*2);
  ctx.arc(size*0.15, -size*0.6, size*0.15, 0, Math.PI*2);
  ctx.fill();
}

// Initialize Particle Array
const particles = [];
const maxParticles = 70;

for (let i = 0; i < maxParticles; i++) {
  particles.push(new Particle());
}

// Animation Loop
function animate() {
  ctx.fillStyle = 'rgba(7, 7, 10, 0.2)';
  ctx.fillRect(0, 0, width, height);

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.update();
    p.draw();

    if (p.isBurst && p.life <= 0) {
      particles.splice(i, 1);
    }
  }

  const standardCount = particles.filter(p => !p.isBurst).length;
  if (standardCount < maxParticles) {
    particles.push(new Particle());
  }

  requestAnimationFrame(animate);
}

// Start physics
animate();

// --- Envelope & Netflix Interaction Logic ---
const envelopeContainer = document.getElementById('envelope-container');
const envelope = document.getElementById('envelope');
const hintText = document.getElementById('hint-text');
const congratsBtn = document.getElementById('congrats-btn');
const netflixContainer = document.getElementById('netflix-container');
const btnPlay = document.getElementById('btn-play');

const defaultText = 'For Neha 💖';
const hoverText = 'click it suar ladki';

// Envelope Hover Prompt toggle
envelopeContainer.addEventListener('mouseenter', () => {
  if (envelope.classList.contains('open')) return;
  hintText.classList.add('hover-state');
  typeWriterEffect(hintText, hoverText);
});

envelopeContainer.addEventListener('mouseleave', () => {
  if (envelope.classList.contains('open')) return;
  hintText.classList.remove('hover-state');
  typeWriterEffect(hintText, defaultText);
});

// Typewriter visual helper
let typewriterTimeout;
function typeWriterEffect(element, targetText) {
  clearTimeout(typewriterTimeout);
  element.textContent = '';
  let i = 0;
  
  function type() {
    if (i < targetText.length) {
      element.textContent += targetText.charAt(i);
      i++;
      typewriterTimeout = setTimeout(type, 35);
    }
  }
  type();
}

// Handle Envelope click & unlock reveal
envelopeContainer.addEventListener('click', () => {
  if (envelope.classList.contains('open')) return;

  envelope.classList.add('open');
  playTaDaSound();

  // Play background music video via YouTube API
  if (ytPlayer && typeof ytPlayer.playVideo === 'function') {
    ytPlayer.playVideo();
  }

  // Show the music toggle button
  const musicToggleEl = document.getElementById('music-toggle');
  if (musicToggleEl) {
    musicToggleEl.classList.add('visible');
    musicToggleEl.classList.add('spinning');
  }

  // Burst confetti on open
  const rect = envelopeContainer.getBoundingClientRect();
  triggerConfettiBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);

  // Show the congratulations button
  setTimeout(() => {
    congratsBtn.classList.add('visible');
  }, 1000);
});

// Handle Congratulations button click (Transitions to Netflix Page)
congratsBtn.addEventListener('click', (e) => {
  e.stopPropagation();

  // Fade out envelope and congratulations button
  envelopeContainer.classList.add('fade-out');
  congratsBtn.classList.add('fade-out');

  // Trigger high-volume spark transition burst
  triggerConfettiBurst(width / 2, height / 2, 70);

  // Smoothly reveal Netflix Documentary Page
  setTimeout(() => {
    netflixContainer.classList.add('netflix-page-visible');
    // Trigger confetti from corners on screen entry
    triggerConfettiBurst(100, 100, 30);
    triggerConfettiBurst(width - 100, 100, 30);
  }, 600);
});

// Hook Netflix Play button to open Episode 1 directly
btnPlay.addEventListener('click', () => {
  playTaDaSound();
  openEpisodeModal(0);
});

// Audio Play Helper
function playTaDaSound() {
  audio.currentTime = 0;
  audio.play().catch(err => {
    console.log('Audio autoplay blocked or failed. User interaction resolves it.', err);
  });
}

// Spark / Confetti Burst Helper
function triggerConfettiBurst(x, y, count = 55) {
  for (let i = 0; i < count; i++) {
    particles.push(new Particle(true, x, y));
  }
}

// --- Netflix Detailed Episode Popups Logic ---
const episodesData = [
  {
    num: 1,
    title: "The Cute Bangalan",
    duration: "45m",
    icon: "🌸",
    image: "https://media1.tenor.com/m/_jYQGEQQiY8AAAAd/cat-67.gif",
    bannerBg: "linear-gradient(135deg, #1b0f20 0%, #3e1b3f 100%)",
    description: "Looking back, meeting you was so unexpectedly special. Who would've thought that randomly crossing paths online while grinding through that Kaggle data analyst course would lead to this? It was so awesome from the start, and those early days are still some of my favorite, veryy good moments. I really love you so much as my best friend, and I'm so glad we connected."
  },
  {
    num: 2,
    title: "The Assignment Pegger",
    duration: "52m",
    icon: "📝",
    image: "https://media1.tenor.com/m/tG9tx98sqGgAAAAd/cat.gif",
    bannerBg: "linear-gradient(135deg, #0e1e24 0%, #173d40 100%)",
    description: "Things really shifted for me around 9 December 2025. That was the exact time I started loving you even more as my best friend.<br><br>I remember intentionally sharing so many of my own stories with you, just trying to get you to open up because I knew you could be pretty insecure. But honestly? You were the one changing things for me. Before you came along, my life felt kind of sad and stagnant. Your presence turned everything around and made it a genuinely good life, just because you were there."
  },
  {
    num: 3,
    title: "The Literary Promise",
    duration: "60m",
    icon: "📖",
    image: "https://media.tenor.com/pcbkkmDMgyEAAAAi/chips-cat.gif",
    bannerBg: "linear-gradient(135deg, #221a0f 0%, #473217 100%)",
    description: "I look at you today and see this incredibly great, ambitious girl who loves diving into random intellectual stuffs. I truly hope we keep growing together side by side and gettt too biggggggggg!"
  }
];

let currentEpisodeIdx = 0;

const episodeModal = document.getElementById('episode-modal');
const modalClose = document.getElementById('modal-close');
const modalTitle = document.getElementById('modal-title');
const modalEpisodeNum = document.getElementById('modal-episode-num');
const modalDuration = document.getElementById('modal-duration');
const modalDescription = document.getElementById('modal-description');
const modalIcon = document.getElementById('modal-icon');
const modalBanner = document.getElementById('modal-banner');
const modalBannerImg = document.getElementById('modal-banner-img');
const btnNextEpisode = document.getElementById('btn-next-episode');

// Populate and open Modal
function openEpisodeModal(idx) {
  currentEpisodeIdx = idx;
  const data = episodesData[idx];
  if (data) {
    modalEpisodeNum.textContent = data.num;
    modalTitle.textContent = data.title;
    modalDuration.textContent = data.duration;
    modalDescription.innerHTML = data.description;
    modalBanner.style.background = data.bannerBg;

    if (data.image) {
      modalIcon.style.display = 'none';
      modalBannerImg.src = data.image;
      modalBannerImg.style.display = 'block';
    } else {
      modalIcon.style.display = 'block';
      modalBannerImg.style.display = 'none';
      modalIcon.textContent = data.icon;
    }

    updateNextButtonLabel();

    // Reveal Modal
    episodeModal.classList.remove('modal-hidden');
    episodeModal.classList.add('modal-visible');

    // Confetti burst
    triggerConfettiBurst(width / 2, height / 2, 20);
  }
}

function updateNextButtonLabel() {
  if (currentEpisodeIdx === episodesData.length - 1) {
    btnNextEpisode.innerHTML = 'Replay Series ↺';
  } else {
    btnNextEpisode.innerHTML = 'Next Episode ⏭';
  }
}

// Attach click listeners to all episode cards
document.querySelectorAll('.episode-card').forEach((card) => {
  card.addEventListener('click', () => {
    const idx = parseInt(card.getAttribute('data-episode-idx'), 10);
    openEpisodeModal(idx);
  });
});

// Next Episode click logic inside modal
btnNextEpisode.addEventListener('click', () => {
  const modalContentEl = document.querySelector('.modal-content');
  
  // Apply visual page-flip fade transition
  modalContentEl.classList.add('fade-flip');
  
  // Advance index after half of transition
  setTimeout(() => {
    currentEpisodeIdx++;
    if (currentEpisodeIdx >= episodesData.length) {
      currentEpisodeIdx = 0; // Replay loop
    }
    
    const data = episodesData[currentEpisodeIdx];
    if (data) {
      modalEpisodeNum.textContent = data.num;
      modalTitle.textContent = data.title;
      modalDuration.textContent = data.duration;
      modalDescription.innerHTML = data.description;
      modalBanner.style.background = data.bannerBg;

      if (data.image) {
        modalIcon.style.display = 'none';
        modalBannerImg.src = data.image;
        modalBannerImg.style.display = 'block';
      } else {
        modalIcon.style.display = 'block';
        modalBannerImg.style.display = 'none';
        modalIcon.textContent = data.icon;
      }
      
      updateNextButtonLabel();
      triggerConfettiBurst(width / 2, height / 2, 15);
    }
    
    // Smoothly fade back in
    setTimeout(() => {
      modalContentEl.classList.remove('fade-flip');
    }, 50);
  }, 220);
});

// Close Modal helper
function closeModal() {
  episodeModal.classList.remove('modal-visible');
  setTimeout(() => {
    episodeModal.classList.add('modal-hidden');
  }, 500);
}

modalClose.addEventListener('click', (e) => {
  e.stopPropagation();
  closeModal();
});

// Close when clicking outside content card
episodeModal.addEventListener('click', (e) => {
  if (e.target === episodeModal) {
    closeModal();
  }
});

// --- YouTube Background Music Player Callback ---
let ytPlayer;
window.onYouTubeIframeAPIReady = function() {
  ytPlayer = new YT.Player('yt-player', {
    height: '0',
    width: '0',
    videoId: 'V62OaPNcVZQ',
    playerVars: {
      playsinline: 1,
      loop: 1,
      playlist: 'V62OaPNcVZQ',
      controls: 0,
      rel: 0,
      modestbranding: 1
    },
    events: {
      onReady: (event) => {
        event.target.setVolume(35); // Comfortable ambient sound volume
      }
    }
  });
};

// Floating Music Toggle Control Click Listener
const musicToggle = document.getElementById('music-toggle');
let isMuted = false;

musicToggle.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!ytPlayer) return;

  if (isMuted) {
    try {
      if (typeof ytPlayer.unmute === 'function') {
        ytPlayer.unmute();
      }
    } catch (err) {
      console.log('Unmute call blocked or failed', err);
    }
    musicToggle.innerHTML = '🎵';
    musicToggle.classList.add('spinning');
    isMuted = false;
  } else {
    try {
      if (typeof ytPlayer.mute === 'function') {
        ytPlayer.mute();
      }
    } catch (err) {
      console.log('Mute call blocked or failed', err);
    }
    musicToggle.innerHTML = '🔇';
    musicToggle.classList.remove('spinning');
    isMuted = true;
  }
});
