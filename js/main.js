/* ============================================================
   SUBBU PORTFOLIO — Interactive Logic & Dynamic JSON Rendering
   ============================================================ */

const ICONS = {
  cap: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M22 10 12 5 2 10l10 5 10-5Z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
  trophy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M6 9H4a2 2 0 0 1-2-2V5h4M18 9h2a2 2 0 0 0 2-2V5h-4"/><path d="M6 5h12v4a6 6 0 0 1-12 0V5Z"/><path d="M12 15v4M8 21h8"/></svg>`,
  sparkles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/></svg>`,
  target: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>`,
  chart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/></svg>`,
  users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0"/><circle cx="17" cy="9" r="2.5"/><path d="M17.5 14a5.5 5.5 0 0 1 4.5 6"/></svg>`,
  bolt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20"><path d="M13 2 3 14h8l-1 8 10-12h-8l1-8Z"/></svg>`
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

// ---------- Splash Intro ----------
function initSplash() {
  const splash = document.getElementById("splash");
  if (!splash) return;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) {
    splash.remove();
    return;
  }
  setTimeout(() => {
    splash.classList.add("done");
    setTimeout(() => splash.remove(), 500);
  }, 850);
}

// ---------- Navbar Scroll, Active Spy & Mobile Drawer ----------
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

  // Highlight active section accurately based on scroll position
  const sectionIds = ["home", "about", "skills", "projects", "contact"];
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

// ---------- Subtle Mouse-Following Halo ----------
function initCursorHalo() {
  if (window.matchMedia("(pointer: coarse)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const halo = document.getElementById("cursor-halo");
  if (!halo) return;

  let tx = -100, ty = -100, cx = -100, cy = -100;
  let rafId = null;

  const tick = () => {
    cx += (tx - cx) * 0.16;
    cy += (ty - cy) * 0.16;
    halo.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) translate(-50%, -50%)`;
    if (Math.abs(tx - cx) > 0.2 || Math.abs(ty - cy) > 0.2) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  };

  window.addEventListener("mousemove", e => {
    tx = e.clientX;
    ty = e.clientY;
    halo.classList.add("visible");
    if (!rafId) rafId = requestAnimationFrame(tick);
  }, { passive: true });

  document.addEventListener("mouseleave", () => halo.classList.remove("visible"));

  const hoverSel = "a, button, .id-card, .pin-card, .project-card, .lab-card";
  document.addEventListener("mouseover", e => {
    if (e.target.closest(hoverSel)) halo.classList.add("hovering");
  });
  document.addEventListener("mouseout", e => {
    if (e.target.closest(hoverSel)) halo.classList.remove("hovering");
  });
}

// ---------- Scroll Reveal (with subtle stagger) ----------
function initReveals() {
  const reveals = document.querySelectorAll(".reveal");

  // Assign gentle stagger delays inside multi-card grids
  const groupSelectors = [
    ".skills-grid", ".process-grid", ".featured-stack", ".labs-grid",
    ".exp-grid", ".engagement-list", ".cert-grid", ".edu-grid", ".soft-grid"
  ];
  groupSelectors.forEach(sel => {
    document.querySelectorAll(sel).forEach(parent => {
      parent.querySelectorAll(".reveal").forEach((el, idx) => {
        el.style.setProperty("--reveal-delay", `${Math.min(idx * 70, 350)}ms`);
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
  }, { threshold: 0.1 });

  reveals.forEach(el => observer.observe(el));
}

// ---------- 3D Mouse Tilt on Hero Portrait, ID Card & Spotlight on Project Cards ----------
function initHeroParallax() {
  if (window.matchMedia("(pointer: coarse)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const hero = document.getElementById("home");
  const motionEl = document.getElementById("hero-portrait-motion");
  const glowEl = hero?.querySelector(".hero-glow");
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

    if (glowEl) {
      glowEl.style.transform = `translate3d(${(-cx * 1.6).toFixed(1)}px, ${(-cy * 1.4).toFixed(1)}px, 0)`;
    }

    const settled =
      Math.abs(tx - cx) < 0.05 &&
      Math.abs(ty - cy) < 0.05 &&
      Math.abs(rx - crx) < 0.02 &&
      Math.abs(ry - cry) < 0.02;

    if (!settled) {
      rafId = requestAnimationFrame(animate);
    } else {
      rafId = null;
    }
  };

  const kick = () => {
    if (!rafId) rafId = requestAnimationFrame(animate);
  };

  hero.addEventListener("mousemove", e => {
    const rect = hero.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    tx = nx * 18;
    ty = ny * 10;
    ry = nx * 6;
    rx = -ny * 4;
    kick();
  });

  hero.addEventListener("mouseleave", () => {
    tx = 0; ty = 0; rx = 0; ry = 0;
    kick();
  });
}

function init3DEffects() {
  if (window.matchMedia("(pointer: coarse)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Interactive 3D ID Card + Holographic Glare
  const idCard = document.querySelector(".id-card");
  if (idCard) {
    const maxTilt = Number(idCard.getAttribute("data-tilt")) || 14;
    idCard.addEventListener("mousemove", e => {
      const rect = idCard.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const x = px - 0.5;
      const y = py - 0.5;
      idCard.style.transform = `rotateY(${(x * maxTilt * 2).toFixed(2)}deg) rotateX(${(-y * maxTilt * 2).toFixed(2)}deg) scale(1.04)`;
      idCard.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      idCard.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    });
    idCard.addEventListener("mouseleave", () => {
      idCard.style.transform = "";
    });
  }

  // Interactive 3D Tilt + Spotlight on Project & Lab Cards
  document.querySelectorAll(".project-card, .lab-card").forEach(card => {
    const isFeatured = card.classList.contains("project-card");
    const tiltStrength = isFeatured ? 5 : 7;

    card.addEventListener("mousemove", e => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = -(py - 0.5) * tiltStrength;
      const ry = (px - 0.5) * tiltStrength;
      card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      card.style.transform = `translateY(-4px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  // Subtle magnetic pull on hero CTAs & Play Intro orb
  document.querySelectorAll(".hero-cta .btn, .voice-orb").forEach(btn => {
    btn.addEventListener("mousemove", e => {
      const rect = btn.getBoundingClientRect();
      const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
      const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 10;
      btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
}

// ---------- Load & Render Portfolio Data ----------
async function loadData() {
  try {
    const res = await fetch("data/portfolio.json?v=10", { cache: "no-store" });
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
  setText("hero-headline", p.headline);
  setText("hero-tagline", p.tagline);
  setText("about-lead", p.aboutLead);
  setText("about-body", p.about);
  setText("id-fullname", p.nickname);
  setText("footer-location", p.location);
  setText("footer-availability", p.availability);
  setText("footer-wordmark", p.wordmark || "subbu");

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

  // Resume link (only visible when provided so there's never a 404)
  const resumeLink = document.getElementById("resume-link");
  if (resumeLink && p.resume) {
    resumeLink.href = p.resume;
    resumeLink.classList.remove("hidden");
  }

  // Social & Email links
  const email = p.email || "konathamsubbuyadav@gmail.com";
  ["rail-email", "hero-email", "footer-email", "direct-email-link"].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.href = `mailto:${email}`;
      if (id === "direct-email-link") el.textContent = email;
    }
  });
  ["rail-github", "hero-github", "footer-github"].forEach(id => {
    const el = document.getElementById(id);
    if (el && safeUrl(s.github)) el.href = safeUrl(s.github);
  });
  ["rail-linkedin", "hero-linkedin", "footer-linkedin"].forEach(id => {
    const el = document.getElementById(id);
    if (el && safeUrl(s.linkedin)) el.href = safeUrl(s.linkedin);
  });

  // Hero Verified Highlight Strip
  const vStrip = document.getElementById("verified-strip");
  if (vStrip) {
    vStrip.innerHTML = (data.verifiedHighlights || []).map(item =>
      `<span class="verified-chip">✓ ${esc(item)}</span>`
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

  // Skillset — Categorized tool cards (no fake proficiency percentages)
  const skillsBox = document.getElementById("skills-container");
  if (skillsBox) {
    skillsBox.innerHTML = (data.skillGroups || []).map(g => `
      <article class="skill-card reveal">
        <div class="skill-card-head">
          <span class="skill-monogram" aria-hidden="true">${esc(g.code || (g.category || "SK").slice(0, 2).toUpperCase())}</span>
          <h3>${esc(g.category)}</h3>
        </div>
        <div class="skill-chips">
          ${(g.items || []).map(item => {
            const name = typeof item === "string" ? item : item.name;
            return `<span class="skill-chip">${esc(name)}</span>`;
          }).join("")}
        </div>
      </article>
    `).join("");
  }

  // Process (Tilted 3D Push-Pin Cards)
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

  // Featured Projects
  const featBox = document.getElementById("featured-projects");
  if (featBox) {
    featBox.innerHTML = (data.featuredProjects || []).map(proj => `
      <article class="project-card reveal">
        <div class="project-top">
          <span class="project-badge">${esc(proj.badge)}</span>
          <span class="status-pill">${esc(proj.status)}</span>
        </div>
        <h3>${esc(proj.name)}</h3>
        <p class="project-summary">${esc(proj.summary)}</p>
        ${proj.metrics?.length ? `
          <div class="metric-row">
            ${proj.metrics.map(m => `<span class="metric-chip">${esc(m)}</span>`).join("")}
          </div>` : ""}
        <div class="tag-row">
          ${(proj.technologies || []).map(t => `<span class="tech-tag">${esc(t)}</span>`).join("")}
        </div>
        <div class="project-actions">
          ${safeUrl(proj.github) ? `<a href="${esc(safeUrl(proj.github))}" target="_blank" rel="noopener noreferrer" class="btn btn-white">GitHub ↗</a>` : ""}
          ${safeUrl(proj.demo) ? `<a href="${esc(safeUrl(proj.demo))}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-light">Live Demo ↗</a>` : ""}
          ${proj.demoNote ? `<span class="demo-note">${esc(proj.demoNote)}</span>` : ""}
        </div>
      </article>
    `).join("");
  }

  // Lab & Ongoing Projects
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
        ${safeUrl(item.github)
          ? `<a class="lab-link" href="${esc(safeUrl(item.github))}" target="_blank" rel="noopener noreferrer">View Repository →</a>`
          : `<span class="lab-status">In Planning</span>`}
      </article>
    `).join("");
  }

  // Experience
  const expBox = document.getElementById("experience-container");
  if (expBox) {
    expBox.innerHTML = (data.experience || []).map(item => `
      <article class="exp-card reveal">
        <div>
          <span class="exp-type">${esc(item.type)}</span>
          <h3>${esc(item.title)}</h3>
          <p class="exp-org">${esc(item.organization)}</p>
          <p class="exp-desc">${esc(item.description)}</p>
        </div>
        <div class="exp-tags">
          ${(item.skills || []).map(sk => `<span class="exp-tag">${esc(sk)}</span>`).join("")}
        </div>
      </article>
    `).join("");
  }

  // Achievements & Engagement
  const engBox = document.getElementById("engagement-container");
  if (engBox) {
    engBox.innerHTML = (data.engagement || []).map(item => `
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
          ${safeUrl(cert.credentialUrl) ? `<a class="cert-verify" href="${esc(safeUrl(cert.credentialUrl))}" target="_blank" rel="noopener noreferrer">Verify Credential ↗</a>` : ""}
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
      </article>
    `).join("");
  }

  // Soft Skills
  const softBox = document.getElementById("soft-skills-container");
  if (softBox) {
    softBox.innerHTML = (data.softSkills || []).map(sk => `
      <article class="soft-card reveal">
        <span class="soft-icon" aria-hidden="true">${ICONS[sk.icon] || ICONS.sparkles}</span>
        <h3>${esc(sk.title)}</h3>
        <p>${esc(sk.description)}</p>
      </article>
    `).join("");
  }
}

// ---------- Voice Intro Player (MP3 + progress ring + speaking aura + Web Speech fallback) ----------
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
      "Hi, I'm Subbu — an aspiring AI Engineer focused on Generative AI, Agentic AI, and AI Application Development.";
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

// ---------- Copy Email & Contact Form ----------
function initContact() {
  const copyBtn = document.getElementById("copy-email-btn");
  const copyText = document.getElementById("copy-email-text");
  const form = document.getElementById("contact-form");
  const submitBtn = document.getElementById("submit-btn");
  const hint = document.getElementById("form-hint");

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

      // Live form backend if configured (e.g., Formspree / Web3Forms)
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
          if (hint) hint.textContent = "Message sent! I'll get back to you soon.";
          submitBtn.textContent = "Sent ✓";
        } catch {
          if (hint) hint.textContent = `Could not send directly — please email ${getEmail()}.`;
          submitBtn.textContent = "Send Message →";
        } finally {
          submitBtn.disabled = false;
        }
        return;
      }

      // Zero-backend graceful fallback: open pre-filled email draft
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`Hi Subbu,\n\n${message}\n\n— ${name} (${email})`);
      window.location.href = `mailto:${getEmail()}?subject=${subject}&body=${body}`;
      if (hint) hint.textContent = "Opening your email app with your message ready to send!";
    });
  }
}

// ---------- Live IST Clock (Footer) ----------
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
initCursorHalo();
initNavigation();
initHeroParallax();
initVoiceIntro();
initContact();
initClock();
loadData();
