/* =========================================================
   ARUNACHALAM J — PORTFOLIO INTERACTIONS & SCROLL CHOREOGRAPHY
   ========================================================= */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function hydratePortfolio(data) {
    if (!data) return;

    // Hero
    const hero = data.hero || {};
    const fullName = `${hero.name || 'ARUNACHALAM'} ${hero.initial || ''}`.trim();
    const logoText = document.querySelector('.nav-logo .logo-text');
    if (logoText) logoText.textContent = fullName;

    const heroTitleLine = document.querySelector('.hero-title .title-line--single');
    if (heroTitleLine) {
      heroTitleLine.innerHTML = `${escapeHtml(hero.name || 'ARUNACHALAM')} <span class="title-initial">${escapeHtml(hero.initial || 'J')}</span>`;
    }

    const roleBadge = document.querySelector('.hero-role-row .role-badge');
    if (roleBadge) roleBadge.textContent = hero.role || '';

    const roleSub = document.querySelector('.hero-role-row .role-sub');
    if (roleSub) roleSub.textContent = hero.department || '';

    const heroTagline = document.querySelector('.hero-tagline');
    if (heroTagline) heroTagline.textContent = hero.tagline || '';

    const heroIntro = document.querySelector('.hero-intro');
    if (heroIntro) heroIntro.textContent = hero.intro || '';

    const metaVals = document.querySelectorAll('.hero-meta .meta-val');
    if (metaVals[0]) metaVals[0].textContent = hero.focus || '';
    if (metaVals[1]) metaVals[1].textContent = hero.institution || '';

    const portraitImg = document.getElementById('portraitImg');
    if (portraitImg && hero.profileImage) {
      portraitImg.src = hero.profileImage;
    }

    const certRecipient = document.getElementById('certModalRecipient');
    if (certRecipient) certRecipient.textContent = fullName;

    // About
    const aboutTitle = document.querySelector('#about .section-title');
    if (aboutTitle && data.about?.sectionTitle) {
      aboutTitle.textContent = data.about.sectionTitle;
    }
    const aboutCardsWrap = document.querySelector('#about .about-cards');
    if (aboutCardsWrap && Array.isArray(data.about?.items)) {
      aboutCardsWrap.innerHTML = data.about.items
        .map((item, idx) => {
          const dir = idx % 2 === 0 ? 'right' : 'left';
          const num = String(idx + 1).padStart(2, '0');
          return `
            <article class="about-card" data-reveal="${dir}" data-reveal-slow="true">
              <div class="card-num">${num}</div>
              <div class="card-body">
                <h3>${escapeHtml(item.title)}</h3>
                <p>${escapeHtml(item.description)}</p>
              </div>
            </article>
          `;
        })
        .join('');
    }

    // Skills
    const skillsTitle = document.querySelector('#skills .section-title');
    if (skillsTitle && data.skills?.sectionTitle) {
      skillsTitle.textContent = data.skills.sectionTitle;
    }
    const skillsStage = document.getElementById('skillsArcStage');
    const skillDotsWrap = document.getElementById('skillDots');
    if (skillsStage && Array.isArray(data.skills?.categories)) {
      skillsStage.innerHTML = data.skills.categories
        .map((cat, idx) => {
          const num = String(idx + 1).padStart(2, '0');
          const listHtml = (cat.items || [])
            .map((sk) => `<li><span>${escapeHtml(sk)}</span><span class="skill-dot"></span></li>`)
            .join('');
          return `
            <div class="skill-panel" data-index="${idx}">
              <div class="skill-panel-header">
                <span class="skill-code">${num}</span>
                <h3>${escapeHtml(cat.title)}</h3>
              </div>
              <ul class="skill-list">${listHtml}</ul>
            </div>
          `;
        })
        .join('');

      if (skillDotsWrap) {
        skillDotsWrap.innerHTML = data.skills.categories
          .map(
            (cat, idx) =>
              `<button type="button" class="carousel-dot${idx === 0 ? ' active' : ''}" data-slide="${idx}" aria-label="${escapeHtml(cat.title)}"></button>`
          )
          .join('');
      }
    }

    // Projects
    const projectsGrid = document.getElementById('projectsGrid');
    const exploreMoreWrap = document.querySelector('.projects-more-wrap');
    if (projectsGrid && Array.isArray(data.projects)) {
      projectsGrid.innerHTML = data.projects
        .map((proj, idx) => {
          const num = String(idx + 1).padStart(2, '0');
          const isExtra = idx >= 3;
          const revealDir = idx % 3 === 0 ? 'left' : idx % 3 === 1 ? 'up' : 'right';
          const revealAttrs = isExtra ? '' : ` data-reveal="${revealDir}" data-delay="${80 * (idx + 1)}"`;
          const tagsHtml = (proj.tags || []).map((t) => `<span>${escapeHtml(t)}</span>`).join('');
          const screenContent = proj.screenshot
            ? `<img src="${escapeHtml(proj.screenshot)}" alt="${escapeHtml(proj.title)} screenshot" class="project-screenshot-img" />`
            : `<div class="mockup-screen mockup-screen--${escapeHtml(proj.mockupType || '1')}">
                 <div class="mockup-grid-lines"></div>
                 <div class="mockup-badge">PROJECT ${num}</div>
                 <div class="mockup-code-lines"><div></div><div></div><div></div></div>
               </div>`;
          return `
            <article class="project-card${isExtra ? ' project-card--extra is-hidden' : ''}"${revealAttrs}>
              <div class="project-preview">
                <div class="mockup-browser">
                  <div class="mockup-bar">
                    <span></span><span></span><span></span>
                    <div class="mockup-url">${escapeHtml(proj.mockupUrl || 'project.app')}</div>
                  </div>
                  ${screenContent}
                </div>
              </div>
              <div class="project-body">
                <div class="project-top">
                  <span class="project-num">${num}</span>
                  <div class="project-tags">${tagsHtml}</div>
                </div>
                <h3 class="project-title">${escapeHtml(proj.title)}</h3>
                <p class="project-desc">${escapeHtml(proj.description)}</p>
                <div class="project-links">
                  <a href="${escapeHtml(proj.github || '#')}" target="_blank" rel="noopener noreferrer" class="project-link">
                    <span>GitHub</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17L17 7M7 7h10v10"/></svg>
                  </a>
                  <a href="${escapeHtml(proj.live || '#contact')}" ${proj.live && proj.live.startsWith('http') ? 'target="_blank" rel="noopener noreferrer"' : ''} class="project-link">
                    <span>Live Demo</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17L17 7M7 7h10v10"/></svg>
                  </a>
                </div>
              </div>
            </article>
          `;
        })
        .join('');

      if (exploreMoreWrap) {
        exploreMoreWrap.style.display = data.projects.length > 3 ? 'flex' : 'none';
      }
    }

    // Education & Experience
    const timelineWrap = document.getElementById('timeline');
    if (timelineWrap && Array.isArray(data.experience)) {
      timelineWrap.innerHTML = data.experience
        .map((exp, idx) => {
          const dir = idx % 2 === 0 ? 'left' : 'right';
          return `
            <div class="timeline-item${idx === 0 ? ' is-active' : ''}" data-reveal="${dir}" data-delay="${80 * (idx + 1)}">
              <div class="timeline-marker"></div>
              <div class="timeline-content">
                <div class="timeline-meta">
                  <span class="timeline-tag">${escapeHtml(exp.tag || 'EXPERIENCE')}</span>
                  <span class="timeline-period">${escapeHtml(exp.period || '')}</span>
                </div>
                <h3>${escapeHtml(exp.title)}</h3>
                <p class="timeline-role">${escapeHtml(exp.role || '')}</p>
                <p class="timeline-desc">${escapeHtml(exp.description || '')}</p>
              </div>
            </div>
          `;
        })
        .join('');
    }

    // Certifications Bookshelf
    const bookshelf = document.querySelector('#certifications .bookshelf');
    if (bookshelf && Array.isArray(data.certifications)) {
      bookshelf.innerHTML = data.certifications
        .map((cert, idx) => {
          const num = String(idx + 1).padStart(2, '0');
          const tallClass = cert.tall ? ' book-spine--tall' : '';
          const colorClass = cert.color === 'white' ? ' book-spine--light' : '';
          return `
            <button
              type="button"
              class="book-spine${tallClass}${colorClass}"
              role="listitem"
              data-cert-title="${escapeHtml(cert.title)}"
              data-cert-issuer="${escapeHtml(cert.issuer)}"
              data-cert-date="${escapeHtml(cert.date)}"
              data-cert-id="${escapeHtml(cert.credId)}"
              data-cert-desc="${escapeHtml(cert.description)}"
              data-cert-image="${escapeHtml(cert.image || '')}"
            >
              <span class="book-num">${num}</span>
              <span class="book-title">${escapeHtml(cert.spineTitle || cert.title)}</span>
              <span class="book-tag">${escapeHtml(cert.tag || 'CERT')}</span>
            </button>
          `;
        })
        .join('');
    }

    // Contact
    if (data.contact) {
      const contactTitle = document.querySelector('#contact .section-title');
      if (contactTitle && data.contact.sectionTitle) {
        contactTitle.textContent = data.contact.sectionTitle;
      }
      const contactLead = document.querySelector('#contact .contact-lead');
      if (contactLead && data.contact.statement) {
        contactLead.textContent = data.contact.statement;
      }
      const emailLink = document.querySelector('.social-logo-btn[data-profile="Email"]');
      if (emailLink && data.contact.email) emailLink.href = `mailto:${data.contact.email}`;
      const linkedinLink = document.querySelector('.social-logo-btn[data-profile="LinkedIn"]');
      if (linkedinLink && data.contact.linkedin) linkedinLink.href = data.contact.linkedin;
      const githubLink = document.querySelector('.social-logo-btn[data-profile="GitHub"]');
      if (githubLink && data.contact.github) githubLink.href = data.contact.github;
      const leetcodeLink = document.querySelector('.social-logo-btn[data-profile="LeetCode"]');
      if (leetcodeLink && data.contact.leetcode) leetcodeLink.href = data.contact.leetcode;
      const instaLink = document.querySelector('.social-logo-btn[data-profile="Instagram"]');
      if (instaLink && data.contact.instagram) instaLink.href = data.contact.instagram;
    }
  }

  if (window.PortfolioStore) {
    const initialLocal = window.PortfolioStore.getData();
    hydratePortfolio(initialLocal);
    window.PortfolioStore.fetchData().then((remoteData) => {
      if (JSON.stringify(remoteData) !== JSON.stringify(initialLocal)) {
        hydratePortfolio(remoteData);
        if (typeof window.__rebindPortfolio === 'function') {
          window.__rebindPortfolio();
        }
      }
    });
  }

  // ---------------------------------------------------------
  // 1. FOOTER YEAR & NAVBAR SCROLL STATE
  // ---------------------------------------------------------
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const navLinks = Array.from(document.querySelectorAll('.nav-link[href^="#"]'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  // ---------------------------------------------------------
  // 2. MOBILE MENU DRAWER
  // ---------------------------------------------------------
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileLinks = Array.from(document.querySelectorAll('.mobile-link'));

  function setDrawerOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.classList.toggle('open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('open');
      setDrawerOpen(!isOpen);
    });
  }

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false));
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileDrawer?.classList.contains('open')) {
      setDrawerOpen(false);
    }
  });

  // ---------------------------------------------------------
  // 3. INTERSECTION OBSERVER — SIDE & SLOW POPUP REVEALS
  // ---------------------------------------------------------
  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const standardReveals = revealItems.filter((el) => el.dataset.revealSlow !== 'true');
    const slowReveals = revealItems.filter((el) => el.dataset.revealSlow === 'true');

    const standardObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = Number(entry.target.dataset.delay || 0);
            setTimeout(() => entry.target.classList.add('revealed'), delay);
            standardObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -48px 0px' }
    );

    const slowObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('revealed', entry.isIntersecting);
        });
      },
      { threshold: 0.35, rootMargin: '-40px 0px -100px 0px' }
    );

    standardReveals.forEach((el) => standardObserver.observe(el));
    slowReveals.forEach((el) => slowObserver.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('revealed'));
  }

  // ---------------------------------------------------------
  // 4. HERO PORTRAIT SCROLL ROTATION & MOUSE TILT
  // ---------------------------------------------------------
  const portraitMover = document.getElementById('portraitMover');
  const portraitFrame = document.getElementById('portraitFrame');
  const orbitOuter = document.getElementById('orbitOuter');
  const orbitInner = document.getElementById('orbitInner');
  const circularBadge = document.getElementById('circularBadge');

  let mouseX = 0;
  let mouseY = 0;
  let smoothMouseX = 0;
  let smoothMouseY = 0;
  let ticking = false;

  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
  const lerp = (a, b, t) => a + (b - a) * t;

  window.addEventListener(
    'mousemove',
    (e) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      mouseX = (e.clientX - cx) / cx;
      mouseY = (e.clientY - cy) / cy;
    },
    { passive: true }
  );

  // ---------------------------------------------------------
  // 5. EDUCATION & EXPERIENCE — ACTIVE TIMELINE BOX ON SCROLL/HOVER
  // ---------------------------------------------------------
  const timelineContainer = document.getElementById('timeline');
  let hoveredTimelineIndex = -1;

  function getTimelineItems() {
    return Array.from(document.querySelectorAll('#timeline .timeline-item'));
  }

  function setActiveTimelineItem(index) {
    getTimelineItems().forEach((item, idx) => {
      item.classList.toggle('is-active', idx === index);
    });
  }

  if (timelineContainer) {
    timelineContainer.addEventListener('mouseover', (e) => {
      const item = e.target.closest('.timeline-item');
      if (!item) return;
      const items = getTimelineItems();
      const idx = items.indexOf(item);
      if (idx !== -1) {
        hoveredTimelineIndex = idx;
        setActiveTimelineItem(idx);
      }
    });
    timelineContainer.addEventListener('mouseleave', () => {
      hoveredTimelineIndex = -1;
      updateActiveTimelineFromScroll();
    });
    timelineContainer.addEventListener('click', (e) => {
      const item = e.target.closest('.timeline-item');
      if (!item) return;
      const idx = getTimelineItems().indexOf(item);
      if (idx !== -1) setActiveTimelineItem(idx);
    });
  }

  function updateActiveTimelineFromScroll() {
    const timelineItems = getTimelineItems();
    if (hoveredTimelineIndex !== -1 || timelineItems.length === 0) return;

    const focusY = window.innerHeight * 0.48;
    let closestIdx = 0;
    let closestDist = Infinity;

    timelineItems.forEach((item, idx) => {
      const rect = item.getBoundingClientRect();
      const itemCenter = rect.top + rect.height / 2;
      const dist = Math.abs(itemCenter - focusY);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });

    setActiveTimelineItem(closestIdx);
  }

  function updateScrollEffects() {
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollRatio = docHeight > 0 ? clamp(scrollY / docHeight, 0, 1) : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${(scrollRatio * 100).toFixed(2)}%`;
    }

    if (navbar) {
      navbar.classList.toggle('scrolled', scrollY > 28);
    }

    // Active nav section
    let currentId = '';
    const checkLine = scrollY + window.innerHeight * 0.35;
    for (const sec of sections) {
      if (sec.offsetTop <= checkLine) {
        currentId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      const target = link.getAttribute('href')?.slice(1);
      link.classList.toggle('active', target === currentId);
    });

    // Portrait & rings scroll rotation
    if (!prefersReducedMotion) {
      const outerAngle = scrollY * 0.14;
      const innerAngle = -scrollY * 0.2;
      const badgeAngle = scrollY * 0.09;

      if (orbitOuter) orbitOuter.style.transform = `rotate(${outerAngle.toFixed(2)}deg)`;
      if (orbitInner) orbitInner.style.transform = `rotate(${innerAngle.toFixed(2)}deg)`;
      if (circularBadge) circularBadge.style.transform = `rotate(${badgeAngle.toFixed(2)}deg)`;
    }

    updateActiveTimelineFromScroll();
    ticking = false;
  }

  function requestTick() {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollEffects);
      ticking = true;
    }
  }

  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', () => {
    requestTick();
    renderSkillArc();
  }, { passive: true });
  updateScrollEffects();

  // Subtle mouse-tilt on portrait frame (Desktop)
  function animatePortraitTilt() {
    if (!prefersReducedMotion && portraitFrame && window.innerWidth > 960) {
      smoothMouseX = lerp(smoothMouseX, mouseX, 0.08);
      smoothMouseY = lerp(smoothMouseY, mouseY, 0.08);
      const tiltY = smoothMouseX * 8;
      const tiltX = -smoothMouseY * 5;
      portraitFrame.style.transform = `perspective(900px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
    } else if (portraitFrame) {
      portraitFrame.style.transform = '';
    }
    window.requestAnimationFrame(animatePortraitTilt);
  }
  window.requestAnimationFrame(animatePortraitTilt);

  // ---------------------------------------------------------
  // 6. SKILLS FRONT-SHOWING 3D ROTATING ARC CAROUSEL
  // ---------------------------------------------------------
  const skillsWrapper = document.getElementById('skillsCarouselWrapper');
  const skillsStage = document.getElementById('skillsArcStage');
  const skillDotsWrap = document.getElementById('skillDots');
  const skillPrevBtn = document.getElementById('skillPrev');
  const skillNextBtn = document.getElementById('skillNext');

  let activeSkillIdx = 0;
  let skillTimer = null;
  let isSkillHovered = false;
  let lastCursorZone = -1;

  function getSkillPanels() {
    return Array.from(document.querySelectorAll('#skillsArcStage .skill-panel'));
  }

  function getSkillDots() {
    return Array.from(document.querySelectorAll('#skillDots .carousel-dot'));
  }

  function renderSkillArc() {
    const skillPanels = getSkillPanels();
    const skillDots = getSkillDots();
    const total = skillPanels.length;
    if (total === 0) return;
    if (activeSkillIdx >= total) activeSkillIdx = 0;

    const isMobile = window.innerWidth <= 720;
    const spreadX = isMobile ? 165 : 275;

    skillPanels.forEach((panel, idx) => {
      // Shortest circular offset in [-1, 0, 1, 2]
      let offset = (idx - activeSkillIdx) % total;
      if (offset < 0) offset += total;
      if (offset > total / 2) offset -= total;

      panel.classList.toggle('is-front', offset === 0);

      if (offset === 0) {
        panel.style.transform = 'translate3d(-50%, -50%, 50px) rotateY(0deg) scale(1)';
        panel.style.opacity = '1';
        panel.style.zIndex = '10';
        panel.style.pointerEvents = 'auto';
      } else if (offset === -1 || offset === 1) {
        const dir = offset;
        const tx = dir * spreadX;
        const rotY = -dir * 26;
        panel.style.transform = `translate3d(calc(-50% + ${tx}px), -50%, -120px) rotateY(${rotY}deg) scale(0.84)`;
        panel.style.opacity = isMobile ? '0.28' : '0.52';
        panel.style.zIndex = '5';
        panel.style.pointerEvents = 'auto';
      } else {
        // Back position tucked behind center so it stays a front-showing arc
        panel.style.transform = 'translate3d(-50%, -50%, -260px) rotateY(0deg) scale(0.66)';
        panel.style.opacity = '0.1';
        panel.style.zIndex = '1';
        panel.style.pointerEvents = 'none';
      }
    });

    skillDots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === activeSkillIdx);
    });
  }

  function goToSkill(idx) {
    const total = getSkillPanels().length;
    if (total === 0) return;
    activeSkillIdx = ((idx % total) + total) % total;
    renderSkillArc();
  }

  function startSkillAutoRotate() {
    if (prefersReducedMotion || skillTimer) return;
    // Wait 0.5s at each card + 0.6s smooth transition = 1100ms
    skillTimer = setInterval(() => {
      if (!isSkillHovered) {
        goToSkill(activeSkillIdx + 1);
      }
    }, 1100);
  }

  function stopSkillAutoRotate() {
    if (skillTimer) {
      clearInterval(skillTimer);
      skillTimer = null;
    }
  }

  if (skillsStage && getSkillPanels().length > 0) {
    renderSkillArc();
    startSkillAutoRotate();

    // Cursor control: hovering pauses auto-rotation and lets cursor position steer the arc
    skillsWrapper?.addEventListener('mouseenter', () => {
      isSkillHovered = true;
      stopSkillAutoRotate();
    });

    skillsWrapper?.addEventListener('mouseleave', () => {
      isSkillHovered = false;
      lastCursorZone = -1;
      startSkillAutoRotate();
    });

    skillsStage.addEventListener('mousemove', (e) => {
      if (!isSkillHovered) return;
      const panels = getSkillPanels();
      if (panels.length === 0) return;
      const rect = skillsStage.getBoundingClientRect();
      const relX = clamp((e.clientX - rect.left) / rect.width, 0, 0.999);
      const zone = Math.floor(relX * panels.length);
      if (zone !== lastCursorZone) {
        lastCursorZone = zone;
        goToSkill(zone);
      }
    });

    skillsStage.addEventListener('click', (e) => {
      const panel = e.target.closest('.skill-panel');
      if (!panel) return;
      const idx = getSkillPanels().indexOf(panel);
      if (idx !== -1) goToSkill(idx);
    });

    skillPrevBtn?.addEventListener('click', () => goToSkill(activeSkillIdx - 1));
    skillNextBtn?.addEventListener('click', () => goToSkill(activeSkillIdx + 1));

    skillDotsWrap?.addEventListener('click', (e) => {
      const dot = e.target.closest('.carousel-dot');
      if (!dot) return;
      const slide = Number(dot.dataset.slide || 0);
      goToSkill(slide);
    });
  }

  // ---------------------------------------------------------
  // 7. PROJECTS — EXPLORE MORE PROJECTS TOGGLE
  // ---------------------------------------------------------
  const exploreMoreBtn = document.getElementById('exploreMoreProjectsBtn');

  if (exploreMoreBtn) {
    exploreMoreBtn.addEventListener('click', () => {
      const extraProjects = Array.from(document.querySelectorAll('.project-card--extra'));
      if (extraProjects.length === 0) return;
      const isExpanded = exploreMoreBtn.getAttribute('aria-expanded') === 'true';
      const nextState = !isExpanded;

      extraProjects.forEach((card, idx) => {
        card.classList.toggle('is-hidden', !nextState);
        if (nextState) {
          card.style.opacity = '0';
          card.style.transform = 'translateY(24px)';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 60 * idx);
        }
      });

      exploreMoreBtn.setAttribute('aria-expanded', String(nextState));
      const label = exploreMoreBtn.querySelector('span');
      if (label) {
        label.textContent = nextState ? 'Show Fewer Projects' : 'Explore More Projects';
      }
    });
  }

  // ---------------------------------------------------------
  // 8. CERTIFICATIONS BOOKSHELF & POPUP MODAL
  // ---------------------------------------------------------
  const bookSpines = Array.from(document.querySelectorAll('.book-spine'));
  const certModal = document.getElementById('certModal');
  const certModalBackdrop = document.getElementById('certModalBackdrop');
  const certModalClose = document.getElementById('certModalClose');
  const certModalTitle = document.getElementById('certModalTitle');
  const certModalIssuer = document.getElementById('certModalIssuer');
  const certModalDate = document.getElementById('certModalDate');
  const certModalId = document.getElementById('certModalId');
  const certModalDesc = document.getElementById('certModalDesc');

  const certCardVisual = document.getElementById('certCardVisual');
  const certModalImageWrap = document.getElementById('certModalImageWrap');
  const certModalImage = document.getElementById('certModalImage');

  function openCertModal(book) {
    if (!certModal) return;
    if (certModalTitle) certModalTitle.textContent = book.dataset.certTitle || '';
    if (certModalIssuer) certModalIssuer.textContent = book.dataset.certIssuer || '';
    if (certModalDate) certModalDate.textContent = book.dataset.certDate || '';
    if (certModalId) certModalId.textContent = book.dataset.certId || '';
    if (certModalDesc) certModalDesc.textContent = book.dataset.certDesc || '';

    const uploadedImg = book.dataset.certImage || '';
    if (certModalImageWrap && certModalImage && certCardVisual) {
      if (uploadedImg) {
        certModalImage.src = uploadedImg;
        certModalImageWrap.classList.remove('is-hidden');
        certCardVisual.style.display = 'none';
      } else {
        certModalImage.src = '';
        certModalImageWrap.classList.add('is-hidden');
        certCardVisual.style.display = '';
      }
    }

    certModal.classList.add('is-open');
    certModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    certModalClose?.focus();
  }

  function closeCertModal() {
    if (!certModal || !certModal.classList.contains('is-open')) return;
    certModal.classList.remove('is-open');
    certModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  const bookshelfEl = document.querySelector('#certifications .bookshelf');
  bookshelfEl?.addEventListener('click', (e) => {
    const book = e.target.closest('.book-spine');
    if (book) openCertModal(book);
  });

  window.__rebindPortfolio = () => {
    document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('revealed'));
    if (typeof renderSkillArc === 'function') {
      renderSkillArc();
    }
  };

  certModalClose?.addEventListener('click', closeCertModal);
  certModalBackdrop?.addEventListener('click', closeCertModal);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCertModal();
  });

  // ---------------------------------------------------------
  // 9. CUSTOM CURSOR & MAGNETIC BUTTONS (DESKTOP)
  // ---------------------------------------------------------
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  if (!isTouchDevice && cursorDot && cursorRing) {
    let cx = window.innerWidth / 2;
    let cy = window.innerHeight / 2;
    let rx = cx;
    let ry = cy;
    let cursorVisible = false;

    window.addEventListener(
      'mousemove',
      (e) => {
        cx = e.clientX;
        cy = e.clientY;
        if (!cursorVisible) {
          cursorVisible = true;
          cursorDot.style.opacity = '1';
          cursorRing.style.opacity = '1';
        }
        cursorDot.style.left = `${cx}px`;
        cursorDot.style.top = `${cy}px`;
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      cursorVisible = false;
      cursorDot.style.opacity = '0';
      cursorRing.style.opacity = '0';
    });

    function renderCursorRing() {
      rx = lerp(rx, cx, 0.16);
      ry = lerp(ry, cy, 0.16);
      cursorRing.style.left = `${rx.toFixed(1)}px`;
      cursorRing.style.top = `${ry.toFixed(1)}px`;
      window.requestAnimationFrame(renderCursorRing);
    }
    window.requestAnimationFrame(renderCursorRing);

    const interactiveEls = document.querySelectorAll(
      'a, button, input, textarea, .project-card, .skill-panel, .timeline-item, .book-spine'
    );
    interactiveEls.forEach((el) => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('is-hover'));
    });

    if (!prefersReducedMotion) {
      const magneticBtns = document.querySelectorAll('.magnetic');
      magneticBtns.forEach((btn) => {
        btn.addEventListener('mousemove', (e) => {
          const rect = btn.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
          btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
        });
        btn.addEventListener('mouseleave', () => {
          btn.style.transform = '';
        });
      });
    }
  }

  // ---------------------------------------------------------
  // 9. INTERACTIVE CONTACT FORM
  // ---------------------------------------------------------
  // ---------------------------------------------------------
  // 10. COLLAPSIBLE CONTACT FORM & VERTICAL TIMELINE DOT
  // ---------------------------------------------------------
  const openContactFormBtn = document.getElementById('openContactFormBtn');
  const contactFormPanel = document.getElementById('contactFormPanel');
  const formTimeline = document.getElementById('formTimeline');
  const formTimelineDot = document.getElementById('formTimelineDot');
  const formSteps = Array.from(document.querySelectorAll('.form-timeline-step'));

  function updateFilledSteps() {
    formSteps.forEach((el) => {
      const field = el.querySelector('input, textarea');
      el.classList.toggle('is-filled', Boolean(field && field.value.trim().length > 0));
    });
  }

  function moveFormTimelineDot(stepIndex) {
    const step = formSteps[stepIndex];
    if (!step || !formTimelineDot) return;

    formSteps.forEach((el, idx) => {
      el.classList.toggle('is-active', idx === stepIndex);
    });
    updateFilledSteps();

    // Align white dot with the step's marker position and make it glow
    const targetTop = step.offsetTop + 26;
    formTimelineDot.style.top = `${targetTop}px`;
    formTimelineDot.classList.add('is-visible');
  }

  function hideFormTimelineDot() {
    if (!formTimelineDot) return;
    formTimelineDot.classList.remove('is-visible');
    formSteps.forEach((el) => el.classList.remove('is-active'));
    updateFilledSteps();
  }

  formSteps.forEach((step, idx) => {
    const field = step.querySelector('input, textarea');
    if (!field) return;

    field.addEventListener('focus', () => moveFormTimelineDot(idx));
    field.addEventListener('input', () => moveFormTimelineDot(idx));
    field.addEventListener('blur', () => {
      setTimeout(() => {
        if (formTimeline && !formTimeline.contains(document.activeElement)) {
          hideFormTimelineDot();
        }
      }, 0);
    });
  });

  if (openContactFormBtn && contactFormPanel) {
    openContactFormBtn.addEventListener('click', () => {
      contactFormPanel.classList.add('is-open');
      openContactFormBtn.setAttribute('aria-expanded', 'true');
      contactFormPanel.setAttribute('aria-hidden', 'false');

      const toggleWrap = openContactFormBtn.closest('.contact-toggle-wrap');
      if (toggleWrap) {
        toggleWrap.style.display = 'none';
      } else {
        openContactFormBtn.style.display = 'none';
      }
    });
  }

  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');
  const submitBtn = document.getElementById('submitBtn');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('name');
      const email = document.getElementById('email');
      const subject = document.getElementById('subject');
      const message = document.getElementById('message');

      const nameError = document.getElementById('nameError');
      const emailError = document.getElementById('emailError');
      const subjectError = document.getElementById('subjectError');
      const messageError = document.getElementById('messageError');

      let valid = true;

      if (!name.value.trim()) {
        nameError.textContent = 'Please enter your name.';
        valid = false;
      } else {
        nameError.textContent = '';
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.value.trim())) {
        emailError.textContent = 'Please enter a valid email address.';
        valid = false;
      } else {
        emailError.textContent = '';
      }

      if (!subject.value.trim()) {
        subjectError.textContent = 'Please add a subject.';
        valid = false;
      } else {
        subjectError.textContent = '';
      }

      if (message.value.trim().length < 10) {
        messageError.textContent = 'Message should be at least 10 characters.';
        valid = false;
      } else {
        messageError.textContent = '';
      }

      if (!valid) {
        formFeedback.textContent = '';
        return;
      }

      submitBtn.disabled = true;
      const btnSpan = submitBtn.querySelector('span');
      const originalText = btnSpan.textContent;
      btnSpan.textContent = 'Sending...';

      setTimeout(async () => {
        if (window.PortfolioStore) {
          await window.PortfolioStore.addMessageRemote({
            name: name.value.trim(),
            email: email.value.trim(),
            subject: subject.value.trim(),
            message: message.value.trim(),
          });
        }
        btnSpan.textContent = 'Message Sent';
        formFeedback.textContent = `Thank you, ${name.value.trim()}! Your message has been received.`;
        contactForm.reset();
        hideFormTimelineDot();

        setTimeout(() => {
          submitBtn.disabled = false;
          btnSpan.textContent = originalText;
        }, 2200);
      }, 650);
    });
  }
})();
