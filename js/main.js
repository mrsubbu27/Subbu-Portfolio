/* ============================================================
   SUBBU PORTFOLIO — Interactive Logic & Dynamic JSON Rendering
   ============================================================ */

const ICONS = {
  cap: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
  trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M6 9H4a2 2 0 0 1-2-2V5h4M18 9h2a2 2 0 0 0 2-2V5h-4"/><path d="M6 5h12v4a6 6 0 0 1-12 0V5Z"/><path d="M12 15v4M8 21h8"/></svg>`,
  sparkles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/></svg>`
};

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(url) {
  if (!url) return "";
  try {
    const parsed = new URL(url, window.location.href);
    return ["http:", "https:", "mailto:"].includes(parsed.protocol) ? parsed.href : "";
  } catch {
    return "";
  }
}

let PORTFOLIO_DATA = null;

// ---------- Brief Intro Splash ----------
function initSplash() {
  const splash = document.getElementById("splash");
  if (!splash) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    splash.remove();
    return;
  }
  setTimeout(() => {
    splash.classList.add("done");
    setTimeout(() => splash.remove(), 450);
  }, 650);
}

// ---------- Navbar Scroll, Active Spy (all 8 sections) & Mobile Drawer ----------
function initNavigation() {
  const header = document.getElementById("site-header");
  const toggle = document.getElementById("menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  const onScroll = () => {
    if (header) header.classList.toggle("scrolled", window.scrollY > 56);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if (toggle && drawer) {
    const closeDrawer = () => {
      drawer.classList.remove("open");
      toggle.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      drawer.setAttribute("aria-hidden", "true");
    };

    toggle.addEventListener("click", () => {
      const open = !drawer.classList.contains("open");
      drawer.classList.toggle("open", open);
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      drawer.setAttribute("aria-hidden", String(!open));
    });

    drawer.querySelectorAll("a").forEach(link => link.addEventListener("click", closeDrawer));
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") closeDrawer();
    });
  }

  const sectionIds = ["home", "about", "skills", "projects", "training", "achievements", "education", "contact"];
  const updateActiveNav = () => {
    const marker = window.scrollY + window.innerHeight * 0.35;
    let current = "home";
    sectionIds.forEach(id => {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= marker) current = id;
    });
    if (window.scrollY < 120) current = "home";
    navLinks.forEach(link => {
      link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
    });
  };
  updateActiveNav();
  window.addEventListener("scroll", updateActiveNav, { passive: true });
}

// ---------- Scroll Progress Bar ----------
function initScrollProgress() {
  const bar = document.getElementById("scroll-progress");
  if (!bar) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    bar.style.width = `${pct.toFixed(2)}%`;
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
}

// ---------- Subtle Scroll Reveal ----------
function initReveals() {
  const reveals = document.querySelectorAll(".reveal");
  const groupSelectors = [
    ".skills-grid", ".process-grid", ".featured-stack", ".labs-grid",
    ".exp-grid", ".engagement-list", ".cert-grid", ".edu-grid"
  ];
  groupSelectors.forEach(sel => {
    document.querySelectorAll(sel).forEach(parent => {
      parent.querySelectorAll(".reveal").forEach((el, idx) => {
        el.style.setProperty("--reveal-delay", `${Math.min(idx * 55, 240)}ms`);
      });
    });
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  reveals.forEach(el => observer.observe(el));
}

// ---------- Subtle Interactive Depth (Hero Portrait, ID Card & Project Hover) ----------
function initHeroParallax() {
  if (window.matchMedia("(pointer: coarse)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const hero = document.getElementById("home");
  const motionEl = document.getElementById("hero-portrait-motion");
  if (!hero || !motionEl) return;

  let tx = 0, ty = 0, rx = 0, ry = 0;
  let cx = 0, cy = 0, crx = 0, cry = 0;
  let rafId = null;

  const animate = () => {
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    crx += (rx - crx) * 0.08;
    cry += (ry - cry) * 0.08;

    motionEl.style.transform =
      `translate3d(${cx.toFixed(2)}px, ${cy.toFixed(2)}px, 0) rotateY(${cry.toFixed(2)}deg) rotateX(${crx.toFixed(2)}deg)`;

    const settled =
      Math.abs(tx - cx) < 0.05 &&
      Math.abs(ty - cy) < 0.05 &&
      Math.abs(rx - crx) < 0.02 &&
      Math.abs(ry - cry) < 0.02;

    rafId = settled ? null : requestAnimationFrame(animate);
  };

  hero.addEventListener("mousemove", e => {
    const rect = hero.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    tx = nx * 12;
    ty = ny * 7;
    ry = nx * 4;
    rx = -ny * 3;
    if (!rafId) rafId = requestAnimationFrame(animate);
  });

  hero.addEventListener("mouseleave", () => {
    tx = 0; ty = 0; rx = 0; ry = 0;
    if (!rafId) rafId = requestAnimationFrame(animate);
  });
}

function init3DEffects() {
  if (window.matchMedia("(pointer: coarse)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const idCard = document.querySelector(".id-card");
  if (idCard) {
    const maxTilt = Number(idCard.getAttribute("data-tilt")) || 10;
    idCard.addEventListener("mousemove", e => {
      const rect = idCard.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      idCard.style.transform = `rotateY(${((px - 0.5) * maxTilt * 2).toFixed(2)}deg) rotateX(${(-(py - 0.5) * maxTilt * 2).toFixed(2)}deg) scale(1.02)`;
      idCard.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      idCard.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    });
    idCard.addEventListener("mouseleave", () => {
      idCard.style.transform = "";
    });
  }

  // Subtle tilt + spotlight sheen on project & lab cards
  document.querySelectorAll(".project-card, .lab-card").forEach(card => {
    card.addEventListener("mousemove", e => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = -(py - 0.5) * 2.2;
      const ry = (px - 0.5) * 2.2;
      card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      card.style.transform = `translateY(-3px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

// ---------- Load & Render Portfolio Data ----------
async function loadData() {
  try {
    const res = await fetch("data/portfolio.json?v=12", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to load portfolio data.");
    const data = await res.json();
    PORTFOLIO_DATA = data;
    renderAll(data);
    initReveals();
    init3DEffects();
  } catch (err) {
    console.error("Portfolio data error:", err);
  }
}

function renderAll(data) {
  const p = data.profile || {};
  const s = data.social || {};
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val) el.textContent = val;
  };

  setText("nav-brand", p.nickname);
  setText("hero-greeting", p.greeting);
  setText("hero-fullname", p.name);
  setText("hero-headline", p.headline);
  setText("hero-tagline", p.tagline);
  setText("id-fullname", p.nickname);
  setText("footer-location", p.location);
  setText("footer-availability", p.availability);
  setText("footer-wordmark", p.wordmark || "subbu");

  const availEl = document.getElementById("hero-availability");
  if (availEl && p.availability) {
    availEl.innerHTML = `<i></i> ${esc(p.availability)}`;
  }

  if (data.idBadge) {
    setText("id-role", data.idBadge.role);
    setText("id-code", data.idBadge.code);
    setText("id-campus", data.idBadge.campus);
    setText("id-status", data.idBadge.status);
  }

  const heroPhoto = document.getElementById("hero-photo");
  if (heroPhoto && p.heroPhoto) heroPhoto.src = `${p.heroPhoto}?v=2`;
  const idPhoto = document.getElementById("id-photo");
  if (idPhoto && p.idPhoto) idPhoto.src = p.idPhoto;

  const audioEl = document.getElementById("intro-audio");
  if (audioEl && p.introAudio) audioEl.src = p.introAudio;

  // Social & Email links
  const email = p.email || "konathamsubbuyadav@gmail.com";
  ["rail-email", "footer-email", "direct-email-link"].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.href = `mailto:${email}`;
      if (id === "direct-email-link") el.textContent = email;
    }
  });
  ["rail-github", "footer-github"].forEach(id => {
    const el = document.getElementById(id);
    if (el && safeUrl(s.github)) el.href = safeUrl(s.github);
  });
  ["rail-linkedin", "footer-linkedin"].forEach(id => {
    const el = document.getElementById(id);
    if (el && safeUrl(s.linkedin)) el.href = safeUrl(s.linkedin);
  });

  // Hero Proof Strip
  const vStrip = document.getElementById("verified-strip");
  if (vStrip) {
    vStrip.innerHTML = (data.verifiedHighlights || []).map(item =>
      `<span class="verified-chip">✓ ${esc(item)}</span>`
    ).join("");
  }

  // About Paragraphs & Interests
  const aboutBox = document.getElementById("about-paragraphs");
  if (aboutBox) {
    aboutBox.innerHTML = (p.aboutParagraphs || []).map(line =>
      `<p>${esc(line)}</p>`
    ).join("");
  }

  const intBox = document.getElementById("interests-container");
  if (intBox) {
    intBox.innerHTML = (data.interests || []).map(item =>
      `<span class="interest-chip">${esc(item)}</span>`
    ).join("");
  }

  // Highlights (About)
  const hiBox = document.getElementById("highlights-container");
  if (hiBox) {
    hiBox.innerHTML = (data.highlights || []).map(h => `
      <div class="highlight-pill">
        <span class="highlight-icon" aria-hidden="true">${ICONS[h.icon] || ICONS.sparkles}</span>
        <div>
          <strong>${esc(h.label)}</strong>
          <span>${esc(h.sub)}</span>
        </div>
      </div>
    `).join("");
  }

  // Skills — 3 Honest Categories (NO artificial percentages)
  const skillsBox = document.getElementById("skills-container");
  if (skillsBox) {
    skillsBox.innerHTML = (data.skillGroups || []).map(g => `
      <article class="skill-card reveal">
        <div class="skill-card-head">
          <span class="skill-monogram" aria-hidden="true">${esc(g.code || "SK")}</span>
          <div>
            <h3>${esc(g.category)}</h3>
            ${g.subtitle ? `<p class="skill-subtitle">${esc(g.subtitle)}</p>` : ""}
          </div>
        </div>
        <div class="skill-chips">
          ${(g.items || []).map(item => `<span class="skill-chip">${esc(item)}</span>`).join("")}
        </div>
      </article>
    `).join("");
  }

  // Process Cards
  const procBox = document.getElementById("process-container");
  if (procBox) {
    procBox.innerHTML = (data.process || []).map(step => `
      <article class="pin-card tone-${step.tone === "red" ? "red" : "light"} reveal">
        <span class="pin-dot" aria-hidden="true"></span>
        <p class="pin-step">${esc(step.step)}</p>
        <h3>${esc(step.title)}</h3>
        <p>${esc(step.description)}</p>
      </article>
    `).join("");
  }

  // Featured Projects (Structured Problem / Overview / Highlights / Contribution / Learning)
  const featBox = document.getElementById("featured-projects");
  if (featBox) {
    featBox.innerHTML = (data.featuredProjects || []).map(proj => {
      const isOngoing = /ongoing|planning|progress/i.test(proj.status || "");
      return `
        <article class="project-card reveal">
          <div class="project-top">
            <span class="project-badge">${esc(proj.badge)}</span>
            <span class="status-pill ${isOngoing ? "proj-status-ongoing" : ""}">${esc(proj.status)}</span>
          </div>
          <h3>${esc(proj.name)}</h3>
          <p class="project-summary">${esc(proj.overview)}</p>

          ${proj.metrics?.length ? `
            <div class="metric-row">
              ${proj.metrics.map(m => `<span class="metric-chip">${esc(m)}</span>`).join("")}
            </div>` : ""}

          <div class="project-details-grid">
            <div class="proj-detail">
              <h4>Problem Statement</h4>
              <p>${esc(proj.problem)}</p>
            </div>
            <div class="proj-detail">
              <h4>Key Highlights</h4>
              <ul>
                ${(proj.highlights || []).map(h => `<li>${esc(h)}</li>`).join("")}
              </ul>
            </div>
            <div class="proj-detail">
              <h4>My Contribution</h4>
              <p>${esc(proj.contribution)}</p>
            </div>
            <div class="proj-detail">
              <h4>Key Learning Outcomes</h4>
              <p>${esc(proj.learningOutcomes)}</p>
            </div>
          </div>

          <div class="tag-row">
            ${(proj.technologies || []).map(t => `<span class="tech-tag">${esc(t)}</span>`).join("")}
          </div>

          <div class="project-actions">
            ${safeUrl(proj.github) ? `<a href="${esc(safeUrl(proj.github))}" target="_blank" rel="noopener noreferrer" class="btn btn-white">GitHub ↗</a>` : ""}
            ${safeUrl(proj.demo) ? `<a href="${esc(safeUrl(proj.demo))}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-light">Live Demo ↗</a>` : ""}
            ${!safeUrl(proj.github) && !safeUrl(proj.demo) ? `<span class="demo-note">Repository and demo will be linked as development progresses.</span>` : ""}
            ${proj.demoNote ? `<span class="demo-note">${esc(proj.demoNote)}</span>` : ""}
          </div>
        </article>
      `;
    }).join("");
  }

  // Additional Repositories & Practice
  const labsBox = document.getElementById("lab-projects");
  if (labsBox) {
    labsBox.innerHTML = (data.labProjects || []).map(item => `
      <article class="lab-card reveal">
        <div>
          <div class="lab-head">
            <span class="lab-cat">${esc(item.category)}</span>
            <span class="lab-status">${esc(item.status)}</span>
          </div>
          <h4>${esc(item.name)}</h4>
          <p>${esc(item.description)}</p>
        </div>
        <div class="lab-links-row">
          ${safeUrl(item.github) ? `<a class="lab-link" href="${esc(safeUrl(item.github))}" target="_blank" rel="noopener noreferrer">GitHub →</a>` : ""}
          ${safeUrl(item.demo) ? `<a class="lab-link" href="${esc(safeUrl(item.demo))}" target="_blank" rel="noopener noreferrer">Live Demo ↗</a>` : ""}
        </div>
      </article>
    `).join("");
  }

  // Primary Technical Training (Calibo AI Academy Trainee)
  const ptBox = document.getElementById("primary-training");
  if (ptBox && data.primaryTraining) {
    const t = data.primaryTraining;
    ptBox.innerHTML = `
      <span class="exp-type">${esc(t.badge)}</span>
      <h3>${esc(t.title)}</h3>
      <p class="exp-org">${esc(t.organization)}</p>
      <p class="exp-desc">${esc(t.description)}</p>
      <div class="exp-tags">
        ${(t.areas || []).map(a => `<span class="exp-tag">${esc(a)}</span>`).join("")}
      </div>
    `;
  }

  // Verified Virtual Internships
  const viBox = document.getElementById("virtual-internships");
  if (viBox) {
    viBox.innerHTML = (data.virtualInternships || []).map(item => `
      <article class="exp-card reveal">
        <div>
          <span class="exp-type">${esc(item.type)}</span>
          <h3>${esc(item.title)}</h3>
          <p class="exp-org">${esc(item.organization)}</p>
          <p class="exp-desc">${esc(item.description)}</p>
        </div>
        <div>
          <div class="exp-tags">
            ${(item.skills || []).map(sk => `<span class="exp-tag">${esc(sk)}</span>`).join("")}
          </div>
          ${safeUrl(item.credentialUrl) ? `<a class="exp-verify-link" href="${esc(safeUrl(item.credentialUrl))}" target="_blank" rel="noopener noreferrer">Verify Certificate ↗</a>` : ""}
        </div>
      </article>
    `).join("");
  }

  // Achievements
  const achBox = document.getElementById("achievements-container");
  if (achBox) {
    achBox.innerHTML = (data.achievements || []).map(item => `
      <article class="eng-row reveal">
        <span class="eng-badge">${esc(item.role)}</span>
        <div>
          <h3>${esc(item.title)}</h3>
          <p class="eng-org">${esc(item.org)}</p>
          <p>${esc(item.description)}</p>
        </div>
      </article>
    `).join("");
  }

  // Certifications
  const certBox = document.getElementById("certifications-container");
  if (certBox) {
    certBox.innerHTML = (data.certifications || []).map(cert => `
      <article class="cert-card reveal">
        <span class="cert-issuer">${esc(cert.issuer)}</span>
        <h3>${esc(cert.name)}</h3>
        <div class="cert-footer">
          ${cert.badge ? `<span class="cert-badge">${esc(cert.badge)}</span>` : ""}
          ${safeUrl(cert.credentialUrl) ? `<a class="cert-verify" href="${esc(safeUrl(cert.credentialUrl))}" target="_blank" rel="noopener noreferrer">Verify Credential ↗</a>` : `<span class="demo-note">Certificate link pending</span>`}
        </div>
      </article>
    `).join("");
  }

  // Education
  const eduBox = document.getElementById("education-container");
  if (eduBox) {
    eduBox.innerHTML = (data.education || []).map(ed => `
      <article class="edu-card reveal">
        <span class="edu-duration">${esc(ed.duration)}</span>
        <h4>${esc(ed.degree)}</h4>
        <p>${esc(ed.institution)}</p>
        <p>${esc(ed.location)}</p>
        <span class="edu-score">${esc(ed.score)}</span>
        ${ed.note ? `<p class="edu-note">${esc(ed.note)}</p>` : ""}
      </article>
    `).join("");
  }
}

// ---------- Voice Intro Player (MP3 + progress ring + Web Speech fallback) ----------
function initVoiceIntro() {
  const btn = document.getElementById("voice-btn");
  const audio = document.getElementById("intro-audio");
  const icon = document.getElementById("voice-icon");
  const label = document.getElementById("voice-label");
  const stage = document.getElementById("hero-stage");
  const progressBar = document.getElementById("voice-progress-bar");
  const circumference = 289;
  if (!btn) return;

  const setIdle = () => {
    btn.classList.remove("playing");
    stage?.classList.remove("is-speaking");
    btn.setAttribute("aria-label", "Play voice introduction");
    if (icon) icon.textContent = "▶";
    if (label) label.textContent = "PLAY INTRO";
    if (progressBar) progressBar.style.strokeDashoffset = String(circumference);
  };

  const setPlaying = () => {
    btn.classList.add("playing");
    stage?.classList.add("is-speaking");
    btn.setAttribute("aria-label", "Pause voice introduction");
    if (icon) icon.textContent = "❚❚";
    if (label) label.textContent = "PLAYING";
  };

  const speakFallback = () => {
    if (!("speechSynthesis" in window)) {
      if (label) label.textContent = "NO AUDIO";
      return;
    }
    const text = PORTFOLIO_DATA?.profile?.introSpeech ||
      "Hi, I'm Subbu — an aspiring AI Engineer learning and building with Python, SQL, Machine Learning, and Generative AI.";
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.98;
    u.onstart = setPlaying;
    u.onend = setIdle;
    u.onerror = setIdle;
    window.speechSynthesis.speak(u);
  };

  btn.addEventListener("click", () => {
    if ("speechSynthesis" in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      setIdle();
      return;
    }
    if (audio && !audio.paused) {
      audio.pause();
      setIdle();
      return;
    }
    if (audio) {
      audio.play().then(setPlaying).catch(speakFallback);
    } else {
      speakFallback();
    }
  });

  if (audio) {
    audio.addEventListener("timeupdate", () => {
      if (!progressBar || !audio.duration) return;
      const pct = Math.min(1, audio.currentTime / audio.duration);
      progressBar.style.strokeDashoffset = String(circumference * (1 - pct));
    });
    audio.addEventListener("ended", setIdle);
  }
}

// ---------- Copy Email & Honest Contact Form (NO fake success message) ----------
function initContact() {
  const copyBtn = document.getElementById("copy-email-btn");
  const copyText = document.getElementById("copy-email-text");
  const form = document.getElementById("contact-form");
  const submitBtn = document.getElementById("submit-btn");
  const hint = document.getElementById("form-hint");
  const notice = document.getElementById("form-notice");

  const getEmail = () => PORTFOLIO_DATA?.profile?.email || "konathamsubbuyadav@gmail.com";

  if (copyBtn && copyText) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(getEmail());
        copyText.textContent = "Copied ✓";
        setTimeout(() => (copyText.textContent = "Copy Email"), 2000);
      } catch {
        copyText.textContent = getEmail();
      }
    });
  }

  if (form && submitBtn) {
    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const fd = new FormData(form);
      const name = `${fd.get("firstName") || ""} ${fd.get("lastName") || ""}`.trim();
      const email = String(fd.get("email") || "").trim();
      const message = String(fd.get("message") || "").trim();
      const endpoint = PORTFOLIO_DATA?.formEndpoint || "";

      if (endpoint) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({ name, email, message })
          });
          if (!res.ok) throw new Error("Submit failed");
          form.reset();
          if (hint) hint.textContent = "Message submitted via the configured form service.";
          submitBtn.textContent = "Sent";
        } catch {
          if (hint) hint.textContent = `Direct form submission failed — please email ${getEmail()}.`;
          submitBtn.textContent = "Open Email Draft →";
        } finally {
          submitBtn.disabled = false;
        }
        return;
      }

      // Honest zero-backend behavior: open mailto draft (never pretend message was delivered)
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Hi Subbu,\n\n${message}\n\n— ${name} (${email})`);
      window.location.href = `mailto:${getEmail()}?subject=${subject}&body=${body}`;
      if (notice) {
        notice.textContent = "Your email app was prompted with a pre-filled draft. Because no form backend is configured yet, nothing was sent directly from this page.";
      }
    });
  }
}

// ---------- Live IST Clock ----------
function initClock() {
  const el = document.getElementById("ist-clock");
  if (!el) return;
  const tick = () => {
    el.textContent = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    }).format(new Date()).toUpperCase();
  };
  tick();
  setInterval(tick, 30000);
}

// ---------- Boot ----------
initSplash();
initScrollProgress();
initNavigation();
initHeroParallax();
initVoiceIntro();
initContact();
initClock();
loadData();
