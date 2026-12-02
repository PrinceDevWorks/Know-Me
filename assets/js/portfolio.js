(() => {
  // 1. Mobile Nav Toggle
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Interactive Terminal
  const terminalOutput = document.getElementById('terminal-output');
  const terminalInput = document.getElementById('terminal-input');
  const chipButtons = document.querySelectorAll('.chip-btn');

  const COMMANDS = {
    help: [
      'Available commands:',
      '  whoami      - Role & engineering focus',
      '  experience  - Telaverge R&D career timeline',
      '  vision-ai   - Enterprise Vision AI & GenAI workflow',
      '  telecom     - 4G Diameter & K8s/Docker stack',
      '  projects    - Pocket NAS, NIDS, NextWatch, ViTA',
      '  skills      - Core languages, cloud & observability tools',
      '  awards      - Publications, hackathons & leadership',
      '  contact     - Email, LinkedIn & GitHub',
      '  clear       - Clear terminal screen',
    ],
    whoami: [
      'Prince Gupta — Software Engineer – R&D @ Telaverge Communications',
      'Location : Bengaluru, Karnataka, India (Hybrid)',
      'Degree   : B.E. Cyber Security, Presidency University (CGPA 7.39)',
      'Focus    : Vision AI & GenAI Automation | 4G Telecom Core | Systems',
    ],
    experience: [
      '[Sep 2025 – Present] Software Engineer – R&D (Full-time)',
      '  • GenAI skills, agentic workflows & prompts for TextOCR, Barcode,',
      '    PPOD & Product Recognition (Enterprise Vision AI Client)',
      '  • Robot Framework + Python E2E automation across multiple devices',
      '  • Inference/loading telemetry via ELK Stack + Kibana dashboards',
      '  • On-demand large dataset orchestration using In-House NAS',
      '',
      '[Dec 2024 – Aug 2025] Software Engineer – R&D (Internship)',
      '  • 4G Diameter protocol Python tooling, simulation & packet analysis',
      '  • Docker + Kubernetes (K8s) containerized testbeds & CI/CD on Linux',
      '  • Wireshark traffic capture & Diameter signaling debugging',
    ],
    'vision-ai': [
      'Pipeline :: Enterprise Vision AI & GenAI Engineering',
      '  Models   : TextOCR | Barcode Finder | PPOD | Product Recognition',
      '  GenAI    : Agentic workflows, prompt pipelines & skill evaluation',
      '  Testing  : Robot Framework + Python multi-device regression suites',
      '  Telemetry: Inference & load latency -> ELK Stack -> Kibana',
      '  Storage  : In-House NAS for on-demand large test datasets',
    ],
    telecom: [
      'Pipeline :: 4G/LTE Diameter & Cloud-Native Testbeds',
      '  Protocol : 4G Diameter signaling, simulation & log decoding',
      '  Analysis : Wireshark packet inspection & protocol debugging',
      '  Infra    : Docker + Kubernetes (K8s) microservices on Linux',
      '  Delivery : Automated CI/CD regression suites for LTE core nodes',
    ],
    projects: [
      '1. Pocket NAS (Ongoing) — C++20 agent + Python FastAPI + AES-GCM-256',
      '2. High-Performance NIDS — Snort + Rust (pcap) + Python/Scapy + Tkinter',
      '3. NextWatch — TypeScript + React + Vite + Cloud Firestore + TMDB API',
      '4. ViTA — Real-time ASL-to-speech (TensorFlow, MediaPipe, OpenCV)',
    ],
    skills: [
      'Languages  : Python, C++, TypeScript, Java, SQL (MySQL)',
      'Frameworks : Robot Framework, FastAPI, React, Vite, TensorFlow',
      'AI/Vision  : GenAI Skills, Agentic Workflows, Prompt Eng, OpenCV',
      'Infra/Net  : Docker, Kubernetes (K8s), Linux, CI/CD, NAS, Wireshark',
      'Monitor/Sec: ELK Stack (Elasticsearch, Logstash, Kibana), Snort, AES-GCM',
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
      'Twitter  : @sky_goly',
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
    appendLine('Welcome to Prince Gupta\'s R&D Console. Type "help" or click a command below.', 'term-highlight');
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

  // 3. Experience Pipeline Switcher
  const pipelineTabs = document.querySelectorAll('[data-pipeline]');
  const pipelineContainer = document.getElementById('pipeline-steps');

  const PIPELINES = {
    vision: [
      {
        num: '01',
        title: 'GenAI Skills & Prompt Pipelines',
        desc: 'Develop and evaluate agentic workflows for TextOCR, Barcode Finder, PPOD & Product Recognition.',
      },
      {
        num: '02',
        title: 'On-Demand NAS Dataset Sync',
        desc: 'Retrieve large-scale evaluation datasets across multiple target devices from In-House NAS.',
      },
      {
        num: '03',
        title: 'Robot Framework + Python Suites',
        desc: 'Execute automated E2E & regression tests validating accuracy, latency, and edge cases.',
      },
      {
        num: '04',
        title: 'ELK Stack & Kibana Telemetry',
        desc: 'Stream model inference & loading times into Elasticsearch for Kibana trend dashboards.',
      },
    ],
    telecom: [
      {
        num: '01',
        title: '4G Diameter Protocol Tooling',
        desc: 'Build Python scripts for Diameter message simulation, log parsing, and protocol validation.',
      },
      {
        num: '02',
        title: 'Docker & Kubernetes Testbeds',
        desc: 'Containerize and orchestrate LTE core network nodes & test microservices on Linux.',
      },
      {
        num: '03',
        title: 'Wireshark Packet Inspection',
        desc: 'Capture and trace live Diameter signaling flows to isolate protocol compliance defects.',
      },
      {
        num: '04',
        title: 'Automated CI/CD Regression',
        desc: 'Run repeatable automated test pipelines across 4G/LTE core network builds.',
      },
    ],
  };

  function renderPipeline(key) {
    if (!pipelineContainer || !PIPELINES[key]) return;
    pipelineContainer.innerHTML = PIPELINES[key]
      .map(
        (step) => `
        <div class="pipeline-step">
          <div class="step-num">${step.num}</div>
          <div>
            <div class="step-title">${step.title}</div>
            <div class="step-desc">${step.desc}</div>
          </div>
        </div>`
      )
      .join('');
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
  }

  // 4. Project Category Filter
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

  // 5. ViTA Video Modal
  const videoModal = document.getElementById('video-modal');
  const openVideoBtn = document.getElementById('open-vita-video');
  const closeVideoBtn = document.getElementById('close-vita-video');
  const videoContainer = document.getElementById('vita-iframe-container');
  const VITA_EMBED_URL = 'https://www.youtube.com/embed/fBiR7p3Lh0E?autoplay=1&rel=0';

  function closeModal() {
    if (!videoModal) return;
    videoModal.classList.remove('open');
    videoModal.setAttribute('aria-hidden', 'true');
    if (videoContainer) videoContainer.innerHTML = '';
  }

  if (openVideoBtn && videoModal && videoContainer) {
    openVideoBtn.addEventListener('click', () => {
      videoContainer.innerHTML = `<iframe src="${VITA_EMBED_URL}" title="ViTA ASL Translation Demo" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
      videoModal.classList.add('open');
      videoModal.setAttribute('aria-hidden', 'false');
    });

    closeVideoBtn?.addEventListener('click', closeModal);
    videoModal.addEventListener('click', (e) => {
      if (e.target === videoModal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && videoModal.classList.contains('open')) closeModal();
    });
  }

  // 6. Copy Email with Feedback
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

  // 7. Scroll Reveal & Active Nav Highlight
  const reveals = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  reveals.forEach((el) => observer.observe(el));

  const sections = document.querySelectorAll('main section[id]');
  const navAnchors = document.querySelectorAll('#nav-links a');
  window.addEventListener(
    'scroll',
    () => {
      let current = '';
      sections.forEach((sec) => {
        if (window.scrollY >= sec.offsetTop - 130) {
          current = sec.id;
        }
      });
      navAnchors.forEach((a) => {
        a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
      });
    },
    { passive: true }
  );
})();
