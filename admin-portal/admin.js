/* =========================================================
   ADMIN PORTAL — LOGIC & LIVE PORTFOLIO SYNC
   ========================================================= */

(() => {
  'use strict';

  const SESSION_KEY = 'aj_portfolio_admin_authed_v1';
  const GOOGLE_CLIENT_ID = '682256783245-329sju1uoqes62looa5j525gbt3j4b71.apps.googleusercontent.com';
  const Store = window.PortfolioStore;

  const loginView = document.getElementById('loginView');
  const adminDashboard = document.getElementById('adminDashboard');
  const loginMessage = document.getElementById('loginMessage');
  const logoutBtn = document.getElementById('logoutBtn');
  const resetDefaultsBtn = document.getElementById('resetDefaultsBtn');
  const adminToast = document.getElementById('adminToast');

  let state = Store.getData();

  function showToast(msg) {
    if (!adminToast) return;
    adminToast.textContent = msg;
    adminToast.classList.add('show');
    setTimeout(() => adminToast.classList.remove('show'), 2400);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fileToDataUrl(file, maxWidth = 960) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => resolve(reader.result);
        img.onload = () => {
          if (img.width <= maxWidth) {
            resolve(reader.result);
            return;
          }
          const scale = maxWidth / img.width;
          const canvas = document.createElement('canvas');
          canvas.width = maxWidth;
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          // Preserve PNG transparency if input is PNG
          const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
          resolve(canvas.toDataURL(mime, 0.86));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // ---------------------------------------------------------
  // AUTHENTICATION
  // ---------------------------------------------------------
  async function setAuthed(authed) {
    if (authed) {
      sessionStorage.setItem(SESSION_KEY, '1');
      loginView.classList.add('is-hidden');
      adminDashboard.classList.remove('is-hidden');
      state = await Store.fetchData();
      renderAllTabs();
    } else {
      sessionStorage.removeItem(SESSION_KEY);
      Store.setToken('');
      adminDashboard.classList.add('is-hidden');
      loginView.classList.remove('is-hidden');
    }
  }

  if (sessionStorage.getItem(SESSION_KEY) === '1') {
    setAuthed(true);
  }

  // Google Identity Services (Stage 5)
  const googleLoginButton = document.getElementById('googleLoginButton');
  const googleFallbackBox = document.getElementById('googleFallbackBox');
  const googleVerifyEmail = document.getElementById('googleVerifyEmail');
  const googleVerifyPassword = document.getElementById('googleVerifyPassword');
  const googleVerifySubmitBtn = document.getElementById('googleVerifySubmitBtn');

  function getEffectiveClientId() {
    const storedId = (Store.getAdminCreds().googleClientId || '').trim();
    if (storedId) return storedId;
    if (GOOGLE_CLIENT_ID && GOOGLE_CLIENT_ID !== 'YOUR_CLIENT_ID.apps.googleusercontent.com') {
      return GOOGLE_CLIENT_ID;
    }
    return '';
  }

  async function handleGoogleLogin(response) {
    try {
      const apiBase = window.location.port === '8081' ? '/api' : 'http://localhost:8081/api';
      const result = await fetch(`${apiBase}/auth/google`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          credential: response.credential,
        }),
      });

      const data = await result.json();

      if (!result.ok) {
        throw new Error(data.message || data.error || 'Login failed');
      }

      if (data.token) Store.setToken(data.token);
      if (loginMessage) loginMessage.textContent = '';
      setAuthed(true);
    } catch (error) {
      if (loginMessage) {
        loginMessage.textContent = error.message;
      }
    }
  }

  window.addEventListener('load', () => {
    const clientId = getEffectiveClientId();
    if (clientId && window.google?.accounts?.id && googleLoginButton) {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleGoogleLogin,
      });
      window.google.accounts.id.renderButton(googleLoginButton, {
        theme: 'outline',
        size: 'large',
        text: 'signin_with',
        shape: 'rectangular',
      });
    } else {
      googleFallbackBox?.classList.remove('is-hidden');
      if (loginMessage) {
        loginMessage.textContent = 'Set GOOGLE_CLIENT_ID in admin.js or sign in with your authorized email & password.';
      }
    }
  });

  googleVerifySubmitBtn?.addEventListener('click', async () => {
    const email = (googleVerifyEmail?.value || '').trim();
    const password = googleVerifyPassword?.value || '';
    if (!email || !password) {
      if (loginMessage) loginMessage.textContent = 'Please enter both Email and Password.';
      return;
    }
    const res = await Store.googleLoginRemote({ email, password });
    if (res.ok) {
      if (loginMessage) loginMessage.textContent = '';
      if (googleVerifyPassword) googleVerifyPassword.value = '';
      setAuthed(true);
    } else if (loginMessage) {
      loginMessage.textContent = res.error || 'Invalid email or password.';
    }
  });

  logoutBtn?.addEventListener('click', () => {
    setAuthed(false);
  });

  resetDefaultsBtn?.addEventListener('click', async () => {
    if (!confirm('Reset all portfolio sections to default content?')) return;
    state = await Store.resetDataRemote();
    renderAllTabs();
    showToast('Portfolio reset to defaults');
  });

  // ---------------------------------------------------------
  // SIDEBAR TABS
  // ---------------------------------------------------------
  const tabBtns = Array.from(document.querySelectorAll('.tab-btn'));
  const tabPanels = Array.from(document.querySelectorAll('.tab-panel'));

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
      tabPanels.forEach((p) => p.classList.toggle('active', p.id === `tab-${target}`));
      if (target === 'messages') renderMessagesTab();
    });
  });

  // ---------------------------------------------------------
  // 1. HERO / PROFILE TAB
  // ---------------------------------------------------------
  const heroName = document.getElementById('heroName');
  const heroInitial = document.getElementById('heroInitial');
  const heroRole = document.getElementById('heroRole');
  const heroDept = document.getElementById('heroDept');
  const heroFocus = document.getElementById('heroFocus');
  const heroInstitution = document.getElementById('heroInstitution');
  const heroTagline = document.getElementById('heroTagline');
  const heroIntro = document.getElementById('heroIntro');
  const heroPhotoPreview = document.getElementById('heroPhotoPreview');
  const heroPhotoInput = document.getElementById('heroPhotoInput');
  const resetHeroPhotoBtn = document.getElementById('resetHeroPhotoBtn');
  const saveHeroBtn = document.getElementById('saveHeroBtn');

  function renderHeroTab() {
    const h = state.hero;
    heroName.value = h.name || '';
    heroInitial.value = h.initial || '';
    heroRole.value = h.role || '';
    heroDept.value = h.department || '';
    heroFocus.value = h.focus || '';
    heroInstitution.value = h.institution || '';
    heroTagline.value = h.tagline || '';
    heroIntro.value = h.intro || '';
    heroPhotoPreview.src = h.profileImage || 'assets/profile-cutout.png';
  }

  heroPhotoInput?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await fileToDataUrl(file, 720);
    state.hero.profileImage = dataUrl;
    heroPhotoPreview.src = dataUrl;
    Store.saveDataRemote(state);
    showToast('Profile photo updated');
  });

  resetHeroPhotoBtn?.addEventListener('click', () => {
    state.hero.profileImage = 'assets/profile-cutout.png';
    heroPhotoPreview.src = state.hero.profileImage;
    Store.saveDataRemote(state);
    showToast('Restored default profile photo');
  });

  saveHeroBtn?.addEventListener('click', () => {
    state.hero.name = heroName.value.trim() || 'ARUNACHALAM';
    state.hero.initial = heroInitial.value.trim();
    state.hero.role = heroRole.value.trim();
    state.hero.department = heroDept.value.trim();
    state.hero.focus = heroFocus.value.trim();
    state.hero.institution = heroInstitution.value.trim();
    state.hero.tagline = heroTagline.value.trim();
    state.hero.intro = heroIntro.value.trim();
    Store.saveDataRemote(state);
    showToast('Hero & Profile saved');
  });

  // ---------------------------------------------------------
  // 2. ABOUT ME TAB
  // ---------------------------------------------------------
  const aboutSectionTitle = document.getElementById('aboutSectionTitle');
  const aboutItemsList = document.getElementById('aboutItemsList');
  const addAboutBtn = document.getElementById('addAboutBtn');
  const saveAboutBtn = document.getElementById('saveAboutBtn');

  function renderAboutTab() {
    aboutSectionTitle.value = state.about.sectionTitle || '';
    aboutItemsList.innerHTML = state.about.items
      .map(
        (item, idx) => `
        <div class="item-card" data-about-idx="${idx}">
          <div class="item-card-head">
            <span class="item-card-title">INFO BOX ${String(idx + 1).padStart(2, '0')}</span>
            <button type="button" class="btn btn-danger btn-sm" data-remove-about="${idx}">Remove</button>
          </div>
          <div class="field-group">
            <label>Box Title</label>
            <input type="text" class="about-title-input" value="${escapeHtml(item.title)}" />
          </div>
          <div class="field-group">
            <label>Description</label>
            <textarea class="about-desc-input" rows="4">${escapeHtml(item.description)}</textarea>
          </div>
        </div>
      `
      )
      .join('');

    aboutItemsList.querySelectorAll('[data-remove-about]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncAboutInputsToState();
        const idx = Number(btn.dataset.removeAbout);
        state.about.items.splice(idx, 1);
        renderAboutTab();
      });
    });
  }

  function syncAboutInputsToState() {
    state.about.sectionTitle = aboutSectionTitle.value.trim();
    const cards = Array.from(aboutItemsList.querySelectorAll('.item-card'));
    state.about.items = cards.map((card, idx) => ({
      id: state.about.items[idx]?.id || `about-${Date.now()}-${idx}`,
      title: card.querySelector('.about-title-input').value.trim(),
      description: card.querySelector('.about-desc-input').value.trim(),
    }));
  }

  addAboutBtn?.addEventListener('click', () => {
    syncAboutInputsToState();
    state.about.items.push({
      id: `about-${Date.now()}`,
      title: 'New Section',
      description: 'Write your details here...',
    });
    renderAboutTab();
  });

  saveAboutBtn?.addEventListener('click', () => {
    syncAboutInputsToState();
    Store.saveDataRemote(state);
    showToast('About Me saved');
  });

  // ---------------------------------------------------------
  // 3. SKILLS TAB
  // ---------------------------------------------------------
  const skillsSectionTitle = document.getElementById('skillsSectionTitle');
  const skillsList = document.getElementById('skillsList');
  const addSkillCatBtn = document.getElementById('addSkillCatBtn');
  const saveSkillsBtn = document.getElementById('saveSkillsBtn');

  function renderSkillsTab() {
    skillsSectionTitle.value = state.skills.sectionTitle || '';
    skillsList.innerHTML = state.skills.categories
      .map(
        (cat, cIdx) => `
        <div class="item-card" data-cat-idx="${cIdx}">
          <div class="item-card-head">
            <span class="item-card-title">CATEGORY ${String(cIdx + 1).padStart(2, '0')}</span>
            <button type="button" class="btn btn-danger btn-sm" data-remove-cat="${cIdx}">Remove Category</button>
          </div>
          <div class="field-group">
            <label>Category Title</label>
            <input type="text" class="skill-cat-title" value="${escapeHtml(cat.title)}" />
          </div>
          <div class="field-group">
            <label>Skills</label>
            <div class="skills-items-list">
              ${(cat.items || [])
                .map(
                  (sk, sIdx) => `
                <div class="skill-row">
                  <input type="text" class="skill-item-input" value="${escapeHtml(sk)}" />
                  <button type="button" class="btn btn-danger btn-sm" data-remove-skill="${cIdx}:${sIdx}">×</button>
                </div>
              `
                )
                .join('')}
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-add-skill="${cIdx}">+ Add Skill</button>
          </div>
        </div>
      `
      )
      .join('');

    skillsList.querySelectorAll('[data-remove-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncSkillsInputsToState();
        state.skills.categories.splice(Number(btn.dataset.removeCat), 1);
        renderSkillsTab();
      });
    });

    skillsList.querySelectorAll('[data-add-skill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncSkillsInputsToState();
        const cIdx = Number(btn.dataset.addSkill);
        state.skills.categories[cIdx].items.push('New Skill');
        renderSkillsTab();
      });
    });

    skillsList.querySelectorAll('[data-remove-skill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncSkillsInputsToState();
        const [cIdx, sIdx] = btn.dataset.removeSkill.split(':').map(Number);
        state.skills.categories[cIdx].items.splice(sIdx, 1);
        renderSkillsTab();
      });
    });
  }

  function syncSkillsInputsToState() {
    state.skills.sectionTitle = skillsSectionTitle.value.trim();
    const cards = Array.from(skillsList.querySelectorAll('.item-card'));
    state.skills.categories = cards.map((card, idx) => ({
      id: state.skills.categories[idx]?.id || `skill-${Date.now()}-${idx}`,
      title: card.querySelector('.skill-cat-title').value.trim(),
      items: Array.from(card.querySelectorAll('.skill-item-input'))
        .map((inp) => inp.value.trim())
        .filter(Boolean),
    }));
  }

  addSkillCatBtn?.addEventListener('click', () => {
    syncSkillsInputsToState();
    state.skills.categories.push({
      id: `skill-${Date.now()}`,
      title: 'New Category',
      items: ['Skill 1'],
    });
    renderSkillsTab();
  });

  saveSkillsBtn?.addEventListener('click', () => {
    syncSkillsInputsToState();
    Store.saveDataRemote(state);
    showToast('Skills saved');
  });

  // ---------------------------------------------------------
  // 4. PROJECTS TAB
  // ---------------------------------------------------------
  const projectsList = document.getElementById('projectsList');
  const addProjectBtn = document.getElementById('addProjectBtn');
  const saveProjectsBtn = document.getElementById('saveProjectsBtn');

  function renderProjectsTab() {
    projectsList.innerHTML = state.projects
      .map(
        (proj, idx) => `
        <div class="item-card" data-proj-idx="${idx}">
          <div class="item-card-head">
            <span class="item-card-title">PROJECT ${String(idx + 1).padStart(2, '0')}</span>
            <button type="button" class="btn btn-danger btn-sm" data-remove-proj="${idx}">Remove</button>
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label>Project Title</label>
              <input type="text" class="proj-title" value="${escapeHtml(proj.title)}" />
            </div>
            <div class="field-group">
              <label>Tech Tags (comma separated)</label>
              <input type="text" class="proj-tags" value="${escapeHtml((proj.tags || []).join(', '))}" />
            </div>
            <div class="field-group">
              <label>GitHub Link</label>
              <input type="url" class="proj-github" value="${escapeHtml(proj.github || '')}" />
            </div>
            <div class="field-group">
              <label>Live Link</label>
              <input type="text" class="proj-live" value="${escapeHtml(proj.live || '')}" />
            </div>
          </div>
          <div class="field-group">
            <label>Description</label>
            <textarea class="proj-desc" rows="3">${escapeHtml(proj.description)}</textarea>
          </div>
          <div class="upload-box">
            <div class="upload-preview">
              ${proj.screenshot ? `<img src="${escapeHtml(proj.screenshot)}" alt="Screenshot" />` : `<span class="help-text">No image</span>`}
            </div>
            <div class="upload-controls">
              <label for="projShot-${idx}" class="btn btn-secondary btn-sm">Upload Screenshot</label>
              <input type="file" id="projShot-${idx}" class="proj-shot-input" data-proj-shot="${idx}" accept="image/*" hidden />
              ${proj.screenshot ? `<button type="button" class="btn btn-danger btn-sm" data-clear-shot="${idx}">Remove Screenshot</button>` : ''}
            </div>
          </div>
        </div>
      `
      )
      .join('');

    projectsList.querySelectorAll('[data-remove-proj]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncProjectsInputsToState();
        state.projects.splice(Number(btn.dataset.removeProj), 1);
        renderProjectsTab();
      });
    });

    projectsList.querySelectorAll('.proj-shot-input').forEach((inp) => {
      inp.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        syncProjectsInputsToState();
        const idx = Number(inp.dataset.projShot);
        state.projects[idx].screenshot = await fileToDataUrl(file, 960);
        renderProjectsTab();
      });
    });

    projectsList.querySelectorAll('[data-clear-shot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncProjectsInputsToState();
        state.projects[Number(btn.dataset.clearShot)].screenshot = '';
        renderProjectsTab();
      });
    });
  }

  function syncProjectsInputsToState() {
    const cards = Array.from(projectsList.querySelectorAll('.item-card'));
    state.projects = cards.map((card, idx) => ({
      ...state.projects[idx],
      id: state.projects[idx]?.id || `proj-${Date.now()}-${idx}`,
      title: card.querySelector('.proj-title').value.trim(),
      tags: card
        .querySelector('.proj-tags')
        .value.split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      github: card.querySelector('.proj-github').value.trim(),
      live: card.querySelector('.proj-live').value.trim(),
      description: card.querySelector('.proj-desc').value.trim(),
    }));
  }

  addProjectBtn?.addEventListener('click', () => {
    syncProjectsInputsToState();
    state.projects.push({
      id: `proj-${Date.now()}`,
      title: 'New Project',
      description: 'Project description...',
      tags: ['HTML', 'CSS', 'JS'],
      github: 'https://github.com',
      live: '#contact',
      screenshot: '',
      mockupType: '1',
      mockupUrl: 'new-project.app',
    });
    renderProjectsTab();
  });

  saveProjectsBtn?.addEventListener('click', () => {
    syncProjectsInputsToState();
    Store.saveDataRemote(state);
    showToast('Projects saved');
  });

  // ---------------------------------------------------------
  // 5. EDUCATION & EXPERIENCE TAB
  // ---------------------------------------------------------
  const experienceList = document.getElementById('experienceList');
  const addExpBtn = document.getElementById('addExpBtn');
  const saveExpBtn = document.getElementById('saveExpBtn');

  function renderExperienceTab() {
    experienceList.innerHTML = state.experience
      .map(
        (exp, idx) => `
        <div class="item-card" data-exp-idx="${idx}">
          <div class="item-card-head">
            <span class="item-card-title">TIMELINE BOX ${String(idx + 1).padStart(2, '0')}</span>
            <button type="button" class="btn btn-danger btn-sm" data-remove-exp="${idx}">Remove</button>
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label>Category Tag</label>
              <input type="text" class="exp-tag" value="${escapeHtml(exp.tag)}" />
            </div>
            <div class="field-group">
              <label>Period</label>
              <input type="text" class="exp-period" value="${escapeHtml(exp.period)}" />
            </div>
            <div class="field-group">
              <label>Title / Institution</label>
              <input type="text" class="exp-title" value="${escapeHtml(exp.title)}" />
            </div>
            <div class="field-group">
              <label>Role / Degree</label>
              <input type="text" class="exp-role" value="${escapeHtml(exp.role)}" />
            </div>
          </div>
          <div class="field-group">
            <label>Description</label>
            <textarea class="exp-desc" rows="3">${escapeHtml(exp.description)}</textarea>
          </div>
        </div>
      `
      )
      .join('');

    experienceList.querySelectorAll('[data-remove-exp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncExpInputsToState();
        state.experience.splice(Number(btn.dataset.removeExp), 1);
        renderExperienceTab();
      });
    });
  }

  function syncExpInputsToState() {
    const cards = Array.from(experienceList.querySelectorAll('.item-card'));
    state.experience = cards.map((card, idx) => ({
      id: state.experience[idx]?.id || `exp-${Date.now()}-${idx}`,
      tag: card.querySelector('.exp-tag').value.trim(),
      period: card.querySelector('.exp-period').value.trim(),
      title: card.querySelector('.exp-title').value.trim(),
      role: card.querySelector('.exp-role').value.trim(),
      description: card.querySelector('.exp-desc').value.trim(),
    }));
  }

  addExpBtn?.addEventListener('click', () => {
    syncExpInputsToState();
    state.experience.push({
      id: `exp-${Date.now()}`,
      tag: 'EXPERIENCE',
      period: '2026',
      title: 'New Title',
      role: 'Role / Position',
      description: 'Details...',
    });
    renderExperienceTab();
  });

  saveExpBtn?.addEventListener('click', () => {
    syncExpInputsToState();
    Store.saveDataRemote(state);
    showToast('Education & Experience saved');
  });

  // ---------------------------------------------------------
  // 6. CERTIFICATIONS & ACHIEVEMENTS BOOKSHELF TAB
  // ---------------------------------------------------------
  const certsList = document.getElementById('certsList');
  const addCertBtn = document.getElementById('addCertBtn');
  const saveCertsBtn = document.getElementById('saveCertsBtn');

  function renderCertsTab() {
    certsList.innerHTML = state.certifications
      .map(
        (cert, idx) => `
        <div class="item-card" data-cert-idx="${idx}">
          <div class="item-card-head">
            <span class="item-card-title">BOOK ${String(idx + 1).padStart(2, '0')}</span>
            <button type="button" class="btn btn-danger btn-sm" data-remove-cert="${idx}">Remove</button>
          </div>
          <div class="form-grid-2">
            <div class="field-group">
              <label>Book Spine Title (short)</label>
              <input type="text" class="cert-spine" value="${escapeHtml(cert.spineTitle)}" />
            </div>
            <div class="field-group">
              <label>Full Certificate Title</label>
              <input type="text" class="cert-title" value="${escapeHtml(cert.title)}" />
            </div>
            <div class="field-group">
              <label>Issuer</label>
              <input type="text" class="cert-issuer" value="${escapeHtml(cert.issuer)}" />
            </div>
            <div class="field-group">
              <label>Year / Date</label>
              <input type="text" class="cert-date" value="${escapeHtml(cert.date)}" />
            </div>
            <div class="field-group">
              <label>Credential ID</label>
              <input type="text" class="cert-id" value="${escapeHtml(cert.credId)}" />
            </div>
            <div class="field-group">
              <label>Spine Tag (e.g. CERT / AWARD)</label>
              <input type="text" class="cert-tag" value="${escapeHtml(cert.tag)}" />
            </div>
            <div class="field-group">
              <label>Book Color</label>
              <select class="cert-color">
                <option value="black" ${cert.color !== 'white' ? 'selected' : ''}>Black Book</option>
                <option value="white" ${cert.color === 'white' ? 'selected' : ''}>White Book</option>
              </select>
            </div>
            <div class="field-group">
              <label>Book Height</label>
              <select class="cert-tall">
                <option value="false" ${!cert.tall ? 'selected' : ''}>Standard</option>
                <option value="true" ${cert.tall ? 'selected' : ''}>Tall</option>
              </select>
            </div>
          </div>
          <div class="field-group">
            <label>Description</label>
            <textarea class="cert-desc" rows="3">${escapeHtml(cert.description)}</textarea>
          </div>
          <div class="upload-box">
            <div class="upload-preview">
              ${cert.image ? `<img src="${escapeHtml(cert.image)}" alt="Certificate" />` : `<span class="help-text">No image</span>`}
            </div>
            <div class="upload-controls">
              <label for="certImg-${idx}" class="btn btn-secondary btn-sm">Upload Certificate Image</label>
              <input type="file" id="certImg-${idx}" class="cert-img-input" data-cert-img="${idx}" accept="image/*" hidden />
              ${cert.image ? `<button type="button" class="btn btn-danger btn-sm" data-clear-cert-img="${idx}">Remove Image</button>` : ''}
            </div>
          </div>
        </div>
      `
      )
      .join('');

    certsList.querySelectorAll('[data-remove-cert]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncCertsInputsToState();
        state.certifications.splice(Number(btn.dataset.removeCert), 1);
        renderCertsTab();
      });
    });

    certsList.querySelectorAll('.cert-img-input').forEach((inp) => {
      inp.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        syncCertsInputsToState();
        const idx = Number(inp.dataset.certImg);
        state.certifications[idx].image = await fileToDataUrl(file, 960);
        renderCertsTab();
      });
    });

    certsList.querySelectorAll('[data-clear-cert-img]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncCertsInputsToState();
        state.certifications[Number(btn.dataset.clearCertImg)].image = '';
        renderCertsTab();
      });
    });
  }

  function syncCertsInputsToState() {
    const cards = Array.from(certsList.querySelectorAll('.item-card'));
    state.certifications = cards.map((card, idx) => ({
      ...state.certifications[idx],
      id: state.certifications[idx]?.id || `cert-${Date.now()}-${idx}`,
      spineTitle: card.querySelector('.cert-spine').value.trim(),
      title: card.querySelector('.cert-title').value.trim(),
      issuer: card.querySelector('.cert-issuer').value.trim(),
      date: card.querySelector('.cert-date').value.trim(),
      credId: card.querySelector('.cert-id').value.trim(),
      tag: card.querySelector('.cert-tag').value.trim(),
      color: card.querySelector('.cert-color').value,
      tall: card.querySelector('.cert-tall').value === 'true',
      description: card.querySelector('.cert-desc').value.trim(),
    }));
  }

  addCertBtn?.addEventListener('click', () => {
    syncCertsInputsToState();
    state.certifications.push({
      id: `cert-${Date.now()}`,
      spineTitle: 'New Certificate',
      title: 'New Certification',
      issuer: 'Organization',
      date: '2026',
      credId: `CERT-${state.certifications.length + 1}`,
      tag: 'CERT',
      color: 'black',
      tall: false,
      description: 'Certificate description...',
      image: '',
    });
    renderCertsTab();
  });

  saveCertsBtn?.addEventListener('click', () => {
    syncCertsInputsToState();
    Store.saveDataRemote(state);
    showToast('Certifications saved');
  });

  // ---------------------------------------------------------
  // 7. CONTACT LINKS & STATEMENT TAB
  // ---------------------------------------------------------
  const contactTitle = document.getElementById('contactTitle');
  const contactStatement = document.getElementById('contactStatement');
  const contactEmail = document.getElementById('contactEmail');
  const contactLinkedin = document.getElementById('contactLinkedin');
  const contactGithub = document.getElementById('contactGithub');
  const contactLeetcode = document.getElementById('contactLeetcode');
  const contactInstagram = document.getElementById('contactInstagram');
  const saveContactBtn = document.getElementById('saveContactBtn');

  function renderContactTab() {
    const c = state.contact;
    contactTitle.value = c.sectionTitle || '';
    contactStatement.value = c.statement || '';
    contactEmail.value = c.email || '';
    contactLinkedin.value = c.linkedin || '';
    contactGithub.value = c.github || '';
    contactLeetcode.value = c.leetcode || '';
    contactInstagram.value = c.instagram || '';
  }

  saveContactBtn?.addEventListener('click', () => {
    state.contact.sectionTitle = contactTitle.value.trim();
    state.contact.statement = contactStatement.value.trim();
    state.contact.email = contactEmail.value.trim();
    state.contact.linkedin = contactLinkedin.value.trim();
    state.contact.github = contactGithub.value.trim();
    state.contact.leetcode = contactLeetcode.value.trim();
    state.contact.instagram = contactInstagram.value.trim();
    Store.saveDataRemote(state);
    showToast('Contact settings saved');
  });

  // ---------------------------------------------------------
  // 8. MESSAGES INBOX TAB
  // ---------------------------------------------------------
  const messagesList = document.getElementById('messagesList');
  const unreadBadge = document.getElementById('unreadBadge');

  function updateUnreadBadge(messages) {
    const unreadCount = messages.filter((m) => !m.read).length;
    if (unreadBadge) {
      unreadBadge.textContent = String(unreadCount);
      unreadBadge.classList.toggle('is-hidden', unreadCount === 0);
    }
  }

  async function renderMessagesTab() {
    const messages = await Store.fetchMessagesRemote();
    updateUnreadBadge(messages);

    if (messages.length === 0) {
      messagesList.innerHTML = `<div class="empty-state">No messages yet. Submissions from your portfolio contact form will appear here.</div>`;
      return;
    }

    messagesList.innerHTML = messages
      .map(
        (m) => `
        <div class="msg-card${m.read ? '' : ' unread'}">
          <div class="msg-meta">
            <span>FROM: ${escapeHtml(m.name)} (${escapeHtml(m.email)})</span>
            <span>${new Date(m.createdAt).toLocaleString()}</span>
          </div>
          <h3 class="msg-subject">${escapeHtml(m.subject)}</h3>
          <p class="msg-body">${escapeHtml(m.message)}</p>
          <div class="msg-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-toggle-read="${m.id}" data-read="${m.read}">
              ${m.read ? 'Mark Unread' : 'Mark Read'}
            </button>
            <button type="button" class="btn btn-danger btn-sm" data-delete-msg="${m.id}">Delete</button>
          </div>
        </div>
      `
      )
      .join('');

    messagesList.querySelectorAll('[data-toggle-read]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const isRead = btn.dataset.read === 'true';
        await Store.markMessageReadRemote(btn.dataset.toggleRead, !isRead);
        renderMessagesTab();
      });
    });

    messagesList.querySelectorAll('[data-delete-msg]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await Store.deleteMessageRemote(btn.dataset.deleteMsg);
        renderMessagesTab();
        showToast('Message deleted');
      });
    });
  }

  // ---------------------------------------------------------
  // 9. SECURITY TAB (GOOGLE AUTHORIZATION ONLY)
  // ---------------------------------------------------------
  const googleAllowedEmail = document.getElementById('googleAllowedEmail');
  const adminAuthPassword = document.getElementById('adminAuthPassword');
  const googleClientId = document.getElementById('googleClientId');
  const saveGoogleAuthBtn = document.getElementById('saveGoogleAuthBtn');

  async function renderSecurityTab() {
    const creds = await Store.fetchAuthSettingsRemote();
    if (googleAllowedEmail) googleAllowedEmail.value = creds.googleEmail || '';
    if (adminAuthPassword) adminAuthPassword.value = '';
    if (googleClientId) googleClientId.value = creds.googleClientId || '';
  }

  saveGoogleAuthBtn?.addEventListener('click', async () => {
    const email = (googleAllowedEmail?.value || '').trim();
    const newPass = adminAuthPassword?.value || '';
    const clientId = (googleClientId?.value || '').trim();
    if (!email) {
      showToast('Allowed Google email is required');
      return;
    }
    if (newPass) {
      if (newPass.length < 4) {
        showToast('Password must be at least 4 characters');
        return;
      }
      const current = Store.getAdminCreds();
      await Store.saveCredsRemote(current.username || 'admin', newPass);
      adminAuthPassword.value = '';
    }
    await Store.saveGoogleConfigRemote(email, clientId);
    showToast('Authorization settings saved');
  });

  function renderAllTabs() {
    renderHeroTab();
    renderAboutTab();
    renderSkillsTab();
    renderProjectsTab();
    renderExperienceTab();
    renderCertsTab();
    renderContactTab();
    renderMessagesTab();
    renderSecurityTab();
  }
})();
