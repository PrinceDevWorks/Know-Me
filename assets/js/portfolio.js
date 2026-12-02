(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 0. Dynamic Duration Calculator (inclusive months, LinkedIn-style)
  function calcInclusiveMonths(startYm, endYm = null) {
    const [sy, sm] = startYm.split('-').map(Number);
    let ey, em;
    if (endYm) {
      [ey, em] = endYm.split('-').map(Number);
    } else {
      const now = new Date();
      ey = now.getFullYear();
      em = now.getMonth() + 1;
    }
    return Math.max(1, (ey - sy) * 12 + (em - sm) + 1);
  }

  function formatDuration(totalMonths) {
    const yrs = Math.floor(totalMonths / 12);
    const mos = totalMonths % 12;
    const parts = [];
    if (yrs > 0) parts.push(`${yrs} ${yrs === 1 ? 'yr' : 'yrs'}`);
    if (mos > 0) parts.push(`${mos} ${mos === 1 ? 'mo' : 'mos'}`);
    return parts.join(' ') || '1 mo';
  }

  function updateDynamicDurations() {
    document.querySelectorAll('[data-duration-start]').forEach((el) => {
      const start = el.dataset.durationStart;
      const end = el.dataset.durationEnd || null;
      const prefix = el.dataset.durationPrefix || '';
      const dur = formatDuration(calcInclusiveMonths(start, end));
      el.textContent = `${prefix}${dur}`;
    });
    const footerYear = document.getElementById('footer-year');
    if (footerYear) footerYear.textContent = String(new Date().getFullYear());
  }
  updateDynamicDurations();

  // 1. SPA View Router (Overview + Focused Section Views)
  const VIEWS = ['home', 'experience', 'projects', 'skills', 'education', 'contact'];
  const viewPanels = document.querySelectorAll('.view-panel[data-view]');
  const navLinks = document.querySelectorAll('[data-nav-view]');
  const navList = document.getElementById('nav-links');
  const menuToggle = document.getElementById('menu-toggle');
  const scrollProgress = document.getElementById('scroll-progress');

  function activateView(viewName, pushHash = true) {
    const target = VIEWS.includes(viewName) ? viewName : 'home';

    viewPanels.forEach((panel) => {
      panel.classList.toggle('active-view', panel.dataset.view === target);
    });

    navLinks.forEach((link) => {
      if (link.closest('#nav-links')) {
        link.classList.toggle('active', link.dataset.navView === target);
      }
    });

    if (navList && menuToggle) {
      navList.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }

    if (pushHash) {
      const nextHash = target === 'home' ? '#top' : `#${target}`;
      if (window.location.hash !== nextHash) {
        history.pushState(null, '', nextHash);
      }
    }

    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    updateScrollProgress();
  }

  navLinks.forEach((el) => {
    el.addEventListener('click', (e) => {
      const view = el.dataset.navView;
      if (view) {
        e.preventDefault();
        activateView(view, true);
      }
    });
  });

  function syncFromHash() {
    const raw = window.location.hash.replace('#', '').toLowerCase();
    const mapped = raw === 'credentials' ? 'education' : raw === 'top' || !raw ? 'home' : raw;
    activateView(VIEWS.includes(mapped) ? mapped : 'home', false);
  }
  window.addEventListener('hashchange', syncFromHash);
  syncFromHash();

  if (menuToggle && navList) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navList.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // 2. Scroll Progress Bar
  function updateScrollProgress() {
    if (!scrollProgress) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0;
    scrollProgress.style.width = `${pct}%`;
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  // 3. Expandable / Collapsible Cards (Experience, Education, Projects, Certifications)
  function toggleExpandable(card, forceState = null) {
    const trigger = card.querySelector('.expand-trigger');
    const cueText = card.querySelector('.cue-label');
    const isOpen = forceState !== null ? forceState : !card.classList.contains('is-open');
    card.classList.toggle('is-open', isOpen);
    if (trigger) trigger.setAttribute('aria-expanded', String(isOpen));
    if (cueText) {
      cueText.textContent = isOpen
        ? cueText.dataset.openLabel || 'Click to collapse'
        : cueText.dataset.closedLabel || 'Click to expand specifics';
    }
  }

  document.querySelectorAll('.expand-card').forEach((card) => {
    const trigger = card.querySelector('.expand-trigger');
    if (trigger) {
      trigger.addEventListener('click', () => toggleExpandable(card));
    }
  });

  document.querySelectorAll('[data-expand-group]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = btn.dataset.expandGroup;
      const mode = btn.dataset.expandMode === 'open';
      document.querySelectorAll(`.expand-card[data-group="${group}"]`).forEach((card) => {
        toggleExpandable(card, mode);
      });
    });
  });

  // 4. Interactive Particle / Packet-Mesh Background
  const canvas = document.getElementById('network-bg');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const mouse = { x: -9999, y: -9999 };
    const nodeCount = Math.min(50, Math.max(22, Math.floor((width * height) / 28000)));
    const nodes = Array.from({ length: nodeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.6 + 1.1,
    }));

    window.addEventListener('resize', () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      if (Math.abs(nextW - width) > 20 || Math.abs(nextH - height) > 120) {
        width = canvas.width = nextW;
        height = canvas.height = nextH;
      }
    });

    window.addEventListener(
      'mousemove',
      (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
      },
      { passive: true }
    );

    let rafId = null;
    function drawNetwork() {
      ctx.clearRect(0, 0, width, height);
      const maxDist = 140;

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        const dxM = mouse.x - a.x;
        const dyM = mouse.y - a.y;
        const distM = Math.hypot(dxM, dyM);
        if (distM < 160 && distM > 1) {
          a.x += (dxM / distM) * 0.25;
          a.y += (dyM / distM) * 0.25;
        }

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = distM < 160 ? 'rgba(56, 189, 248, 0.85)' : 'rgba(148, 163, 184, 0.42)';
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < maxDist) {
            const alpha = (1 - d / maxDist) * 0.2;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      if (!document.hidden) {
        rafId = requestAnimationFrame(drawNetwork);
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(drawNetwork);
      }
    });

    rafId = requestAnimationFrame(drawNetwork);
  }

  // 5. Cursor Spotlight Glow on Glass Cards
  document.querySelectorAll('.glass-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  // 6. Typewriter Specialty Role Subtitle
  const typedEl = document.getElementById('typed-role');
  if (typedEl) {
    const phrases = [
      '4G Diameter & Cloud Test Infrastructure',
      'Vision AI Automation & GenAI Skills',
      'Robot Framework & ELK Dashboards',
      'Backend Systems & Network Tooling',
    ];
    if (prefersReducedMotion) {
      typedEl.textContent = phrases[0];
    } else {
      let pIdx = 0;
      let charIdx = phrases[0].length;
      let deleting = true;

      function tickType() {
        const phrase = phrases[pIdx];
        if (deleting) {
          charIdx -= 1;
          typedEl.textContent = phrase.slice(0, charIdx);
          if (charIdx === 0) {
            deleting = false;
            pIdx = (pIdx + 1) % phrases.length;
            setTimeout(tickType, 320);
            return;
          }
          setTimeout(tickType, 26);
        } else {
          charIdx += 1;
          typedEl.textContent = phrase.slice(0, charIdx);
          if (charIdx === phrase.length) {
            deleting = true;
            setTimeout(tickType, 2100);
            return;
          }
          setTimeout(tickType, 44);
        }
      }
      setTimeout(tickType, 2200);
    }
  }

  // 7. Interactive Terminal
  const terminalOutput = document.getElementById('terminal-output');
  const terminalInput = document.getElementById('terminal-input');
  const chipButtons = document.querySelectorAll('.chip-btn');

  const totalExpStr = formatDuration(calcInclusiveMonths('2024-12'));
  const ftExpStr = formatDuration(calcInclusiveMonths('2025-09'));

  const COMMANDS = {
    help: [
      'Available commands:',
      '  whoami      - Role & background',
      '  experience  - Telaverge Communications timeline',
      '  vision-ai   - Vision AI & GenAI automation work',
      '  telecom     - 4G Diameter, Linux, Docker & K8s work',
      '  projects    - Pocket NAS, NIDS, NextWatch, ViTA',
      '  skills      - Languages, tools & infrastructure',
      '  education   - University, school & certifications',
      '  awards      - Publications, hackathons & leadership',
      '  contact     - Email, LinkedIn & GitHub',
      '  clear       - Clear terminal screen',
    ],
    whoami: [
      `Prince Gupta — Software Engineer – R&D @ Telaverge Communications (${totalExpStr})`,
      'Location : Bengaluru, Karnataka, India (Hybrid)',
      'Degree   : B.E. Cyber Security, Presidency University (CGPA 7.39)',
      'Focus    : Vision AI & GenAI | Test Automation | 4G Telecom | Backend Systems',
    ],
    experience: [
      `[Sep 2025 – Present · ${ftExpStr}] Software Engineer – R&D (Full-time)`,
      '  • GenAI skills & prompts for TextOCR, Barcode Finder, PPOD & Product Recognition',
      '  • Robot Framework + Python E2E automation across test devices',
      '  • Inference & loading time tracking with ELK Stack + Kibana dashboards',
      '  • On-demand test dataset storage/retrieval using an in-house NAS',
      '',
      '[Dec 2024 – Aug 2025 · 9 mos] Software Engineer – R&D (Internship)',
      '  • Python scripts for 4G Diameter testing, simulation & packet/log checks',
      '  • Containerized testbeds on Linux with Docker & Kubernetes (K8s)',
      '  • Wireshark packet capture & Diameter flow debugging',
    ],
    'vision-ai': [
      'Workstream :: Vision AI & GenAI Engineering',
      '  Models   : TextOCR | Barcode Finder | PPOD | Product Recognition',
      '  GenAI    : Skill & prompt development/evaluation',
      '  Testing  : Robot Framework + Python automated suites',
      '  Metrics  : Inference & load time logged to ELK Stack -> Kibana',
      '  Storage  : In-house NAS for on-demand large datasets across devices',
    ],
    telecom: [
      'Workstream :: 4G Diameter & Cloud Testbeds',
      '  Protocol : 4G Diameter signaling, simulation & log analysis',
      '  Debug    : Wireshark packet capture & trace inspection',
      '  Infra    : Docker + Kubernetes (K8s) on Linux',
      '  CI/CD    : Automated test runs for 4G/LTE core nodes',
    ],
    projects: [
      '1. Pocket NAS (Ongoing) — C++20 drive agent + FastAPI + AES-GCM WebCrypto',
      '2. High-Performance NIDS — Snort + Rust (pcap) + Python/Scapy + Tkinter',
      '3. NextWatch — TypeScript + React + Vite + Cloud Firestore + TMDB API',
      '4. ViTA — Real-time ASL-to-speech (TensorFlow, MediaPipe, OpenCV)',
    ],
    skills: [
      'Languages  : Python, C++, TypeScript, Java, SQL (MySQL), Rust',
      'Frameworks : Robot Framework, FastAPI, React, Vite, TensorFlow',
      'AI/Vision  : GenAI Skills, Prompt Engineering, OpenCV, MediaPipe',
      'Infra/Net  : Docker, Kubernetes (K8s), Linux, CI/CD, NAS, Wireshark',
      'Monitor/Sec: ELK Stack (Elasticsearch, Logstash, Kibana), Snort, AES-GCM',
    ],
    education: [
      'Presidency University, Bengaluru (Dec 2021 – Jun 2025)',
      '  B.E. in Cyber Security | CGPA: 7.39 / 10',
      'Whitefield Global Pre-University, Bengaluru (Jun 2019 – Jun 2021)',
      '  Senior Secondary | Percentage: 81.17%',
    ],
    awards: [
      '★ Best Paper Award — NSRTMSSF 2023 ("ViTA – Computer Vision")',
      '★ 2nd Place — Smart India Hackathon 2023 (Internal Level)',
      '★ Top 10 / 500 Teams — Innovative Projects Lead (Raspberry Pi/Python)',
      '★ Vice President, Build Club | Communication Head, IRDC',
    ],
    contact: [
      'Email    : work.princegupta@gmail.com',
      'LinkedIn : linkedin.com/in/prince-gupta-6aa623254',
      'GitHub   : github.com/PrinceDevWorks',
    ],
  };

  const history = [];
  let historyIndex = -1;

  function appendLine(text, className = '') {
    const div = document.createElement('div');
    div.className = `term-line ${className}`.trim();
    div.textContent = text;
    terminalOutput.appendChild(div);
  }

  function runCommand(rawCmd) {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;

    history.unshift(cmd);
    historyIndex = -1;

    const echo = document.createElement('div');
    echo.className = 'term-line';
    echo.innerHTML = `<span class="term-prompt">prince@rnd:~$</span> <span class="term-cmd"></span>`;
    echo.querySelector('.term-cmd').textContent = cmd;
    terminalOutput.appendChild(echo);

    if (cmd === 'clear') {
      terminalOutput.innerHTML = '';
      return;
    }

    if (COMMANDS[cmd]) {
      COMMANDS[cmd].forEach((line) => appendLine(line));
    } else {
      appendLine(`Command not found: "${cmd}". Type "help" for available commands.`, 'term-muted');
    }

    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  if (terminalOutput && terminalInput) {
    appendLine("Welcome to Prince Gupta's R&D Console. Type \"help\" or click a command below.", 'term-highlight');
    runCommand('whoami');

    terminalInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        runCommand(terminalInput.value);
        terminalInput.value = '';
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (historyIndex + 1 < history.length) {
          historyIndex += 1;
          terminalInput.value = history[historyIndex];
        }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (historyIndex > 0) {
          historyIndex -= 1;
          terminalInput.value = history[historyIndex];
        } else {
          historyIndex = -1;
          terminalInput.value = '';
        }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const partial = terminalInput.value.trim().toLowerCase();
        const match = Object.keys(COMMANDS).find((c) => c.startsWith(partial));
        if (match) terminalInput.value = match;
      }
    });

    chipButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        runCommand(btn.dataset.cmd || '');
        terminalInput.focus();
      });
    });
  }

  // 8. Experience Pipeline Switcher with Live Step Animation
  const pipelineTabs = document.querySelectorAll('[data-pipeline]');
  const pipelineContainer = document.getElementById('pipeline-steps');
  let activePipelineKey = 'vision';
  let activeStepIdx = 0;

  const PIPELINES = {
    vision: [
      {
        num: '01',
        title: 'GenAI Skills & Prompts',
        desc: 'Build and evaluate GenAI skills for TextOCR, Barcode Finder, PPOD & Product Recognition.',
      },
      {
        num: '02',
        title: 'On-Demand NAS Datasets',
        desc: 'Fetch large test image/video datasets across multiple devices from our in-house NAS.',
      },
      {
        num: '03',
        title: 'Robot Framework + Python',
        desc: 'Run automated end-to-end and regression suites to check outputs and edge cases.',
      },
      {
        num: '04',
        title: 'ELK Stack & Kibana',
        desc: 'Log model inference and loading times to Elasticsearch and track trends in Kibana.',
      },
    ],
    telecom: [
      {
        num: '01',
        title: '4G Diameter Scripts',
        desc: 'Write Python tools to simulate Diameter messages and parse protocol logs and packets.',
      },
      {
        num: '02',
        title: 'Docker & Kubernetes',
        desc: 'Containerize 4G/LTE core network testbeds and run them on Linux clusters.',
      },
      {
        num: '03',
        title: 'Wireshark Debugging',
        desc: 'Capture packet traces and inspect Diameter signaling flows to track down bugs.',
      },
      {
        num: '04',
        title: 'CI/CD Test Runs',
        desc: 'Automate regression test suites for 4G/LTE core network builds.',
      },
    ],
  };

  function highlightStep(idx) {
    activeStepIdx = idx;
    const stepEls = pipelineContainer?.querySelectorAll('.pipeline-step') || [];
    stepEls.forEach((el, i) => el.classList.toggle('active-step', i === idx));
  }

  function renderPipeline(key) {
    if (!pipelineContainer || !PIPELINES[key]) return;
    activePipelineKey = key;
    activeStepIdx = 0;
    pipelineContainer.innerHTML = PIPELINES[key]
      .map(
        (step, idx) => `
        <div class="pipeline-step ${idx === 0 ? 'active-step' : ''}" data-step-idx="${idx}">
          <div class="step-num">${step.num}</div>
          <div>
            <div class="step-title">${step.title}</div>
            <div class="step-desc">${step.desc}</div>
          </div>
        </div>`
      )
      .join('');

    pipelineContainer.querySelectorAll('.pipeline-step').forEach((el) => {
      el.addEventListener('click', () => {
        highlightStep(Number(el.dataset.stepIdx || 0));
      });
    });
  }

  if (pipelineTabs.length && pipelineContainer) {
    renderPipeline('vision');
    pipelineTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        pipelineTabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        renderPipeline(tab.dataset.pipeline);
      });
    });

    if (!prefersReducedMotion) {
      setInterval(() => {
        const steps = PIPELINES[activePipelineKey] || [];
        if (steps.length) {
          highlightStep((activeStepIdx + 1) % steps.length);
        }
      }, 2800);
    }
  }

  // 9. Project Category Filter
  const filterBtns = document.querySelectorAll('[data-filter]');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      projectCards.forEach((card) => {
        const categories = (card.dataset.category || '').split(' ');
        const match = filter === 'all' || categories.includes(filter);
        card.classList.toggle('hidden', !match);
      });
    });
  });

  // 10. ViTA Video Modal
  const videoModal = document.getElementById('video-modal');
  const openVideoBtns = document.querySelectorAll('[data-open-vita]');
  const closeVideoBtn = document.getElementById('close-vita-video');
  const videoContainer = document.getElementById('vita-iframe-container');
  const VITA_EMBED_URL = 'https://www.youtube.com/embed/fBiR7p3Lh0E?autoplay=1&rel=0';

  function openModal() {
    if (!videoModal || !videoContainer) return;
    videoContainer.innerHTML = `<iframe src="${VITA_EMBED_URL}" title="ViTA ASL Translation Demo" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
    videoModal.classList.add('open');
    videoModal.setAttribute('aria-hidden', 'false');
  }

  function closeModal() {
    if (!videoModal) return;
    videoModal.classList.remove('open');
    videoModal.setAttribute('aria-hidden', 'true');
    if (videoContainer) videoContainer.innerHTML = '';
  }

  openVideoBtns.forEach((btn) => btn.addEventListener('click', openModal));
  closeVideoBtn?.addEventListener('click', closeModal);
  videoModal?.addEventListener('click', (e) => {
    if (e.target === videoModal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && videoModal?.classList.contains('open')) closeModal();
  });

  // 11. Copy Email with Feedback
  const copyBtn = document.getElementById('copy-email-btn');
  const copyValueEl = document.getElementById('copy-email-value');
  if (copyBtn && copyValueEl) {
    copyBtn.addEventListener('click', async () => {
      const email = 'work.princegupta@gmail.com';
      try {
        await navigator.clipboard.writeText(email);
        copyValueEl.textContent = 'Copied to clipboard!';
        setTimeout(() => {
          copyValueEl.textContent = email;
        }, 2000);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }
})();
