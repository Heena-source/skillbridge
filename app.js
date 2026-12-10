document.addEventListener("DOMContentLoaded", function () {

    const $ = selector => document.querySelector(selector);

    const STORAGE_SKILLS = "skillBridgeSkills";
    const STORAGE_REQUESTS = "skillBridgeRequests";

    let allSkills = [];
    let allRequests = [];

    // Read data from localStorage
    function getData(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            return [];
        }
    }

    // Save data
    function saveData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    // Display skills
    function loadSkills() {

        allSkills = getData(STORAGE_SKILLS);

        const search = $("#search").value.trim().toLowerCase();

        const filteredSkills = allSkills.filter(skill => {

            return (
                skill.name.toLowerCase().includes(search) ||
                skill.description.toLowerCase().includes(search)
            );

        });

        $("#skillCount").textContent = allSkills.length;

        const container = $("#skills");

        container.innerHTML = "";

        if (filteredSkills.length === 0) {

            const empty = document.createElement("p");
            empty.textContent = "No matching skills found. Try another search.";
            container.appendChild(empty);

            return;
        }

        filteredSkills.forEach(skill => {

            const card = document.createElement("article");
            card.className = "skill-card";

            const tag = document.createElement("span");

            tag.className = "tag " +
                (skill.type === "WANT" ? "want" : "");

            tag.textContent = skill.type === "OFFER"
                ? "AVAILABLE TO TEACH"
                : "WANTS TO LEARN";

            const title = document.createElement("h3");
            title.textContent = skill.name;

            const description = document.createElement("p");
            description.textContent = skill.description;

            const hours = document.createElement("small");
            hours.textContent = skill.hours + " estimated hours";

            const button = document.createElement("button");
            button.type = "button";
            button.textContent = "Request exchange →";

            button.addEventListener("click", function () {
                requestSkill(skill.id);
            });

            card.append(tag, title, description, hours, button);

            container.appendChild(card);

        });

    }

    // Publish skill button
    $("#skillForm").addEventListener("submit", function (event) {

        event.preventDefault();

        const form = event.target;
        const formData = new FormData(form);

        const name = String(formData.get("name") || "").trim();

        const description =
            String(formData.get("description") || "").trim();

        const type = formData.get("type");

        const hours = Number(formData.get("hours"));

        if (!name || !description || !Number.isFinite(hours) || hours <= 0) {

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

        allSkills = getData(STORAGE_SKILLS);

        allSkills.push(skill);

        saveData(STORAGE_SKILLS, allSkills);

        $("#formMessage").textContent =
            "Skill published successfully!";

        $("#formMessage").style.color = "green";

        form.reset();

        loadSkills();

    });

    // Search button
    $("#search").addEventListener("input", loadSkills);

    // Request exchange
    function requestSkill(id) {

        allRequests = getData(STORAGE_REQUESTS);

        const alreadyRequested = allRequests.some(
            request => request.skillId === id
        );

        if (alreadyRequested) {

            alert("You have already requested this skill.");

            return;
        }

        const request = {

            id: Date.now(),

            skillId: id,

            status: "PENDING"

        };

        allRequests.push(request);

        saveData(STORAGE_REQUESTS, allRequests);

        loadRequests();

        alert("Exchange request sent successfully!");

    }

    // Display requests
    function loadRequests() {

        allRequests = getData(STORAGE_REQUESTS);

        $("#requestCount").textContent = allRequests.length;

        const container = $("#requestsList");

        container.innerHTML = "";

        if (allRequests.length === 0) {

            container.textContent =
                "No requests yet. Browse a skill and send your first request.";

            container.className = "requests-empty";

            return;
        }

        container.className = "";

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

    // Initial loading
    loadSkills();

    loadRequests();

});
