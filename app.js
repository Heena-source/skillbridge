const $ = selector => document.querySelector(selector);

let allSkills = [];
let allRequests = [];

const STORAGE_SKILLS = "skillExchangeSkills";
const STORAGE_REQUESTS = "skillExchangeRequests";

// Load saved data from browser
function getSavedData(key) {
    try {
        return JSON.parse(localStorage.getItem(key) || "[]");
    } catch {
        return [];
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// Display skills
function loadSkills() {
    const search = $("#search").value.trim().toLowerCase();

    allSkills = getSavedData(STORAGE_SKILLS);

    const filtered = allSkills.filter(skill =>
        skill.name.toLowerCase().includes(search) ||
        skill.description.toLowerCase().includes(search)
    );

    $("#skillCount").textContent = filtered.length;

    const skillsContainer = $("#skills");
    skillsContainer.innerHTML = "";

    if (filtered.length === 0) {
        skillsContainer.textContent =
            "No matching skills found. Try another search.";
        return;
    }

    filtered.forEach(skill => {
        const card = document.createElement("article");
        card.className = "skill-card";

        const tag = document.createElement("span");
        tag.className = "tag " +
            (skill.type === "WANT" ? "want" : "");
        tag.textContent = skill.type === "OFFER"
            ? "AVAILABLE TO TEACH"
            : "WANTS TO LEARN";

        const heading = document.createElement("h3");
        heading.textContent = skill.name;

        const description = document.createElement("p");
        description.textContent = skill.description;

        const hours = document.createElement("small");
        hours.textContent = skill.hours + " estimated hours";

        const button = document.createElement("button");
        button.textContent = "Request exchange →";
        button.type = "button";
        button.addEventListener("click", () => {
            requestSkill(skill.id);
        });

        card.append(tag, heading, description, hours, button);
        skillsContainer.appendChild(card);
    });
}

// Publish skill
$("#skillForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const form = event.target;
    const formData = new FormData(form);

    const name = String(formData.get("name") || "").trim();
    const description =
        String(formData.get("description") || "").trim();
    const type = String(formData.get("type") || "OFFER");
    const hours = Number(formData.get("hours"));

    if (!name || !description || !Number.isFinite(hours) || hours < 1) {
        $("#formMessage").textContent =
            "Please enter all details correctly.";
        return;
    }

    const skill = {
        id: Date.now(),
        name: name,
        description: description,
        type: type,
        hours: hours
    };

    allSkills = getSavedData(STORAGE_SKILLS);
    allSkills.push(skill);

    saveData(STORAGE_SKILLS, allSkills);

    $("#formMessage").textContent =
        "Skill published successfully!";

    form.reset();

    loadSkills();
});

// Search skills
$("#search").addEventListener("input", loadSkills);

// Request exchange
function requestSkill(id) {
    allRequests = getSavedData(STORAGE_REQUESTS);

    const alreadyRequested = allRequests.some(
        request => request.skillId === id
    );

    if (alreadyRequested) {
        alert("You have already requested this skill.");
        return;
    }

    const newRequest = {
        id: Date.now(),
        skillId: id,
        status: "PENDING"
    };

    allRequests.push(newRequest);

    saveData(STORAGE_REQUESTS, allRequests);

    loadRequests();

    alert("Exchange request sent successfully!");
}

// Display requests
function loadRequests() {
    allRequests = getSavedData(STORAGE_REQUESTS);

    $("#requestCount").textContent = allRequests.length;

    const container = $("#requestsList");
    container.innerHTML = "";

    if (allRequests.length === 0) {
        container.textContent =
            "No requests yet. Browse a skill and send your first request.";
        return;
    }

    allRequests.forEach(request => {
        const row = document.createElement("div");
        row.className = "request-row";

        const info = document.createElement("span");
        info.textContent =
            "Request #" + request.id +
            " · Skill #" + request.skillId;

        const status = document.createElement("b");
        status.textContent = request.status;

        row.append(info, status);
        container.appendChild(row);
    });
}

// Initial page loading
loadSkills();
loadRequests();
