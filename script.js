document.addEventListener('DOMContentLoaded', () => {
  /* ==================== 1. INTERACTIVE PARTICLE CONSTELLATION BACKGROUND ==================== */
  const canvas = document.getElementById('bgCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    const mouse = { x: null, y: null, radius: 130 };

    function resizeCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', () => {
      resizeCanvas();
      initParticles();
    });

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });

    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.55;
        this.vy = (Math.random() - 0.5) * 0.55;
        this.size = Math.random() * 2 + 0.8;
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.fill();
      }
    }

    function initParticles() {
      particles = [];
      const count = Math.min(65, Math.floor((canvas.width * canvas.height) / 18000));
      for (let i = 0; i < count; i++) particles.push(new Particle());
    }
    initParticles();

    function animateParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();

        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(56, 189, 248, ${0.18 * (1 - dist / 130)})`;
            ctx.lineWidth = 1;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }

        if (mouse.x !== null && mouse.y !== null) {
          const mdx = particles[i].x - mouse.x;
          const mdy = particles[i].y - mouse.y;
          const mDist = Math.hypot(mdx, mdy);
          if (mDist < mouse.radius) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(16, 185, 129, ${0.35 * (1 - mDist / mouse.radius)})`;
            ctx.lineWidth = 1.2;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(animateParticles);
    }
    animateParticles();
  }

  /* ==================== 2. 3D HOLOGRAPHIC TILT & SPOTLIGHT GLARE ==================== */
  const tiltCards = document.querySelectorAll('.tilt-card');
  tiltCards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -4.5;
      const rotateY = ((x - centerX) / centerX) * 4.5;

      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    });
  });

  /* ==================== 3. SCROLL REVEAL & ANIMATED NUMBER COUNTERS ==================== */
  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');

          entry.target.querySelectorAll('[data-target]').forEach((counter) => {
            if (counter.dataset.done) return;
            counter.dataset.done = 'true';
            const target = parseInt(counter.dataset.target, 10);
            const suffix = counter.dataset.suffix || '';
            let current = 0;
            const step = Math.max(1, Math.ceil(target / 35));
            const timer = setInterval(() => {
              current += step;
              if (current >= target) {
                current = target;
                clearInterval(timer);
              }
              counter.textContent = `${current}${suffix}`;
            }, 30);
          });
        }
      });
    }, { threshold: 0.1 });

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('visible'));
  }

  /* ==================== 4. MULTI-PAGE NAVIGATION ==================== */
  const navButtons = document.querySelectorAll('[data-page]');
  const pageViews = document.querySelectorAll('.page-view');
  const navLinksContainer = document.getElementById('navLinks');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');

  function switchPage(pageId) {
    pageViews.forEach((view) => {
      view.classList.toggle('active', view.id === `page-${pageId}`);
    });

    document.querySelectorAll('.nav-link').forEach((link) => {
      link.classList.toggle('active', link.dataset.page === pageId);
    });

    if (navLinksContainer) navLinksContainer.classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  navButtons.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const targetPage = btn.dataset.page;
      if (targetPage) {
        e.preventDefault();
        switchPage(targetPage);
      }
    });
  });

  if (mobileMenuBtn && navLinksContainer) {
    mobileMenuBtn.addEventListener('click', () => {
      navLinksContainer.classList.toggle('open');
    });
  }

  /* ==================== 5. SITE SEARCH FUNCTIONALITY ==================== */
  const searchToggle = document.getElementById('searchToggle');
  const searchBar = document.getElementById('searchBar');
  const searchInput = document.getElementById('searchInput');
  const clearSearch = document.getElementById('clearSearch');
  const searchResults = document.getElementById('searchResults');

  const searchableContent = [
    { title: 'Basic • 5 Trading Days (₹499)', desc: '50% OFF — Nifty 50 institutional levels for 5 trading days.', page: 'home' },
    { title: 'Standard • 10 Trading Days (₹949)', desc: '52% OFF — Nifty 50 institutional levels for 10 trading days.', page: 'home' },
    { title: 'Best Value • 15 Trading Days (₹1,299)', desc: '56% OFF — Maximum savings for Nifty 50 institutional levels.', page: 'home' },
    { title: 'Entry & Exit Signals (Blue & Red Lines)', desc: 'Blue Line signals long entry; Red Line indicates short entry.', page: 'home' },
    { title: 'Stop Loss & Take Profit Rules', desc: 'Use opposite Red/Blue institutional lines on 1m/5m timeframes.', page: 'home' },
    { title: 'Why Choose TONY FX SM Institutional Levels?', desc: 'Precision zones, retest discipline, and self-reliant trading.', page: 'why-choose' },
    { title: 'Benefits of Institutional Levels (1:4 R:R)', desc: 'Capture trends, minimal brokerage costs, and strategy integration.', page: 'benefits' }
  ];

  if (searchToggle && searchBar && searchInput) {
    searchToggle.addEventListener('click', () => {
      searchBar.classList.toggle('open');
      if (searchBar.classList.contains('open')) searchInput.focus();
    });
  }

  if (clearSearch && searchInput && searchResults) {
    clearSearch.addEventListener('click', () => {
      searchInput.value = '';
      searchResults.innerHTML = '';
    });
  }

  if (searchInput && searchResults) {
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.trim().toLowerCase();
      searchResults.innerHTML = '';
      if (!query) return;

      const matches = searchableContent.filter(
        (item) =>
          item.title.toLowerCase().includes(query) ||
          item.desc.toLowerCase().includes(query)
      );

      if (matches.length === 0) {
        searchResults.innerHTML = `<div class="search-result-item">No matching sections found for "${query}".</div>`;
        return;
      }

      matches.forEach((match) => {
        const div = document.createElement('div');
        div.className = 'search-result-item';
        div.innerHTML = `<strong>${match.title}</strong><br><small style="color:#94a3b8">${match.desc}</small>`;
        div.addEventListener('click', () => {
          switchPage(match.page);
          if (searchBar) searchBar.classList.remove('open');
        });
        searchResults.appendChild(div);
      });
    });
  }

  /* ==================== 6. SHOWCASE CAROUSEL ==================== */
  const slides = document.querySelectorAll('.carousel-slide');
  const prevSlideBtn = document.getElementById('prevSlide');
  const nextSlideBtn = document.getElementById('nextSlide');
  const dotsContainer = document.getElementById('carouselDots');

  if (slides.length > 0 && dotsContainer) {
    let currentSlide = 0;
    dotsContainer.innerHTML = '';

    slides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.setAttribute('aria-label', `Go to slide ${idx + 1}`);
      if (idx === 0) dot.classList.add('active');
      dot.addEventListener('click', () => goToSlide(idx));
      dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll('button');

    function goToSlide(index) {
      slides[currentSlide].classList.remove('active');
      dots[currentSlide].classList.remove('active');
      currentSlide = (index + slides.length) % slides.length;
      slides[currentSlide].classList.add('active');
      dots[currentSlide].classList.add('active');
    }

    if (prevSlideBtn) {
      prevSlideBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
    }
    if (nextSlideBtn) {
      nextSlideBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
    }

    setInterval(() => goToSlide(currentSlide + 1), 6000);
  }

  /* ==================== 7. INTERACTIVE TRADE SETUP CALCULATOR ==================== */
  const simButtons = document.querySelectorAll('.sim-btn');
  const simOutput = document.getElementById('simOutput');

  if (simButtons.length > 0 && simOutput) {
    const setups = {
      long: [
        { label: 'Trigger Signal', value: '🔵 Blue Line Retest (1M / 5M)' },
        { label: 'Option Selection', value: 'ATM Call (CE) or Above' },
        { label: 'Stop Loss Rule', value: 'Nearest 🔴 Red Line Below Entry' },
        { label: 'Take Profit Target', value: 'Next 🔴 Red Line Above Entry' }
      ],
      short: [
        { label: 'Trigger Signal', value: '🔴 Red Line Retest (1M / 5M)' },
        { label: 'Option Selection', value: 'ATM Put (PE) or Above' },
        { label: 'Stop Loss Rule', value: 'Nearest 🔵 Blue Line Above Entry' },
        { label: 'Take Profit Target', value: 'Next 🔵 Blue Line Below Entry' }
      ]
    };

    function renderSetup(direction) {
      simOutput.innerHTML = setups[direction]
        .map(
          (item) => `
          <div class="sim-metric">
            <span>${item.label}</span>
            <strong>${item.value}</strong>
          </div>
        `
        )
        .join('');
    }

    simButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        simButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        renderSetup(btn.dataset.direction);
      });
    });

    renderSetup('long');
  }
});