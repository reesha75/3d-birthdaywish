// --- DYNAMIC GSAP CDN LOADER ---
function loadGSAP(callback) {
  if (window.gsap) {
    callback();
    return;
  }
  const script = document.createElement('script');
  script.src = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js';
  script.onload = () => {
    callback();
  };
  script.onerror = () => {
    console.warn("GSAP CDN failed to load. Falling back to default animations.");
    callback();
  };
  document.head.appendChild(script);
}

document.addEventListener('DOMContentLoaded', () => {
  loadGSAP(() => {
    // --- CUSTOM CURSOR ---
    initCustomCursor();

    // --- AUDIO SYNTHESIZER FOR SOUND EFFECTS ---
    const synth = initAudioSynth();

    // --- FLOATING NAVBAR MOBILE ---
    initNavbar();

    // --- BACKGROUND CANVAS PARTICLES ---
    initBgCanvas();

    // --- PAGE SPECIFIC ROUTERS ---
    const bodyMode = document.body.getAttribute('data-bg-mode');
    
    if (bodyMode === 'sky') {
      initLandingPage(synth);
    } else if (bodyMode === 'timeline') {
      initTimelinePage(synth);
    } else if (bodyMode === 'gallery') {
      initGalleryPage(synth);
    } else if (bodyMode === 'wishes') {
      initWishesPage(synth);
    } else if (bodyMode === 'memories') {
      initMemoriesPage(synth);
    } else if (bodyMode === 'surprise') {
      initSurprisePage(synth);
    } else if (bodyMode === 'music') {
      initMusicPage(synth);
    }

    // --- GLOBAL BUTTON HOVER SOUNDS ---
    attachGlobalHoverSounds(synth);

    // --- SECRET EASTER EGG KEY SEQUENCE ---
    initEasterEgg(synth);

    // --- PLAY CUTE GSAP ANIMATIONS ---
    playCuteGSAPAnimations();
  });
});

/* ==========================================
   1. CUSTOM CURSOR
   ========================================== */
function initCustomCursor() {
  // Do not initialize cursor on mobile
  if (window.innerWidth <= 500) return;

  const cursor = document.createElement('div');
  cursor.className = 'custom-cursor';
  const follower = document.createElement('div');
  follower.className = 'custom-cursor-follower';

  document.body.appendChild(cursor);
  document.body.appendChild(follower);

  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;
  let lastTrailTime = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    cursor.style.left = mouseX + 'px';
    cursor.style.top = mouseY + 'px';

    // Spawn trail
    const now = Date.now();
    if (now - lastTrailTime > 60) {
      spawnCuteTrailSparkle(mouseX, mouseY);
      lastTrailTime = now;
    }
  });

  // Smooth trailing for the follower
  function updateFollower() {
    let dx = mouseX - followerX;
    let dy = mouseY - followerY;
    
    followerX += dx * 0.15;
    followerY += dy * 0.15;
    
    follower.style.left = followerX + 'px';
    follower.style.top = followerY + 'px';
    
    requestAnimationFrame(updateFollower);
  }
  updateFollower();

  // Hover triggers
  const hoverElements = 'a, button, .btn-premium, .envelope-heart, .wish-card, .reason-card, .gallery-item, .gift-box-container, .candle';
  
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverElements)) {
      cursor.classList.add('cursor-hover');
      follower.classList.add('follower-hover');
    }
  });

  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverElements)) {
      cursor.classList.remove('cursor-hover');
      follower.classList.remove('follower-hover');
    }
  });

  // Heart Burst on click
  document.addEventListener('click', (e) => {
    createClickParticles(e.clientX, e.clientY);
  });
}

function spawnCuteTrailSparkle(x, y) {
  const trail = document.createElement('div');
  trail.className = 'cute-cursor-trail';
  const symbols = ['🌸', '✨', '💖', '⭐', '🎈', '🍭', '🧸', '🐣'];
  trail.innerText = symbols[Math.floor(Math.random() * symbols.length)];
  trail.style.left = x + 'px';
  trail.style.top = y + 'px';
  trail.style.fontSize = (Math.random() * 8 + 12) + 'px';
  document.body.appendChild(trail);

  const angle = Math.random() * Math.PI * 2;
  const speed = Math.random() * 1.5 + 0.8;
  const vx = Math.cos(angle) * speed;
  const vy = Math.sin(angle) * speed + 1; // drift down

  let opacity = 1;
  let scale = 1;
  let px = x;
  let py = y;

  function animateTrail() {
    px += vx;
    py += vy;
    opacity -= 0.02;
    scale -= 0.025;

    trail.style.left = px + 'px';
    trail.style.top = py + 'px';
    trail.style.opacity = opacity;
    trail.style.transform = `scale(${scale}) rotate(${opacity * 360}deg)`;

    if (opacity > 0 && scale > 0) {
      requestAnimationFrame(animateTrail);
    } else {
      trail.remove();
    }
  }
  requestAnimationFrame(animateTrail);
}

function createClickParticles(x, y) {
  const colors = ['#ff758f', '#ffb3c1', '#7b2cbf', '#c77dff', '#ffbe0b'];
  const particleCount = 8;
  
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.className = 'click-particle';
    particle.style.left = x + 'px';
    particle.style.top = y + 'px';
    
    const angle = (i / particleCount) * Math.PI * 2 + (Math.random() * 0.4 - 0.2);
    const speed = 40 + Math.random() * 60;
    const tx = Math.cos(angle) * speed;
    const ty = Math.sin(angle) * speed;
    
    particle.style.setProperty('--tx', `${tx}px`);
    particle.style.setProperty('--ty', `${ty}px`);
    particle.style.background = colors[Math.floor(Math.random() * colors.length)];
    
    // Custom shape - sometimes a heart!
    if (Math.random() > 0.5) {
      particle.style.clipPath = "path('M6 2.2c.2-.2 3.1-2.9 6.1-.2 3 2.7.2 5.5-6 10-6.2-4.5-9-7.3-6-10 3-2.7 5.9 0 6 .2z')";
      particle.style.width = '16px';
      particle.style.height = '16px';
    }

    document.body.appendChild(particle);
    
    setTimeout(() => {
      particle.remove();
    }, 800);
  }
}

/* ==========================================
   2. WEB AUDIO SYNTHESIZER
   ========================================== */
function initAudioSynth() {
  let audioCtx = null;

  function getAudioContext() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  return {
    playPop() {
      try {
        const ctx = getAudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.1);
        
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
        
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
      } catch (err) {
        console.warn('Web Audio blocked or unsupported.', err);
      }
    },
    
    playHover() {
      try {
        const ctx = getAudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(500, ctx.currentTime + 0.15);
        
        gain.gain.setValueAtTime(0.03, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 0.15);
        
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      } catch (err) {}
    },

    playRibbonOpen() {
      try {
        const ctx = getAudioContext();
        const bufferSize = ctx.sampleRate * 0.4;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(800, ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(5000, ctx.currentTime + 0.4);
        
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
        
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        
        noise.start();
        noise.stop(ctx.currentTime + 0.4);
      } catch (err) {}
    },

    playCardFlip() {
      try {
        const ctx = getAudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.15);
        
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        
        osc.start();
        osc.stop(ctx.currentTime + 0.15);
      } catch (err) {}
    },

    playFireworks() {
      try {
        const ctx = getAudioContext();
        // Bass boom
        const osc = ctx.createOscillator();
        const gainOsc = ctx.createGain();
        osc.connect(gainOsc);
        gainOsc.connect(ctx.destination);
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(120, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + 0.4);
        gainOsc.gain.setValueAtTime(0.4, ctx.currentTime);
        gainOsc.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
        
        osc.start();
        osc.stop(ctx.currentTime + 0.4);

        // Crackles (delayed highpass noise)
        setTimeout(() => {
          const bufferSize = ctx.sampleRate * 0.5;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          
          const hpFilter = ctx.createBiquadFilter();
          hpFilter.type = 'highpass';
          hpFilter.frequency.setValueAtTime(2000, ctx.currentTime);
          
          const gainNoise = ctx.createGain();
          gainNoise.gain.setValueAtTime(0.08, ctx.currentTime);
          gainNoise.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
          
          noise.connect(hpFilter);
          hpFilter.connect(gainNoise);
          gainNoise.connect(ctx.destination);
          
          noise.start();
          noise.stop(ctx.currentTime + 0.5);
        }, 150);
      } catch (err) {}
    }
  };
}

function attachGlobalHoverSounds(synth) {
  const targets = 'a, button, .nav-links a, .btn-premium, .envelope-heart, .wish-card, .reason-card, .gallery-item';
  document.addEventListener('mouseenter', (e) => {
    if (e.target.closest(targets)) {
      synth.playHover();
    }
  }, true);
}

/* ==========================================
   3. FLOATING NAVBAR NAVIGATION
   ========================================== */
function initNavbar() {
  const toggle = document.querySelector('.nav-toggle');
  const linksContainer = document.querySelector('.nav-links');

  if (toggle && linksContainer) {
    toggle.addEventListener('click', () => {
      linksContainer.classList.toggle('active');
      toggle.classList.toggle('open');
    });

    // Close menu on link click
    linksContainer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        linksContainer.classList.remove('active');
        toggle.classList.remove('open');
      });
    });
  }

  // Highlight active page
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.nav-links a');
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

/* ==========================================
   4. BACKGROUND CANVAS PARTICLES SYSTEM
   ========================================== */
let activeCanvasMode = 'sky';
let canvasParticles = [];
let canvasHeight, canvasWidth;
let ctx;

function initBgCanvas() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  ctx = canvas.getContext('2d');
  
  function resizeCanvas() {
    canvasWidth = canvas.width = window.innerWidth;
    canvasHeight = canvas.height = window.innerHeight;
    setupParticles();
  }
  
  window.addEventListener('resize', resizeCanvas);
  
  // Read mode from body attribute
  const bodyMode = document.body.getAttribute('data-bg-mode');
  if (bodyMode) activeCanvasMode = bodyMode;
  
  resizeCanvas();
  animateBgCanvas();
}

function setupParticles() {
  canvasParticles = [];
  let count = 60;
  
  if (activeCanvasMode === 'sky') {
    count = 80;
    for (let i = 0; i < count; i++) {
      canvasParticles.push({
        x: Math.random() * canvasWidth,
        y: Math.random() * canvasHeight,
        size: Math.random() * 2 + 0.5,
        speedY: -(Math.random() * 0.4 + 0.1),
        speedX: (Math.random() * 0.4 - 0.2),
        opacity: Math.random() * 0.8 + 0.2,
        twinkleSpeed: 0.01 + Math.random() * 0.02,
        type: Math.random() > 0.85 ? 'heart' : 'star',
        color: Math.random() > 0.6 ? '#ff758f' : '#ffd166'
      });
    }
  } else if (activeCanvasMode === 'timeline') {
    count = 40;
    for (let i = 0; i < count; i++) {
      canvasParticles.push({
        x: Math.random() * canvasWidth,
        y: Math.random() * canvasHeight,
        size: Math.random() * 4 + 1.5,
        speedY: -(Math.random() * 0.5 + 0.2),
        speedX: Math.sin(Math.random() * Math.PI) * 0.3,
        opacity: Math.random() * 0.4 + 0.1,
        color: '#c77dff'
      });
    }
  } else if (activeCanvasMode === 'gallery') {
    // Soft bokeh balls
    count = 25;
    for (let i = 0; i < count; i++) {
      canvasParticles.push({
        x: Math.random() * canvasWidth,
        y: Math.random() * canvasHeight,
        size: Math.random() * 60 + 30,
        speedY: (Math.random() * 0.3 - 0.15),
        speedX: (Math.random() * 0.3 - 0.15),
        opacity: Math.random() * 0.08 + 0.02,
        color: Math.random() > 0.5 ? '#ff758f' : '#7b2cbf'
      });
    }
  } else if (activeCanvasMode === 'wishes') {
    count = 50;
    for (let i = 0; i < count; i++) {
      canvasParticles.push({
        x: Math.random() * canvasWidth,
        y: Math.random() * canvasHeight,
        size: Math.random() * 3 + 1,
        speedY: -(Math.random() * 0.6 + 0.2),
        speedX: Math.cos(Math.random()) * 0.4,
        opacity: Math.random() * 0.6 + 0.2,
        color: '#ffbe0b',
        type: Math.random() > 0.9 ? 'star' : 'dot'
      });
    }
  } else if (activeCanvasMode === 'memories') {
    // Falling rose petals and butterflies
    count = 45;
    for (let i = 0; i < count; i++) {
      canvasParticles.push({
        x: Math.random() * canvasWidth,
        y: Math.random() * -canvasHeight, // start offscreen top
        size: Math.random() * 8 + 5,
        speedY: Math.random() * 1 + 0.8,
        speedX: Math.random() * 0.5 - 0.25,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: Math.random() * 0.02 - 0.01,
        oscillationSpeed: Math.random() * 0.02 + 0.01,
        oscillationAmplitude: Math.random() * 2 + 1,
        color: '#ff758f',
        type: 'petal'
      });
    }
  } else if (activeCanvasMode === 'music') {
    count = 35;
    for (let i = 0; i < count; i++) {
      canvasParticles.push({
        x: Math.random() * canvasWidth,
        y: Math.random() * canvasHeight,
        size: Math.random() * 6 + 2,
        speedY: -(Math.random() * 0.8 + 0.2),
        speedX: (Math.random() * 0.6 - 0.3),
        opacity: Math.random() * 0.5 + 0.1,
        color: '#e0aaff',
        type: 'note',
        noteIndex: Math.floor(Math.random() * 3)
      });
    }
  } else if (activeCanvasMode === 'surprise') {
    // Gentle ambient glow before the gift is opened
    count = 50;
    for (let i = 0; i < count; i++) {
      canvasParticles.push({
        x: Math.random() * canvasWidth,
        y: Math.random() * canvasHeight,
        size: Math.random() * 2 + 0.5,
        speedY: -(Math.random() * 0.3 + 0.05),
        speedX: (Math.random() * 0.3 - 0.15),
        opacity: Math.random() * 0.5 + 0.1,
        twinkleSpeed: 0.008 + Math.random() * 0.015,
        color: Math.random() > 0.5 ? '#ffbe0b' : '#c77dff',
        type: 'star'
      });
    }
  }
}

function triggerSurpriseExplosion() {
  activeCanvasMode = 'surprise-exploded';
  canvasParticles = [];
  
  // Confetti
  for (let i = 0; i < 150; i++) {
    canvasParticles.push({
      x: canvasWidth / 2 + (Math.random() * 40 - 20),
      y: canvasHeight / 2 + (Math.random() * 40 - 20),
      size: Math.random() * 6 + 4,
      speedY: -(Math.random() * 10 + 5),
      speedX: Math.random() * 12 - 6,
      gravity: 0.25,
      rotation: Math.random() * Math.PI,
      rotationSpeed: Math.random() * 0.2 - 0.1,
      color: ['#ff758f', '#ffb3c1', '#7b2cbf', '#c77dff', '#ffbe0b', '#48cae4'][Math.floor(Math.random() * 6)],
      type: 'confetti',
      opacity: 1
    });
  }
  
  // Fireworks
  spawnFirework();
  setInterval(() => {
    if (activeCanvasMode === 'surprise-exploded') {
      spawnFirework();
    }
  }, 2200);
}

function spawnFirework() {
  const startX = Math.random() * (canvasWidth - 200) + 100;
  const startY = canvasHeight;
  const targetY = Math.random() * (canvasHeight * 0.5) + 80;
  
  // Rocket particle
  const rocket = {
    x: startX,
    y: startY,
    targetY: targetY,
    size: 3,
    speedY: -9 - Math.random() * 4,
    speedX: Math.random() * 2 - 1,
    color: '#ffbe0b',
    type: 'rocket',
    isDead: false
  };
  canvasParticles.push(rocket);
}

function explodeFirework(x, y, colorCode) {
  const colors = ['#ff758f', '#ffbe0b', '#c77dff', '#7b2cbf', '#48cae4', '#ff85a1'];
  const baseColor = colorCode || colors[Math.floor(Math.random() * colors.length)];
  const sparks = 80;
  
  for (let i = 0; i < sparks; i++) {
    const angle = (i / sparks) * Math.PI * 2 + (Math.random() * 0.2 - 0.1);
    const velocity = 3 + Math.random() * 6;
    canvasParticles.push({
      x: x,
      y: y,
      size: Math.random() * 2.5 + 1,
      speedX: Math.cos(angle) * velocity,
      speedY: Math.sin(angle) * velocity,
      gravity: 0.12,
      friction: 0.97,
      color: baseColor,
      type: 'spark',
      opacity: 1,
      fadeRate: 0.015 + Math.random() * 0.015
    });
  }
}

function drawHeart(x, y, size, color, opacity) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size / 4);
  // Bezier curve to form a beautiful heart shape
  ctx.bezierCurveTo(-size / 2, -size * 0.7, -size, -size / 3, 0, size);
  ctx.bezierCurveTo(size, -size / 3, size / 2, -size * 0.7, 0, -size / 4);
  ctx.fill();
  ctx.restore();
}

function drawMusicNote(x, y, size, color, opacity, index) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = opacity;
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;

  ctx.beginPath();
  // Draw simplified musical notes
  if (index === 0) { // Single eighth note
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.moveTo(size, 0);
    ctx.lineTo(size, -size * 2.5);
    ctx.lineTo(size * 2, -size * 2);
    ctx.stroke();
  } else if (index === 1) { // Quarter note
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.moveTo(size, 0);
    ctx.lineTo(size, -size * 2.5);
    ctx.stroke();
  } else { // Beamed pair
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.arc(size * 2, size * 0.3, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.moveTo(size, 0);
    ctx.lineTo(size, -size * 2.5);
    ctx.lineTo(size * 3, -size * 2.2);
    ctx.lineTo(size * 3, size * 0.3);
    ctx.stroke();
    // Beam bar
    ctx.beginPath();
    ctx.lineWidth = 3;
    ctx.moveTo(size, -size * 2.5);
    ctx.lineTo(size * 3, -size * 2.2);
    ctx.stroke();
  }
  ctx.restore();
}

function animateBgCanvas() {
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  
  for (let i = canvasParticles.length - 1; i >= 0; i--) {
    let p = canvasParticles[i];
    
    if (activeCanvasMode === 'sky') {
      p.y += p.speedY;
      p.x += p.speedX;
      
      // Twinkle opacity
      p.opacity += p.twinkleSpeed;
      if (p.opacity > 1 || p.opacity < 0.1) {
        p.twinkleSpeed = -p.twinkleSpeed;
      }
      
      // Wrap bounds
      if (p.y < -10) p.y = canvasHeight + 10;
      if (p.x < -10) p.x = canvasWidth + 10;
      if (p.x > canvasWidth + 10) p.x = -10;
      
      if (p.type === 'heart') {
        drawHeart(p.x, p.y, p.size * 3, p.color, p.opacity);
      } else {
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 5;
        ctx.globalAlpha = p.opacity;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      
    } else if (activeCanvasMode === 'timeline') {
      p.y += p.speedY;
      p.x += p.speedX + Math.sin(Date.now() * 0.001 + p.size) * 0.1;
      
      if (p.y < -10) {
        p.y = canvasHeight + 10;
        p.x = Math.random() * canvasWidth;
      }
      
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.opacity;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      
    } else if (activeCanvasMode === 'gallery') {
      p.y += p.speedY;
      p.x += p.speedX;
      
      if (p.y < -100) p.y = canvasHeight + 100;
      if (p.y > canvasHeight + 100) p.y = -100;
      if (p.x < -100) p.x = canvasWidth + 100;
      if (p.x > canvasWidth + 100) p.x = -100;
      
      // Blurred circle simulation
      let gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
      gradient.addColorStop(0, p.color);
      gradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = gradient;
      ctx.globalAlpha = p.opacity;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      
    } else if (activeCanvasMode === 'wishes') {
      p.y += p.speedY;
      p.x += p.speedX;
      
      if (p.y < -10) p.y = canvasHeight + 10;
      
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.opacity;
      
      if (p.type === 'star') {
        drawHeart(p.x, p.y, p.size * 2, p.color, p.opacity);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      
    } else if (activeCanvasMode === 'memories') {
      // Petals sway
      p.y += p.speedY;
      p.x += p.speedX + Math.sin(Date.now() * p.oscillationSpeed) * p.oscillationAmplitude * 0.15;
      p.rotation += p.rotationSpeed;
      
      if (p.y > canvasHeight + 20) {
        p.y = -20;
        p.x = Math.random() * canvasWidth;
        p.speedY = Math.random() * 1 + 0.8;
      }
      
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = 0.65;
      
      // Draw elongated curved leaf/petal shape
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size / 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      
    } else if (activeCanvasMode === 'music') {
      p.y += p.speedY;
      p.x += p.speedX;
      
      if (p.y < -20) {
        p.y = canvasHeight + 20;
        p.x = Math.random() * canvasWidth;
      }
      
      drawMusicNote(p.x, p.y, p.size, p.color, p.opacity, p.noteIndex);
      
    } else if (activeCanvasMode === 'surprise-exploded') {
      // Custom explosion ticks
      if (p.type === 'confetti') {
        p.y += p.speedY;
        p.x += p.speedX;
        p.speedY += p.gravity;
        p.rotation += p.rotationSpeed;
        
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size);
        ctx.restore();
        
        if (p.y > canvasHeight + 10) {
          // Recycle confetti slowly at top to keep active atmosphere
          p.y = -10;
          p.x = Math.random() * canvasWidth;
          p.speedY = Math.random() * 2 + 1;
          p.speedX = Math.random() * 4 - 2;
        }
      } else if (p.type === 'rocket') {
        p.y += p.speedY;
        p.x += p.speedX;
        
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Spawn sparks trail
        if (Math.random() > 0.3) {
          canvasParticles.push({
            x: p.x,
            y: p.y,
            size: Math.random() * 1.5 + 0.5,
            speedX: Math.random() * 1 - 0.5,
            speedY: Math.random() * 1,
            color: '#ffb3c1',
            type: 'spark',
            opacity: 0.6,
            fadeRate: 0.05
          });
        }
        
        if (p.speedY >= 0 || p.y <= p.targetY) {
          // Trigger explosion sound synth
          if (window.audioSynthReference) {
            window.audioSynthReference.playFireworks();
          }
          explodeFirework(p.x, p.y);
          canvasParticles.splice(i, 1);
        }
      } else if (p.type === 'spark') {
        p.x += p.speedX;
        p.y += p.speedY;
        p.speedY += p.gravity;
        p.speedX *= p.friction;
        p.speedY *= p.friction;
        p.opacity -= p.fadeRate;
        
        if (p.opacity <= 0) {
          canvasParticles.splice(i, 1);
        } else {
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.opacity;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
  
  ctx.globalAlpha = 1.0;
  requestAnimationFrame(animateBgCanvas);
}

/* ==========================================
   5. LANDING PAGE CODE
   ========================================== */
function initLandingPage(synth) {
  // A. Typing Header Animation
  const typewriter = document.getElementById('typewriter');
  if (typewriter) {
    const text = "Happy Birthday ❤️";
    let index = 0;
    typewriter.innerHTML = '';
    
    // Create cursor
    const cursorBlink = document.createElement('span');
    cursorBlink.className = 'cursor-blink';
    cursorBlink.innerText = '|';
    
    function type() {
      if (index < text.length) {
        typewriter.insertBefore(document.createTextNode(text.charAt(index)), cursorBlink);
        index++;
        setTimeout(type, 150 + Math.random() * 50);
      }
    }
    typewriter.appendChild(cursorBlink);
    setTimeout(type, 800);
  }

  // B. Interactive Envelope (Love Letter)
  const envWrapper = document.getElementById('envelope-wrapper');
  const envHeart = document.getElementById('envelope-heart');
  
  if (envWrapper && envHeart) {
    envHeart.addEventListener('click', (e) => {
      e.stopPropagation();
      synth.playRibbonOpen();
      envWrapper.classList.add('open');
      
      // Delay letter typing effect
      setTimeout(() => {
        typeLetterText();
      }, 1000);
    });
  }

  function typeLetterText() {
    const letterText = document.getElementById('letter-text');
    if (!letterText) return;
    
    const textContent = letterText.getAttribute('data-message') || letterText.innerHTML;
    letterText.innerHTML = '';
    letterText.style.display = 'block';
    
    let charIndex = 0;
    function typeChar() {
      if (charIndex < textContent.length) {
        const char = textContent.charAt(charIndex);
        if (char === '\n') {
          letterText.appendChild(document.createElement('br'));
        } else {
          letterText.appendChild(document.createTextNode(char));
        }
        charIndex++;
        // Play tiny pop sound occasionally to sound like mechanical typewriter
        if (charIndex % 3 === 0 && Math.random() > 0.4) {
          synth.playPop();
        }
        setTimeout(typeChar, 40);
      }
    }
    typeChar();
  }

  // C. Parallax Card Tilt Effects
  initParallaxTilt();
}

function initParallaxTilt() {
  const cards = document.querySelectorAll('.dream-card');
  
  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const cardInner = card.querySelector('.dream-card-inner');
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      // Calculate rotation angles (-15 to 15 degrees)
      const rotateX = -(y - centerY) / 8;
      const rotateY = (x - centerX) / 8;
      
      cardInner.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    
    card.addEventListener('mouseleave', () => {
      const cardInner = card.querySelector('.dream-card-inner');
      cardInner.style.transform = `rotateX(0deg) rotateY(0deg)`;
    });
  });
}

/* ==========================================
   6. MEMORY TIMELINE PAGE CODE
   ========================================== */
function initTimelinePage(synth) {
  // Set up intersection observer for items sliding in
  const items = document.querySelectorAll('.timeline-item');
  const progressFill = document.querySelector('.timeline-line-progress');
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        synth.playPop();
      }
    });
  }, {
    threshold: 0.15
  });
  
  items.forEach(item => observer.observe(item));

  // Animate line progress based on scroll
  window.addEventListener('scroll', () => {
    const timeline = document.querySelector('.timeline-container');
    if (!timeline) return;
    
    const rect = timeline.getBoundingClientRect();
    const timelineHeight = rect.height;
    
    // Calculate how much timeline is scrolled past viewport top
    const viewportHeight = window.innerHeight;
    const scrollStart = rect.top - viewportHeight / 2;
    
    let percentage = 0;
    if (scrollStart < 0) {
      percentage = Math.min(100, Math.max(0, (-scrollStart / timelineHeight) * 100));
    }
    
    if (progressFill) {
      progressFill.style.height = `${percentage}%`;
    }
  });
}

/* ==========================================
   7. MASONRY GALLERY PAGE CODE
   ========================================== */
function initGalleryPage(synth) {
  // Lightbox implementation
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = lightbox.querySelector('.lightbox-img');
  const lightboxCaption = lightbox.querySelector('.lightbox-caption');
  
  let currentIndex = 0;
  
  galleryItems.forEach((item, index) => {
    item.addEventListener('click', () => {
      currentIndex = index;
      openLightbox(item);
      synth.playPop();
    });
  });
  
  function openLightbox(item) {
    const img = item.querySelector('img');
    const captionText = item.querySelector('.gallery-caption').innerText;
    
    lightboxImg.src = img.src;
    lightboxCaption.innerText = captionText;
    lightbox.classList.add('active');
  }
  
  function closeLightbox() {
    lightbox.classList.remove('active');
  }
  
  function showNext() {
    currentIndex = (currentIndex + 1) % galleryItems.length;
    updateLightboxContent();
    synth.playCardFlip();
  }
  
  function showPrev() {
    currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
    updateLightboxContent();
    synth.playCardFlip();
  }
  
  function updateLightboxContent() {
    const nextItem = galleryItems[currentIndex];
    const img = nextItem.querySelector('img');
    const captionText = nextItem.querySelector('.gallery-caption').innerText;
    
    // Animate transition nicely
    lightboxImg.style.transform = 'scale(0.85)';
    lightboxImg.style.opacity = '0.5';
    
    setTimeout(() => {
      lightboxImg.src = img.src;
      lightboxCaption.innerText = captionText;
      lightboxImg.style.transform = 'scale(1)';
      lightboxImg.style.opacity = '1';
    }, 200);
  }
  
  // Attach buttons
  const btnClose = lightbox.querySelector('.lightbox-close');
  const btnNext = lightbox.querySelector('.lightbox-next');
  const btnPrev = lightbox.querySelector('.lightbox-prev');
  
  if (btnClose) btnClose.addEventListener('click', closeLightbox);
  if (btnNext) btnNext.addEventListener('click', showNext);
  if (btnPrev) btnPrev.addEventListener('click', showPrev);
  
  // Close on outside click
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });
  
  // Keypress bounds
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') showNext();
    if (e.key === 'ArrowLeft') showPrev();
  });
}

/* ==========================================
   8. BIRTHDAY WISHES PAGE CODE
   ========================================== */
function initWishesPage(synth) {
  // Mobile tap flip fallback
  const cards = document.querySelectorAll('.wish-card');
  cards.forEach(card => {
    card.addEventListener('click', () => {
      synth.playCardFlip();
      card.querySelector('.wish-card-inner').classList.toggle('flipped');
    });
  });
}

/* ==========================================
   9. REASONS WHY YOU'RE SPECIAL
   ========================================== */
function initMemoriesPage(synth) {
  const cards = document.querySelectorAll('.reason-card');
  
  cards.forEach((card) => {
    // Mobile tap click to toggle flip state
    card.addEventListener('click', () => {
      synth.playCardFlip();
      card.querySelector('.reason-card-inner').classList.toggle('flipped');
    });
  });
}

/* ==========================================
   10. SURPRISE PAGE & CANDLES
   ========================================== */
function initSurprisePage(synth) {
  // Store sound system globally for canvas fireworks triggered inside callback
  window.audioSynthReference = synth;

  const giftContainer = document.querySelector('.gift-box-container');
  const revealContainer = document.querySelector('.reveal-container');
  
  if (giftContainer) {
    giftContainer.addEventListener('click', () => {
      if (giftContainer.classList.contains('opened')) return;
      
      synth.playRibbonOpen();
      giftContainer.classList.add('opened');
      
      // Delay before visual explosion
      setTimeout(() => {
        synth.playFireworks();
        triggerSurpriseExplosion();
        
        // Show birthday message
        revealContainer.style.display = 'flex';
        setTimeout(() => {
          revealContainer.classList.add('visible');
        }, 100);
        
        // Initialize interactive birthday cake candles
        initCandles(synth);
        
        // Trigger Countdown Final celebration sequence at the bottom
        initFinalCelebration(synth);
      }, 700);
    });
  }
}

function initCandles(synth) {
  const candles = document.querySelectorAll('.candle');
  let blownCount = 0;
  
  candles.forEach(candle => {
    candle.addEventListener('click', () => {
      if (candle.classList.contains('blown')) return;
      blowOutCandle(candle);
    });
  });

  function blowOutCandle(candle) {
    candle.classList.add('blown');
    synth.playPop();
    blownCount++;
    
    // If all blown, make a wish sparkle
    if (blownCount === candles.length) {
      setTimeout(() => {
        synth.playFireworks();
        alert("✨ Your birthday wish has been sent to the stars! May it come true! ✨");
      }, 1000);
    }
  }

  // ---- Microphone Candle Blow (modern RAF + AnalyserNode, no ScriptProcessor) ----
  const micBtn = document.getElementById('mic-blow-btn');
  if (micBtn) {
    micBtn.addEventListener('click', () => {

      // Some browsers block getUserMedia on file:// — catch and fallback
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        micBtn.innerText = '❌ Mic not supported here — click candles instead';
        return;
      }

      navigator.mediaDevices.getUserMedia({ audio: true, video: false })
        .then(stream => {
          micBtn.innerText = '🎤 Listening… Blow hard!';
          micBtn.style.background = 'linear-gradient(135deg,#ffd166,#f4a261)';
          micBtn.style.color = '#1a0033';
          micBtn.disabled = true;

          const micCtx    = new (window.AudioContext || window.webkitAudioContext)();
          const analyser  = micCtx.createAnalyser();
          analyser.fftSize = 2048;
          analyser.smoothingTimeConstant = 0.5;

          const source = micCtx.createMediaStreamSource(stream);
          source.connect(analyser);
          // NOTE: do NOT connect analyser to destination — avoids mic feedback

          const dataArr    = new Uint8Array(analyser.frequencyBinCount);
          let lastBlowTime = 0;
          let rafId        = null;
          let listening    = true;

          function checkMic() {
            if (!listening) return;
            rafId = requestAnimationFrame(checkMic);

            analyser.getByteFrequencyData(dataArr);

            // Compute RMS-style volume
            let sum = 0;
            for (let i = 0; i < dataArr.length; i++) sum += dataArr[i] * dataArr[i];
            const rms = Math.sqrt(sum / dataArr.length);

            // A blow is loud sustained noise across the spectrum (rms > ~50)
            if (rms > 48) {
              const now = Date.now();
              if (now - lastBlowTime > 500) {
                lastBlowTime = now;
                const unblownCandle = document.querySelector('.candle:not(.blown)');
                if (unblownCandle) {
                  blowOutCandle(unblownCandle);
                } else {
                  // All blown — cleanup
                  listening = false;
                  cancelAnimationFrame(rafId);
                  stream.getTracks().forEach(t => t.stop());
                  micCtx.close();
                  micBtn.innerText = '🎂 All candles blown!';
                  micBtn.style.background = 'linear-gradient(135deg,#c77dff,#7b2cbf)';
                }
              }
            }
          }

          checkMic();
        })
        .catch(err => {
          console.warn('Mic access denied or file:// blocked:', err);
          micBtn.innerText = '❌ Mic blocked — click candles instead';
          micBtn.disabled = false;
          micBtn.title = 'To use mic, open this page from a local server (e.g. VS Code Live Server).';
        });
    });
  }
}

function initFinalCelebration(synth) {
  const triggerBtn = document.getElementById('final-countdown-btn');
  const overlay = document.getElementById('countdown-overlay');
  const number = document.getElementById('countdown-number');
  
  if (!triggerBtn || !overlay) return;
  
  triggerBtn.addEventListener('click', () => {
    overlay.style.display = 'flex';
    let count = 3;
    number.innerText = count;
    synth.playPop();
    
    const interval = setInterval(() => {
      count--;
      if (count > 0) {
        number.innerText = count;
        synth.playPop();
      } else if (count === 0) {
        number.innerText = "❤️";
        synth.playFireworks();
      } else {
        clearInterval(interval);
        overlay.style.display = 'none';
        
        // Unleash massive fireworks loop
        activeCanvasMode = 'surprise-exploded';
        triggerSurpriseExplosion();
        
        // Scroll to cake section
        const cakeHeader = document.querySelector('.cake-section');
        if (cakeHeader) {
          cakeHeader.scrollIntoView({ behavior: 'smooth' });
        }
      }
    }, 1000);
  });
}

/* ==========================================
   11. MUSIC PAGE — WEB AUDIO SYNTHESIZER PLAYER
   No external files needed. Runs on file:// protocol.
   ========================================== */
function initMusicPage(synth) {

  // === Track definitions (Web Audio patterns, no URLs) ===
  const tracks = [
    { name: "Gentle Birthday Waltz",       artist: "Romantic Ambient",    pattern: 0 },
    { name: "Soft Piano Lullaby",           artist: "Dreamy Harmony",       pattern: 1 },
    { name: "Twilight Strings Serenade",    artist: "String Ensemble",      pattern: 2 },
    { name: "Golden Chimes & Waves",        artist: "Nature Soundscape",    pattern: 3 }
  ];

  let currentTrackIdx = 0;
  let isPlaying        = false;
  let musicAudioCtx    = null;
  let masterGain       = null;
  let currentNodes     = [];
  let progressInterval = null;
  let trackStartTime   = 0;
  let trackDuration    = 120; // 2 min virtual duration per track

  const vinylDisc    = document.querySelector('.vinyl-disc');
  const vinylTonearm = document.querySelector('.vinyl-tonearm');
  const btnPlay      = document.querySelector('.play-pause');
  const btnPrev      = document.querySelector('.prev-track');
  const btnNext      = document.querySelector('.next-track');
  const sliderProg   = document.querySelector('.progress-bar-slider');
  const sliderVol    = document.querySelector('.volume-slider');
  const timeCurrent  = document.getElementById('time-current');
  const timeTotal    = document.getElementById('time-total');
  const titleDisplay = document.querySelector('.music-title');
  const artistDisplay= document.querySelector('.music-artist');
  const trackItems   = document.querySelectorAll('.track-item');

  // ---- Helper: format seconds -> m:ss ----
  function fmt(s) {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return m + ':' + (sec < 10 ? '0' : '') + sec;
  }

  // ---- Update playlist UI ----
  function updateTrackUI() {
    titleDisplay.innerText  = tracks[currentTrackIdx].name;
    artistDisplay.innerText = tracks[currentTrackIdx].artist;
    trackItems.forEach((item, i) => {
      item.classList.toggle('active', i === currentTrackIdx);
    });
    timeTotal.innerText = fmt(trackDuration);
    sliderProg.value = 0;
    timeCurrent.innerText = '0:00';
  }

  // ---- Ensure AudioContext exists ----
  function ensureCtx() {
    if (!musicAudioCtx || musicAudioCtx.state === 'closed') {
      musicAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain    = musicAudioCtx.createGain();
      masterGain.gain.value = (sliderVol ? sliderVol.value / 100 : 0.7);
      masterGain.connect(musicAudioCtx.destination);
    }
    if (musicAudioCtx.state === 'suspended') {
      musicAudioCtx.resume();
    }
    return musicAudioCtx;
  }

  // ---- Stop all running synth nodes ----
  function stopSynth() {
    currentNodes.forEach(n => { try { n.stop(); } catch(e){} });
    currentNodes = [];
    if (progressInterval) { clearInterval(progressInterval); progressInterval = null; }
  }

  // ---- Build a melodic note sequence oscillator ----
  function makeNote(ctx, freq, startAt, dur, type, vol) {
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type      = type || 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, startAt);
    gain.gain.linearRampToValueAtTime(vol, startAt + 0.05);
    gain.gain.setValueAtTime(vol, startAt + dur - 0.1);
    gain.gain.linearRampToValueAtTime(0, startAt + dur);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(startAt);
    osc.stop(startAt + dur);
    currentNodes.push(osc);
    return osc;
  }

  // ---- Generate ambient drone chord ----
  function makeDrone(ctx, freqs, vol) {
    freqs.forEach(freq => {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      const lfo  = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      lfo.frequency.value = 0.3;
      lfoGain.gain.value = freq * 0.005;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + 2);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start();
      lfo.start();
      currentNodes.push(osc, lfo);
    });
  }

  // ---- Pattern 0: Birthday Waltz (major scale melody loop) ----
  function playPattern0(ctx) {
    const now   = ctx.currentTime;
    const notes = [261.63,293.66,329.63,349.23,392,440,493.88,523.25]; // C major
    const melody= [0,2,4,5,7,5,4,2, 0,4,7,9,7,4,0,2];
    const beats = 0.5;
    // Loop melody every 8 secs, repeat 15 times = 120s
    for (let rep = 0; rep < 15; rep++) {
      melody.forEach((noteIdx, i) => {
        const t = now + rep * (melody.length * beats) + i * beats;
        makeNote(ctx, notes[noteIdx], t, beats * 0.85, 'sine', 0.18);
      });
    }
    // Bass pulse every beat
    makeDrone(ctx, [130.81, 164.81], 0.06);
  }

  // ---- Pattern 1: Piano Lullaby (pentatonic, soft) ----
  function playPattern1(ctx) {
    const now   = ctx.currentTime;
    const penta = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];
    const seq   = [0,1,2,1,3,4,3,2, 5,4,3,2,1,0,2,3];
    const step  = 0.55;
    for (let rep = 0; rep < 13; rep++) {
      seq.forEach((ni, i) => {
        const t = now + rep * (seq.length * step) + i * step;
        makeNote(ctx, penta[ni], t, step * 0.9, 'triangle', 0.15);
        // Add harmony an octave up softly
        makeNote(ctx, penta[ni] * 2, t + step * 0.5, step * 0.5, 'sine', 0.05);
      });
    }
    makeDrone(ctx, [130.81, 196], 0.05);
  }

  // ---- Pattern 2: Twilight Strings (arpeggios) ----
  function playPattern2(ctx) {
    const now    = ctx.currentTime;
    const chords = [
      [261.63, 329.63, 392],
      [220,    277.18, 329.63],
      [196,    246.94, 293.66],
      [246.94, 311.13, 369.99]
    ];
    const noteLen = 0.3;
    for (let rep = 0; rep < 10; rep++) {
      chords.forEach((chord, ci) => {
        chord.forEach((freq, fi) => {
          const t = now + rep * (chords.length * chord.length * noteLen) + (ci * chord.length + fi) * noteLen;
          makeNote(ctx, freq, t, noteLen * 2.5, 'sawtooth', 0.08);
        });
      });
    }
    makeDrone(ctx, [65.41, 98], 0.07);
  }

  // ---- Pattern 3: Golden Chimes (random sparkle) ----
  function playPattern3(ctx) {
    const now    = ctx.currentTime;
    const chimeFreqs = [523.25,659.25,783.99,1046.5,1318.5,880,987.77];
    // Randomized chime hits over 120s
    for (let i = 0; i < 200; i++) {
      const t    = now + Math.random() * 118;
      const freq = chimeFreqs[Math.floor(Math.random() * chimeFreqs.length)];
      const dur  = 0.4 + Math.random() * 1.5;
      makeNote(ctx, freq, t, dur, 'sine', 0.06 + Math.random() * 0.08);
    }
    makeDrone(ctx, [174.61, 220, 261.63], 0.04);
  }

  // ---- Dispatch pattern ----
  function startSynth(patternIdx) {
    const ctx = ensureCtx();
    stopSynth();
    trackStartTime = performance.now();
    const fns = [playPattern0, playPattern1, playPattern2, playPattern3];
    (fns[patternIdx] || fns[0])(ctx);

    // Fake progress bar over trackDuration seconds
    progressInterval = setInterval(() => {
      const elapsed = (performance.now() - trackStartTime) / 1000;
      const pct     = Math.min(100, (elapsed / trackDuration) * 100);
      sliderProg.value = pct;
      timeCurrent.innerText = fmt(elapsed);
      if (elapsed >= trackDuration) {
        // Auto next
        nextTrack();
      }
    }, 500);
  }

  // ---- Play / Pause ----
  function playTrack() {
    startSynth(tracks[currentTrackIdx].pattern);
    isPlaying = true;
    btnPlay.innerHTML = '⏸️';
    vinylDisc.classList.add('playing');
    vinylTonearm.classList.add('playing');
  }

  function pauseTrack() {
    stopSynth();
    if (musicAudioCtx) musicAudioCtx.suspend();
    isPlaying = false;
    btnPlay.innerHTML = '▶️';
    vinylDisc.classList.remove('playing');
    vinylTonearm.classList.remove('playing');
  }

  function togglePlay() {
    synth.playPop();
    if (isPlaying) { pauseTrack(); } else { playTrack(); }
  }

  function nextTrack() {
    stopSynth();
    currentTrackIdx = (currentTrackIdx + 1) % tracks.length;
    updateTrackUI();
    if (isPlaying) playTrack();
    else {
      isPlaying = true;
      playTrack();
    }
  }

  function prevTrack() {
    stopSynth();
    currentTrackIdx = (currentTrackIdx - 1 + tracks.length) % tracks.length;
    updateTrackUI();
    isPlaying = true;
    playTrack();
  }

  btnPlay.addEventListener('click', togglePlay);
  btnNext.addEventListener('click', () => { synth.playPop(); nextTrack(); });
  btnPrev.addEventListener('click', () => { synth.playPop(); prevTrack(); });

  trackItems.forEach((item, idx) => {
    item.addEventListener('click', () => {
      synth.playPop();
      stopSynth();
      currentTrackIdx = idx;
      updateTrackUI();
      isPlaying = true;
      playTrack();
    });
  });

  // Manual progress seek (resets synth position)
  sliderProg.addEventListener('input', () => {
    // Just visual — synth restarts from current position
    trackStartTime = performance.now() - (sliderProg.value / 100) * trackDuration * 1000;
  });

  // Volume
  sliderVol.addEventListener('input', () => {
    if (masterGain) masterGain.gain.value = sliderVol.value / 100;
  });

  updateTrackUI();

  // ---- Audio Visualizer (simulated since no MediaElement) ----
  initSynthVisualizer();
}

function initSynthVisualizer() {
  const canvas = document.getElementById('visualizer');
  if (!canvas) return;
  const vCtx = canvas.getContext('2d');
  const W = canvas.width = canvas.offsetWidth || 600;
  const H = canvas.height = 80;
  const barCount = 40;
  let phase = 0;

  function drawLoop() {
    requestAnimationFrame(drawLoop);
    vCtx.clearRect(0, 0, W, H);

    const vinylPlaying = document.querySelector('.vinyl-disc.playing');
    if (!vinylPlaying) {
      // Draw a slow, soft, cute ambient sine wave when idle to keep the visualizer alive
      phase += 0.02;
      vCtx.beginPath();
      vCtx.lineWidth = 3;
      vCtx.strokeStyle = 'rgba(255, 92, 138, 0.4)'; // Soft bubblegum pink
      for (let x = 0; x < W; x++) {
        const y = H / 2 + Math.sin(x * 0.015 + phase) * 8;
        if (x === 0) vCtx.moveTo(x, y);
        else vCtx.lineTo(x, y);
      }
      vCtx.stroke();
      return;
    }

    // When playing, draw a beautiful responsive gradient visualizer
    phase += 0.08;
    for (let i = 0; i < barCount; i++) {
      const bw    = W / barCount;
      const t     = i / barCount;
      const wave  = Math.sin(phase + t * Math.PI * 4) * 0.5 + 0.5;
      const noise = Math.random() * 0.2;
      const h     = Math.max(4, (wave + noise) * H * 0.85);
      
      // Beautiful sweet pink to magical purple gradient transition
      const hue   = 340 + t * 40; // 340 (pink) to 380/20 (red-purple)
      vCtx.fillStyle = `hsla(${hue}, 100%, 65%, 0.85)`;
      
      // Draw rounded/pill-like visualizer bars
      vCtx.beginPath();
      vCtx.roundRect(i * bw + 2, H - h, bw - 4, h, 4);
      vCtx.fill();
    }
  }
  drawLoop();
}


/* ==========================================
   12. EASTER EGG SEQUENCE CODE ("LOVE")

   ========================================== */
function initEasterEgg(synth) {
  const eggTrigger = document.querySelector('.easter-egg-btn');
  const overlay = document.getElementById('egg-overlay');
  const modal = document.getElementById('egg-modal');
  const closeBtn = document.getElementById('egg-close');
  
  if (eggTrigger && overlay && modal) {
    eggTrigger.addEventListener('click', () => {
      synth.playPop();
      overlay.classList.add('active');
      modal.classList.add('active');
    });
    
    function closeEgg() {
      overlay.classList.remove('active');
      modal.classList.remove('active');
    }
    
    closeBtn.addEventListener('click', closeEgg);
    overlay.addEventListener('click', closeEgg);
  }

  // Keyboard cheat code listener: "LOVE" or "BDAY"
  const kbdSequence = ['l', 'o', 'v', 'e'];
  let kbdIndex = 0;
  
  document.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (key === kbdSequence[kbdIndex]) {
      kbdIndex++;
      if (kbdIndex === kbdSequence.length) {
        kbdIndex = 0;
        synth.playFireworks();
        if (overlay && modal) {
          overlay.classList.add('active');
          modal.classList.add('active');
        }
      }
    } else {
      kbdIndex = 0;
    }
  });
}

/* ==========================================
   13. CUTE GSAP ANIMATIONS
   ========================================== */
function playCuteGSAPAnimations() {
  if (!window.gsap) return;

  // Animate navbar — use fromTo to guarantee final visible state
  gsap.fromTo(".navbar",
    { y: -40, opacity: 0 },
    { duration: 0.8, y: 0, opacity: 1, ease: "back.out(1.4)", delay: 0.1,
      onComplete: function() {
        // Force navbar always visible after animation
        document.querySelector('.navbar').style.opacity = '1';
        document.querySelector('.navbar').style.transform = 'none';
      }
    }
  );

  // Animate page headers
  if (document.querySelector(".page-header")) {
    gsap.from(".page-header h1", {
      duration: 1.2,
      y: -50,
      opacity: 0,
      ease: "back.out(2)"
    });
    gsap.from(".page-header p", {
      duration: 1.2,
      y: 20,
      opacity: 0,
      ease: "power2.out",
      delay: 0.3
    });
  }

  // Animate dreams grid on index.html
  if (document.querySelector(".dreams-grid")) {
    gsap.from(".dream-card", {
      duration: 0.8,
      scale: 0.5,
      opacity: 0,
      y: 45,
      stagger: 0.12,
      ease: "back.out(1.8)",
      delay: 0.4
    });
  }

  // Animate wishes page grid
  if (document.querySelector(".wishes-container")) {
    gsap.from(".wish-card", {
      duration: 0.9,
      scale: 0.3,
      opacity: 0,
      y: 60,
      stagger: 0.1,
      ease: "elastic.out(1, 0.8)",
      delay: 0.25
    });
  }

  // Animate special reasons grid
  if (document.querySelector(".reasons-container")) {
    gsap.from(".reason-card", {
      duration: 0.8,
      scale: 0.3,
      opacity: 0,
      y: 60,
      stagger: 0.06,
      ease: "back.out(1.5)",
      delay: 0.2
    });
  }

  // Animate masonry gallery items
  if (document.querySelector(".gallery-container")) {
    gsap.from(".gallery-item", {
      duration: 0.8,
      opacity: 0,
      y: 50,
      stagger: 0.08,
      ease: "power2.out",
      delay: 0.3
    });
  }

  // Animate vinyl music player container
  if (document.querySelector(".player-container")) {
    gsap.from(".player-container", {
      duration: 1.2,
      scale: 0.85,
      opacity: 0,
      y: 50,
      ease: "elastic.out(1, 0.75)"
    });
  }

  // Soft loop floating for brand/logo
  gsap.to(".nav-brand", {
    duration: 2.5,
    y: -4,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut"
  });

  // Soft loop floating for easter egg button
  gsap.to(".easter-egg-btn", {
    duration: 3,
    y: -6,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut"
  });

  // Infinite floating for gift box on surprise page
  if (document.querySelector(".gift-box-container")) {
    gsap.to(".gift-box-container", {
      duration: 2.2,
      y: -12,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut"
    });
  }
}
