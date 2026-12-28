// =====================================
// 1. LOAD PORTFOLIO DATA
// =====================================

async function loadPortfolio() {
    try {
        let response = await fetch("data/portfolio.json");

        if (!response.ok) {
            response = await fetch("portfolio.json");
        }

        if (!response.ok) {
            throw new Error("Unable to load portfolio data.");
        }

        const data = await response.json();

        displayProfile(data.profile);
        displaySkills(data.skills || []);
        displayExperience(data.experience || []);
        displayProjects(data.projects || []);
        displayTraining(data.trainingAssignments || []);
        displayCertifications(data.certifications || []);
        displayEducation(data.education || []);
        displayContact(data.social || {}, data.profile || {});

    } catch (error) {
        console.error("Portfolio loading error:", error);

        const main = document.querySelector(".main-content");
        if (main) {
            main.innerHTML =
                "<p>Unable to load portfolio information. Please check your JSON file and run the website using Live Server.</p>";
        }
    }
}


// =====================================
// 2. DISPLAY PROFILE INFORMATION
// =====================================

function displayProfile(profile) {
    if (!profile) return;

    const setText = (id, value) => {
        const el = document.getElementById(id);
        if (el && value) el.textContent = value;
    };

    setText("nav-name", profile.nickname);
    setText("home-greeting", profile.greeting);
    setText("home-fullname", profile.name);
    setText("home-headline", profile.headline);
    setText("home-tagline", profile.tagline);
    setText("about-description", profile.about);

    const photo = document.getElementById("profile-photo");
    if (photo && profile.photo) {
        photo.src = profile.photo;
        photo.alt = (profile.nickname || "Subbu") + "'s profile photo";
    }
}


// =====================================
// 3. DISPLAY SKILLS
// =====================================

function displaySkills(skills) {
    const container = document.getElementById("skills-container");
    if (!container) return;

    container.innerHTML = "";

    skills.forEach(skill => {
        const card = document.createElement("div");
        card.className = "card";

        card.innerHTML = `
            <h3>${skill.category}</h3>
            <div>
                ${(skill.items || []).map(item =>
                    `<span class="tag">${item}</span>`
                ).join("")}
            </div>
        `;

        container.appendChild(card);
    });
}


// =====================================
// 4. DISPLAY EXPERIENCE
// =====================================

function displayExperience(experience) {
    const container = document.getElementById("experience-container");
    if (!container) return;

    container.innerHTML = "";

    experience.forEach(item => {
        const card = document.createElement("div");
        card.className = "card";

        card.innerHTML = `
            <h3>${item.title}</h3>
            <p><strong>${item.organization}</strong></p>
            <p>${item.type || ""}</p>
            <p>${item.description || ""}</p>
        `;

        container.appendChild(card);
    });
}


// =====================================
// 5. DISPLAY PROJECTS
// =====================================

function displayProjects(projects) {
    const container = document.getElementById("projects-container");
    if (!container) return;

    container.innerHTML = "";

    projects.forEach(project => {
        const card = document.createElement("div");
        card.className = "card";

        const technologies = (project.technologies || [])
            .map(tech => `<span class="tag">${tech}</span>`)
            .join("");

        const githubLink = project.github
            ? `<a href="${project.github}" target="_blank" rel="noopener noreferrer">GitHub →</a>`
            : "";

        const demoLink = project.demo
            ? `<a href="${project.demo}" target="_blank" rel="noopener noreferrer">Live Demo →</a>`
            : "";

        card.innerHTML = `
            <span class="section-label">${project.category}</span>
            <h3>${project.name}</h3>
            <p>${project.description}</p>
            ${technologies ? `<div>${technologies}</div>` : ""}
            <p style="margin-top: 10px;"><strong>Status:</strong> ${project.status}</p>
            <div class="card-links">
                ${githubLink}
                ${demoLink}
            </div>
        `;

        container.appendChild(card);
    });
}


// =====================================
// 6. DISPLAY TRAINING ASSIGNMENTS
// =====================================

function displayTraining(assignments) {
    const container = document.getElementById("training-container");
    if (!container) return;

    container.innerHTML = "";

    assignments.forEach(item => {
        const card = document.createElement("div");
        card.className = "card";

        const technologies = (item.technologies || [])
            .map(tech => `<span class="tag">${tech}</span>`)
            .join("");

        const githubLink = item.github
            ? `<a href="${item.github}" target="_blank" rel="noopener noreferrer">View on GitHub →</a>`
            : "";

        card.innerHTML = `
            <h3>${item.name}</h3>
            <p><strong>${item.category}</strong></p>
            <p>${item.description}</p>
            <div>${technologies}</div>
            <div class="card-links">
                ${githubLink}
            </div>
        `;

        container.appendChild(card);
    });
}


// =====================================
// 7. DISPLAY CERTIFICATIONS
// =====================================

function displayCertifications(certifications) {
    const container = document.getElementById("certifications-container");
    if (!container) return;

    container.innerHTML = "";

    certifications.forEach(cert => {
        const card = document.createElement("div");
        card.className = "card";

        card.innerHTML = `
            <span class="section-label">${cert.issuer} • ${cert.year}</span>
            <h3>${cert.name}</h3>
            ${cert.note ? `<span class="tag">${cert.note}</span>` : ""}
        `;

        container.appendChild(card);
    });
}


// =====================================
// 8. DISPLAY EDUCATION
// =====================================

function displayEducation(education) {
    const container = document.getElementById("education-container");
    if (!container) return;

    container.innerHTML = "";

    education.forEach(item => {
        const card = document.createElement("div");
        card.className = "card";

        card.innerHTML = `
            <h3>${item.degree}</h3>
            <p><strong>${item.field}</strong></p>
            <p>${item.institution}</p>
            <p>${item.location}</p>
            <p>${item.duration}</p>
            <p><strong>CGPA / Score:</strong> ${item.cgpa}</p>
            ${item.note ? `<p>${item.note}</p>` : ""}
        `;

        container.appendChild(card);
    });
}


// =====================================
// 9. DISPLAY CONTACT LINKS
// =====================================

function displayContact(social, profile) {
    const container = document.getElementById("contact-container");
    if (!container) return;

    const email = profile.email || "konathamsubbuyadav@gmail.com";

    container.innerHTML = `
        ${social.github ? `<a href="${social.github}" target="_blank" rel="noopener noreferrer">GitHub</a>` : ""}
        ${social.linkedin ? `<a href="${social.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a>` : ""}
        <a href="mailto:${email}">Email Me</a>
    `;
}


// =====================================
// 10. SECTION NAVIGATION
// =====================================

const navigationButtons = document.querySelectorAll(".nav-btn");
const sections = document.querySelectorAll(".content-section");

function showSection(sectionId) {
    const targetSection = document.getElementById(sectionId);
    if (!targetSection) return;

    sections.forEach(section => section.classList.remove("active"));
    navigationButtons.forEach(button => button.classList.remove("active"));

    targetSection.classList.add("active");

    const activeButton = document.querySelector(`.nav-btn[data-section="${sectionId}"]`);
    if (activeButton) activeButton.classList.add("active");

    window.scrollTo({ top: 0, behavior: "smooth" });
}

navigationButtons.forEach(button => {
    button.addEventListener("click", () => {
        showSection(button.getAttribute("data-section"));
    });
});

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
        showSection(button.getAttribute("data-go"));
    });
});


// =====================================
// 11. VOICE INTRO PLAYER (Web Speech API + MP3 support)
// =====================================

function initVoiceIntro() {
    const audioBtn = document.getElementById("intro-audio-btn");
    const audioEl = document.getElementById("intro-audio");
    const playIcon = document.getElementById("play-icon");
    const audioLabel = document.getElementById("audio-label");

    if (!audioBtn) return;

    const introText = "Hi, I'm Subbu — Konatham Venkata Subrahmanyeswara Rao, a final-year B.Tech Information Technology student at Dhanekula Institute of Engineering and Technology. I build data-driven applications using Python, Java, and MySQL. Feel free to explore my projects and connect with me!";

    function resetButton() {
        audioBtn.classList.remove("playing");
        playIcon.textContent = "▶";
        audioLabel.textContent = "Hear My Intro";
    }

    audioBtn.addEventListener("click", () => {
        // If already speaking, stop it
        if (window.speechSynthesis.speaking) {
            window.speechSynthesis.cancel();
            resetButton();
            return;
        }

        // If MP3 is playing, pause it
        if (audioEl && !audioEl.paused) {
            audioEl.pause();
            resetButton();
            return;
        }

        // Try MP3 first; if missing, use built-in browser voice
        if (audioEl) {
            audioEl.play().then(() => {
                audioBtn.classList.add("playing");
                playIcon.textContent = "❚❚";
                audioLabel.textContent = "Playing Intro...";
            }).catch(() => {
                speakWithBrowser();
            });
        } else {
            speakWithBrowser();
        }
    });

    function speakWithBrowser() {
        if (!("speechSynthesis" in window)) {
            audioLabel.textContent = "Voice not supported";
            return;
        }

        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(introText);
        utterance.rate = 0.98;
        utterance.pitch = 1.0;

        utterance.onstart = () => {
            audioBtn.classList.add("playing");
            playIcon.textContent = "❚❚";
            audioLabel.textContent = "Playing Intro...";
        };

        utterance.onend = resetButton;
        utterance.onerror = resetButton;

        window.speechSynthesis.speak(utterance);
    }

    if (audioEl) {
        audioEl.addEventListener("ended", resetButton);
    }
}

// =====================================
// 12. START PORTFOLIO
// =====================================

initVoiceIntro();
loadPortfolio();