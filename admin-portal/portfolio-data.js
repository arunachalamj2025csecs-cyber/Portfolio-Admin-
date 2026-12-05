/* =========================================================
   SHARED PORTFOLIO DATA STORE (localStorage-backed)
   Used by both index.html (public) and admin.html (portal)
   ========================================================= */

(() => {
  'use strict';

  const DATA_KEY = 'aj_portfolio_data_v1';
  const MESSAGES_KEY = 'aj_portfolio_messages_v1';
  const AUTH_KEY = 'aj_portfolio_admin_creds_v1';
  const TOKEN_KEY = 'aj_portfolio_admin_token_v1';
  const API_BASE =
    window.location.port === '8081' ? '/api' : 'http://localhost:8081/api';

  const DEFAULT_DATA = {
    hero: {
      name: 'ARUNACHALAM',
      initial: 'J',
      role: 'Full Stack Web Developer',
      department: 'Computer Science Student',
      tagline: 'Building digital experiences with code and creativity.',
      intro:
        "Hi! I'm an engineering student and aspiring web developer passionate about building modern, user-friendly websites and web applications. I enjoy exploring new technologies, learning through hands-on projects, and turning ideas into practical digital solutions. Currently, I'm improving my skills in web development while building projects that reflect my creativity and problem-solving abilities.",
      focus: 'Full Stack Web Development',
      institution: 'Rajalakshmi Engineering College - Chennai',
      profileImage: 'assets/profile-cutout.png',
    },
    about: {
      sectionTitle: 'Curiosity turned into craft.',
      items: [
        {
          id: 'about-1',
          title: 'My Journey',
          description:
            "My journey in tech started with curiosity about how websites and digital systems work. Over time, that curiosity turned into a passion for building websites and exploring technology. As a Computer Science student, I'm exploring web development, programming, and modern software engineering through hands-on projects and continuous learning. I believe the best way to grow is by building, experimenting, making mistakes, and learning from them. I'm still at the beginning of my journey, but I'm constantly pushing myself to learn new skills and turn ideas into reality.",
        },
        {
          id: 'about-2',
          title: 'Interests',
          description:
            "I'm passionate about technology, creativity, and continuous learning. I enjoy exploring web development, experimenting with AI-powered tools, understanding cybersecurity, and building projects that solve real-world problems. I'm also interested in UI/UX design, emerging technologies, and discovering new ways to turn ideas into digital experiences.",
        },
        {
          id: 'about-3',
          title: 'Currently Learning',
          description:
            "I'm continuously expanding my knowledge and developing my technical skills. Currently, I'm focusing on strengthening my programming fundamentals, exploring web development, understanding cybersecurity concepts, and learning how to build better projects using modern tools and technologies.",
        },
      ],
    },
    skills: {
      sectionTitle: 'Skills & Technologies',
      categories: [
        {
          id: 'skill-1',
          title: 'Frontend',
          items: [
            'HTML5 & Semantic Markup',
            'CSS3 / Flexbox / Grid',
            'JavaScript (ES6+)',
            'React.js',
            'Responsive UI / UX Design',
          ],
        },
        {
          id: 'skill-2',
          title: 'Backend',
          items: [
            'Node.js & Express.js',
            'Python',
            'RESTful APIs',
            'Authentication & Security',
            'Server-Side Validation',
          ],
        },
        {
          id: 'skill-3',
          title: 'Databases',
          items: [
            'MongoDB',
            'MySQL / PostgreSQL',
            'Firebase',
            'Schema Design & Queries',
          ],
        },
        {
          id: 'skill-4',
          title: 'Tools',
          items: [
            'Git & GitHub',
            'VS Code & DevTools',
            'Linux & CLI',
            'Figma & Prototyping',
            'Postman & API Testing',
          ],
        },
      ],
    },
    projects: [
      {
        id: 'proj-1',
        title: 'Sentinel — Web Header & Vulnerability Scanner',
        description:
          'A lightweight web application that inspects HTTP security headers, CSP policies, and SSL configurations to help developers harden their deployments.',
        tags: ['React', 'Node.js', 'Security'],
        github: 'https://github.com',
        live: '#contact',
        screenshot: '',
        mockupType: '1',
        mockupUrl: 'sentinel-scan.app',
      },
      {
        id: 'proj-2',
        title: 'ChainVote — Campus Club Voting Portal',
        description:
          'Transparent, tamper-evident voting and event registration prototype built for student organizations with clean UI, role-based access, and real-time tallies.',
        tags: ['HTML/CSS/JS', 'Express', 'MongoDB'],
        github: 'https://github.com',
        live: '#contact',
        screenshot: '',
        mockupType: '2',
        mockupUrl: 'chainvote.rec.edu',
      },
      {
        id: 'proj-3',
        title: 'DevFlow — Minimalist Developer Workspace',
        description:
          'A monochrome productivity dashboard for tracking coding sprints, study roadmaps, and project milestones with keyboard-first navigation and local persistence.',
        tags: ['JavaScript', 'REST API', 'PostgreSQL'],
        github: 'https://github.com',
        live: '#contact',
        screenshot: '',
        mockupType: '3',
        mockupUrl: 'devflow-tasks.io',
      },
      {
        id: 'proj-4',
        title: 'CodePulse — AI Snippet & Doc Explainer',
        description:
          'Interactive developer tool that summarizes complex code blocks, generates clean documentation, and highlights potential edge cases in real time.',
        tags: ['Python', 'FastAPI', 'React'],
        github: 'https://github.com',
        live: '#contact',
        screenshot: '',
        mockupType: '2',
        mockupUrl: 'codepulse-ai.dev',
      },
      {
        id: 'proj-5',
        title: 'VaultAuth — Role-Based Auth Starter Kit',
        description:
          'Reusable authentication boilerplate featuring hashed sessions, refresh token rotation, rate limiting, and clean login/signup flows.',
        tags: ['Node.js', 'JWT', 'MongoDB'],
        github: 'https://github.com',
        live: '#contact',
        screenshot: '',
        mockupType: '1',
        mockupUrl: 'vaultauth.app',
      },
      {
        id: 'proj-6',
        title: 'CampusConnect — Event & Club Hub',
        description:
          'Centralized portal for student clubs to publish workshops, share announcements, and manage RSVPs with real-time updates.',
        tags: ['HTML/CSS', 'Firebase', 'JavaScript'],
        github: 'https://github.com',
        live: '#contact',
        screenshot: '',
        mockupType: '3',
        mockupUrl: 'campus-connect.rec',
      },
    ],
    experience: [
      {
        id: 'exp-1',
        tag: 'EDUCATION',
        period: 'Present',
        title: 'Rajalakshmi Engineering College - Chennai',
        role: 'B.E. — Computer Science',
        description:
          'Pursuing undergraduate engineering studies with a focus on computer science fundamentals, full-stack web development, data structures, and modern software systems.',
      },
      {
        id: 'exp-2',
        tag: 'CLUB & COMMUNITY',
        period: 'Active Member',
        title: 'Blockchain Innovation Club',
        role: 'Member & Tech Enthusiast',
        description:
          'Collaborating with peers on decentralized technologies, web3 concepts, technical workshops, and hands-on coding sessions.',
      },
      {
        id: 'exp-3',
        tag: 'INTERNSHIPS',
        period: 'Open to Opportunities',
        title: 'Full Stack Web Development Internships',
        role: 'Aspiring Full Stack Intern',
        description:
          'Actively seeking internship opportunities to apply full-stack web development and problem-solving skills in real-world engineering teams.',
      },
      {
        id: 'exp-4',
        tag: 'CERTIFICATIONS & ACTIVITIES',
        period: 'Ongoing',
        title: 'Continuous Learning & Hackathons',
        role: 'Certifications, Coding Contests & Workshops',
        description:
          'Building a strong foundation through web development certifications, algorithmic problem solving, campus hackathons, and UI/UX prototyping challenges.',
      },
    ],
    certifications: [
      {
        id: 'cert-1',
        spineTitle: 'Full Stack Web Dev',
        title: 'Full Stack Web Development',
        issuer: 'Modern Web Bootcamp',
        date: '2025',
        credId: 'CERT-FSWD-01',
        tag: 'CERT',
        color: 'black',
        tall: false,
        description:
          'Completed intensive hands-on training covering semantic HTML5, responsive CSS3 Grid/Flexbox, modern JavaScript (ES6+), React.js, Node.js, Express, and database integration.',
        image: '',
      },
      {
        id: 'cert-2',
        spineTitle: 'JS Algorithms & DSA',
        title: 'JavaScript Algorithms & Data Structures',
        issuer: 'freeCodeCamp / Coding Track',
        date: '2025',
        credId: 'CERT-JSAD-02',
        tag: 'CERT',
        color: 'black',
        tall: true,
        description:
          'Mastered core algorithmic problem-solving, recursion, object-oriented & functional programming patterns, and time/space complexity analysis using JavaScript.',
        image: '',
      },
      {
        id: 'cert-3',
        spineTitle: 'Blockchain Club',
        title: 'Blockchain Innovation Club — Active Contributor',
        issuer: 'Rajalakshmi Engineering College - Chennai',
        date: '2025',
        credId: 'ACH-BIC-03',
        tag: 'CLUB',
        color: 'white',
        tall: false,
        description:
          'Recognized for active participation in technical workshops, peer coding sessions, and collaborative prototyping on decentralized web concepts at the Blockchain Innovation Club.',
        image: '',
      },
      {
        id: 'cert-4',
        spineTitle: 'Python & Backend',
        title: 'Python Programming & Backend Foundations',
        issuer: 'Technical Certification',
        date: '2024',
        credId: 'CERT-PY-04',
        tag: 'CERT',
        color: 'black',
        tall: false,
        description:
          'Built foundational proficiency in Python scripting, REST API development, data handling, and automated problem-solving workflows.',
        image: '',
      },
      {
        id: 'cert-5',
        spineTitle: 'UI/UX Prototyping',
        title: 'UI/UX Design & Prototyping',
        issuer: 'Design & Frontend Workshop',
        date: '2025',
        credId: 'CERT-UIUX-05',
        tag: 'CERT',
        color: 'black',
        tall: true,
        description:
          'Trained in visual hierarchy, wireframe-to-prototype workflows in Figma, accessibility standards, and designing high-contrast responsive interfaces.',
        image: '',
      },
      {
        id: 'cert-6',
        spineTitle: 'Hackathon Sprint',
        title: 'Campus Hackathon & Coding Sprint Finalist',
        issuer: 'Inter-College Tech Event',
        date: '2025',
        credId: 'ACH-HACK-06',
        tag: 'AWARD',
        color: 'white',
        tall: false,
        description:
          'Collaborated in a 24-hour engineering sprint to design, build, and pitch a working full-stack web prototype solving campus productivity challenges.',
        image: '',
      },
    ],
    contact: {
      sectionTitle: "Let's build something together.",
      statement:
        "Have a website idea, a business that needs an online presence, or a project you'd like to build? I'm always excited to turn ideas into modern, functional, and user-friendly digital experiences. Whether you're starting something new, improving an existing website, or looking for someone to collaborate with, let's discuss how I can help.",
      email: 'arunachalam.dev@example.com',
      linkedin: 'https://linkedin.com',
      github: 'https://github.com',
      leetcode: 'https://leetcode.com',
      instagram: 'https://instagram.com',
    },
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getData() {
    try {
      const raw = localStorage.getItem(DATA_KEY);
      if (!raw) return deepClone(DEFAULT_DATA);
      const parsed = JSON.parse(raw);
      return {
        ...deepClone(DEFAULT_DATA),
        ...parsed,
        hero: { ...DEFAULT_DATA.hero, ...(parsed.hero || {}) },
        about: { ...DEFAULT_DATA.about, ...(parsed.about || {}) },
        skills: { ...DEFAULT_DATA.skills, ...(parsed.skills || {}) },
        contact: { ...DEFAULT_DATA.contact, ...(parsed.contact || {}) },
      };
    } catch {
      return deepClone(DEFAULT_DATA);
    }
  }

  function saveData(data) {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(data));
    } catch {
      // Ignore localStorage quota errors when backend MySQL stores the payload
    }
  }

  function resetData() {
    localStorage.removeItem(DATA_KEY);
    return deepClone(DEFAULT_DATA);
  }

  function getMessages() {
    try {
      const raw = localStorage.getItem(MESSAGES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function addMessage({ name, email, subject, message }) {
    const messages = getMessages();
    const entry = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      email,
      subject,
      message,
      createdAt: new Date().toISOString(),
      read: false,
    };
    messages.unshift(entry);
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
    return entry;
  }

  function markMessageRead(id, read = true) {
    const messages = getMessages().map((m) => (m.id === id ? { ...m, read } : m));
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
    return messages;
  }

  function deleteMessage(id) {
    const messages = getMessages().filter((m) => m.id !== id);
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
    return messages;
  }

  function getAdminCreds() {
    const defaults = {
      username: 'admin',
      password: 'password123',
      googleEmail: 'arunachalam.dev@example.com',
      googleClientId: '682256783245-329sju1uoqes62looa5j525gbt3j4b71.apps.googleusercontent.com',
    };
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (!raw) return defaults;
      return { ...defaults, ...JSON.parse(raw) };
    } catch {
      return defaults;
    }
  }

  function saveAdminCreds(username, password) {
    const current = getAdminCreds();
    localStorage.setItem(AUTH_KEY, JSON.stringify({ ...current, username, password }));
  }

  function saveGoogleConfig(googleEmail, googleClientId) {
    const current = getAdminCreds();
    localStorage.setItem(
      AUTH_KEY,
      JSON.stringify({ ...current, googleEmail, googleClientId })
    );
  }

  function getToken() {
    return sessionStorage.getItem(TOKEN_KEY) || '';
  }

  function setToken(token) {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  }

  async function apiFetch(path, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    if (!res.ok) {
      throw new Error((json && json.error) || `HTTP ${res.status}`);
    }
    return json;
  }

  function mergeWithDefaults(parsed) {
    if (!parsed) return deepClone(DEFAULT_DATA);
    return {
      ...deepClone(DEFAULT_DATA),
      ...parsed,
      hero: { ...DEFAULT_DATA.hero, ...(parsed.hero || {}) },
      about: { ...DEFAULT_DATA.about, ...(parsed.about || {}) },
      skills: { ...DEFAULT_DATA.skills, ...(parsed.skills || {}) },
      contact: { ...DEFAULT_DATA.contact, ...(parsed.contact || {}) },
    };
  }

  async function fetchData() {
    try {
      const remote = await apiFetch('/portfolio', { method: 'GET' });
      const merged = mergeWithDefaults(remote);
      saveData(merged);
      return merged;
    } catch {
      return getData();
    }
  }

  async function saveDataRemote(data) {
    saveData(data);
    try {
      await apiFetch('/portfolio', { method: 'PUT', body: JSON.stringify(data) });
      return true;
    } catch {
      return false;
    }
  }

  async function resetDataRemote() {
    const def = resetData();
    try {
      await apiFetch('/portfolio/reset', { method: 'POST' });
    } catch {
      // fallback local only
    }
    return def;
  }

  async function loginRemote(username, password) {
    try {
      const res = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      if (res && res.token) {
        setToken(res.token);
        return { ok: true, mode: 'api' };
      }
      return { ok: false, error: 'Invalid username or password.' };
    } catch (err) {
      if (err.message && err.message.includes('Invalid')) {
        return { ok: false, error: err.message };
      }
      const creds = getAdminCreds();
      if (username === creds.username && password === creds.password) {
        return { ok: true, mode: 'local' };
      }
      return { ok: false, error: 'Invalid username or password.' };
    }
  }

  async function googleLoginRemote(payload) {
    try {
      const res = await apiFetch('/auth/google', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (res && res.token) {
        setToken(res.token);
        return { ok: true, email: res.email || payload.email };
      }
      return { ok: false, error: 'Unauthorized email or password.' };
    } catch (err) {
      if (err.message && (err.message.includes('Unauthorized') || err.message.includes('Invalid'))) {
        return { ok: false, error: err.message };
      }
      const creds = getAdminCreds();
      const allowed = (creds.googleEmail || '').trim().toLowerCase();
      const email = (payload.email || '').trim().toLowerCase();
      const pass = payload.password || '';
      if (payload.idToken) {
        if (allowed && email === allowed) {
          return { ok: true, email: payload.email };
        }
        return { ok: false, error: `Access denied for ${payload.email}.` };
      }
      if (allowed && email === allowed && pass === creds.password) {
        return { ok: true, email: payload.email };
      }
      return { ok: false, error: 'Invalid email or password.' };
    }
  }

  async function fetchAuthSettingsRemote() {
    try {
      return await apiFetch('/auth/settings', { method: 'GET' });
    } catch {
      return getAdminCreds();
    }
  }

  async function saveCredsRemote(username, password) {
    saveAdminCreds(username, password);
    try {
      await apiFetch('/auth/credentials', {
        method: 'PUT',
        body: JSON.stringify({ username, password }),
      });
    } catch {
      // local fallback already saved
    }
  }

  async function saveGoogleConfigRemote(googleEmail, googleClientId) {
    saveGoogleConfig(googleEmail, googleClientId);
    try {
      await apiFetch('/auth/google-settings', {
        method: 'PUT',
        body: JSON.stringify({ googleEmail, googleClientId }),
      });
    } catch {
      // local fallback already saved
    }
  }

  async function addMessageRemote(msg) {
    addMessage(msg);
    try {
      await apiFetch('/messages', { method: 'POST', body: JSON.stringify(msg) });
    } catch {
      // local fallback already saved
    }
  }

  async function fetchMessagesRemote() {
    try {
      return await apiFetch('/messages', { method: 'GET' });
    } catch {
      return getMessages();
    }
  }

  async function markMessageReadRemote(id, read = true) {
    markMessageRead(id, read);
    try {
      await apiFetch(`/messages/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ read }),
      });
    } catch {
      // local fallback already saved
    }
  }

  async function deleteMessageRemote(id) {
    deleteMessage(id);
    try {
      await apiFetch(`/messages/${encodeURIComponent(id)}`, { method: 'DELETE' });
    } catch {
      // local fallback already saved
    }
  }

  window.PortfolioStore = {
    DEFAULT_DATA,
    getData,
    saveData,
    resetData,
    fetchData,
    saveDataRemote,
    resetDataRemote,
    getMessages,
    addMessage,
    addMessageRemote,
    fetchMessagesRemote,
    markMessageRead,
    markMessageReadRemote,
    deleteMessage,
    deleteMessageRemote,
    getAdminCreds,
    saveAdminCreds,
    saveGoogleConfig,
    loginRemote,
    googleLoginRemote,
    fetchAuthSettingsRemote,
    saveCredsRemote,
    saveGoogleConfigRemote,
    getToken,
    setToken,
  };
})();
