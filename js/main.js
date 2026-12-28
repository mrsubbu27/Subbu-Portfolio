// =====================================
// 1. LOAD PORTFOLIO DATA
// =====================================

async function loadPortfolio() {
    try {
        const response = await fetch("data/portfolio.json");

        if (!response.ok) {
            throw new Error("Unable to load portfolio data.");
        }

        const data = await response.json();

        displayProfile(data.profile);
        displaySkills(data.skills);
        displayExperience(data.experience);
        displayProjects(data.projects);
        displayTraining(data.trainingAssignments);
        displayEducation(data.education);
        displayContact(data.social);

    } catch (error) {
        console.error("Portfolio loading error:", error);

        document.querySelector(".main-content").innerHTML =
            "<p>Unable to load portfolio information. Please check your JSON file and run the website using Live Server.</p>";
    }
}


// =====================================
// 2. DISPLAY PROFILE INFORMATION
// =====================================

function displayProfile(profile) {

    document.getElementById("sidebar-name").textContent =
        profile.nickname;

    document.getElementById("sidebar-headline").textContent =
        profile.headline;

    document.getElementById("profile-photo").src =
        profile.photo;

    document.getElementById("home-greeting").textContent =
        profile.greeting;

    document.getElementById("home-headline").textContent =
        profile.headline;

    document.getElementById("home-tagline").textContent =
        profile.tagline;

    document.getElementById("about-description").textContent =
        profile.about;

    document.getElementById("profile-photo").alt =
        profile.nickname + "'s profile photo";
}


// =====================================
// 3. DISPLAY SKILLS
// =====================================

function displaySkills(skills) {

    const container =
        document.getElementById("skills-container");

    container.innerHTML = "";

    skills.forEach(skill => {

        const card = document.createElement("div");

        card.className = "card";

        card.innerHTML = `
            <h3>${skill.category}</h3>

            <div>
                ${skill.items.map(item =>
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

    const container =
        document.getElementById("experience-container");

    container.innerHTML = "";

    experience.forEach(item => {

        const card = document.createElement("div");

        card.className = "card";

        card.innerHTML = `
            <h3>${item.title}</h3>

            <p><strong>${item.organization}</strong></p>

            <p>${item.type}</p>

            <p>${item.description}</p>
        `;

        container.appendChild(card);
    });
}


// =====================================
// 5. DISPLAY PROJECTS
// =====================================

function displayProjects(projects) {

    const container =
        document.getElementById("projects-container");

    container.innerHTML = "";

    projects.forEach(project => {

        const card = document.createElement("div");

        card.className = "card";

        const technologies = project.technologies
            .map(tech => `<span class="tag">${tech}</span>`)
            .join("");

        const githubLink = project.github
            ? `<a href="${project.github}" target="_blank" rel="noopener noreferrer">GitHub</a>`
            : "";

        const demoLink = project.demo
            ? `<a href="${project.demo}" target="_blank" rel="noopener noreferrer">Live Demo</a>`
            : "";

        card.innerHTML = `
            <span class="section-label">${project.category}</span>

            <h3>${project.name}</h3>

            <p>${project.description}</p>

            <div>${technologies}</div>

            <p><strong>Status:</strong> ${project.status}</p>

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

    const container =
        document.getElementById("training-container");

    container.innerHTML = "";

    assignments.forEach(item => {

        const card = document.createElement("div");

        card.className = "card";

        const technologies = item.technologies
            .map(tech => `<span class="tag">${tech}</span>`)
            .join("");

        const githubLink = item.github
            ? `<a href="${item.github}" target="_blank" rel="noopener noreferrer">View on GitHub</a>`
            : "";

        card.innerHTML = `
            <h3>${item.name}</h3>

            <p>${item.category}</p>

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
// 7. DISPLAY EDUCATION
// =====================================

function displayEducation(education) {

    const container =
        document.getElementById("education-container");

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

            <p><strong>CGPA:</strong> ${item.cgpa}</p>

            <p>${item.note}</p>
        `;

        container.appendChild(card);
    });
}


// =====================================
// 8. DISPLAY CONTACT LINKS
// =====================================

function displayContact(social) {

    const container =
        document.getElementById("contact-container");

    container.innerHTML = `
        <div class="contact-links">

            <a href="${social.github}"
               target="_blank"
               rel="noopener noreferrer">
                GitHub
            </a>

            <a href="${social.linkedin}"
               target="_blank"
               rel="noopener noreferrer">
                LinkedIn
            </a>

            <a href="mailto:your-email@example.com">
                Email
            </a>

        </div>
    `;
}


// =====================================
// 9. SECTION NAVIGATION
// =====================================

const navigationButtons =
    document.querySelectorAll(".nav-btn");

const sections =
    document.querySelectorAll(".content-section");


function showSection(sectionId) {

    const targetSection =
        document.getElementById(sectionId);

    if (!targetSection) {
        return;
    }

    sections.forEach(section => {
        section.classList.remove("active");
    });

    navigationButtons.forEach(button => {
        button.classList.remove("active");
    });

    targetSection.classList.add("active");

    const activeButton = document.querySelector(
        `.nav-btn[data-section="${sectionId}"]`
    );

    if (activeButton) {
        activeButton.classList.add("active");
    }
}


// Navigation button clicks

navigationButtons.forEach(button => {

    button.addEventListener("click", () => {

        const sectionId =
            button.getAttribute("data-section");

        showSection(sectionId);
    });
});


// =====================================
// 10. HOME PAGE BUTTONS
// =====================================

document.querySelectorAll("[data-go]").forEach(button => {

    button.addEventListener("click", () => {

        const sectionId =
            button.getAttribute("data-go");

        showSection(sectionId);
    });
});


// =====================================
// 11. START PORTFOLIO
// =====================================

loadPortfolio();