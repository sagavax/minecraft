// game_sessions.php - sessions list page
const sessions_list = document.querySelector(".sessions_list");
const sessions_list_wrap = document.querySelector(".sessions_list_wrap");
const new_session = document.querySelector("#new_session");
const sessions_view_toggle = document.querySelector(".tab_view_list_grid");
let sessions_view = "cards";
const modal_seed_info = document.querySelector("#modal_seed_info");




modal_seed_info.addEventListener("click", function (event) {
    if (event.target.tagName === "DIV" && event.target.classList.contains("seed_info_content")) {
        event.target.contentEditable = true;
        event.target.focus();
            event.target.style.backgroundColor = "#0f2031";
       /*  event.target.style.border = "1px solid #ccc";
        event.target.style.padding = "15px";
        event.target.style.borderRadius = "5px"; */
    }
});

modal_seed_info.addEventListener("focusout", function (event) {
    if (event.target.classList.contains("seed_info_content")) {
        event.target.contentEditable = false;
        event.target.style.backgroundColor = "#2a4866";
        // tu mozes ulozit zmenu: event.target.textContent.trim()
    }
});

modal_seed_info.addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (button && button.name === "close_seed_info") {
        modal_seed_info.close();
    }
});   

sessions_list.addEventListener("click", function (event) {
    const seedDiv = event.target.closest(".session_seed");
    if (seedDiv) {
        console.log("Seed clicked");
        const seed = event.target.closest(".session_seed").textContent.trim();
        const seedInfoContent = document.querySelector(".seed_info_content");
        seedInfoContent.textContent = seed;
        modal_seed_info.showModal();
    }
}); 

if (sessions_list_wrap && new_session) {
    sessions_list_wrap.addEventListener("click", function (event) {
        const button = event.target.closest("button");
        if (button && button.name === "add_new_session") {
            new_session.showModal();
        }
    });
}

if (sessions_view_toggle) {
    sessions_view_toggle.addEventListener("click", function (event) {
        const button = event.target.closest("button");
        if (!button) return;

        if (button.name === "reload") {
            reloadSessionList();
        } else {
            sessions_display_as(button.name);
        }
    });
}

if (new_session) {
    new_session.addEventListener("click", function (event) {
        const button = event.target.closest("button");
        if (!button) return;

        if (button.name === "add_new_session") {
            const modpackId = document.querySelector("select[name='session_modpack_id']").value.trim();
            const seed = document.querySelector("select[name='seed_list']").value.trim();

            if (modpackId === "") {
                alert("Please select a modpack.");
                return;
            }

            if (seed === "") {
                alert("Please select a seed.");
                return;
            }

            const session_spawn_x = document.querySelector("input[name='session_spawn_x']").value.trim();
            const session_spawn_y = document.querySelector("input[name='session_spawn_y']").value.trim();
            const session_spawn_z = document.querySelector("input[name='session_spawn_z']").value.trim();

            createSession(modpackId, seed, session_spawn_x, session_spawn_y, session_spawn_z);
        } else if (button.name === "move_back") {
            new_session.close();
        }

        if (button.name === "add_new_seed") {
            document.querySelector(".create_new_seed_wrap").style.display = "flex";
            document.querySelector(".create_new_seed_wrap").style.height = "145px";
            document.querySelector("#new_session").style.height = "400px";
            document.querySelector("input[name='create_new_seed']").focus();
            document.querySelector("input[name='create_new_seed']").value = "";
            document.querySelector("button[name='cancel_new_seed']").style.display = "flex";
            document.querySelector("button[name='cancel_new_seed']").style.alignItems
             = "center";
             document.querySelector("button[name='cancel_new_seed']").style.justifyContent = "center";
        }
        if(button.name === "create_new_seed") {
            const newSeedInput = document.querySelector("input[name='create_new_seed']").value.trim();
            if (newSeedInput === "") {
                alert("Please enter a new seed.");
                return;
            }

            createNewSeed(newSeedInput);
        }

        if(button.name === "cancel_new_seed") {
            document.querySelector(".create_new_seed_wrap").style.display = "none";
            document.querySelector("#new_session").style.height = "250px";
        }
    });
}

if (sessions_list) {
    sessions_list.addEventListener("click", function (event) {
        const button = event.target.closest("button");
        if (!button) return;

        const card = button.closest("[session-id]");
        if (!card) return;

        const sessionId = card.getAttribute("session-id");

        if (button.name === "view_session") {
            window.location.href = "game_session.php?session_id=" + sessionId;
        } else if (button.name === "delete_session") {
            if (confirm("Delete this game session?")) {
                card.remove();
                deleteSession(sessionId);
            }
        }
    });
}

function sessions_display_as(source) {
    sessions_view = source;
    if (!document.getElementById("sessions_list")) return;
    const xhttp = new XMLHttpRequest();
    const url = source === "list" ? "game_sessions_display_as_list.php" : "game_sessions_display_as_cards.php";
    xhttp.onreadystatechange = function () {
        if (this.readyState == 4 && this.status == 200) {
            document.getElementById("sessions_list").innerHTML = this.responseText;
        }
    };
    xhttp.open("GET", url, true);
    xhttp.send();
}

function createSession(modpackId, seed, spawnX, spawnY, spawnZ) {
    const xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function () {
        if (this.readyState == 4 && this.status == 200) {
            new_session.close();
            const response = JSON.parse(this.responseText);
            alert("Game session created successfully. Session ID: " + response.session_id);
            reloadSessionList();
        }
    };
    xhttp.open("POST", "session_create.php", true);
    xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
    const data = "modpack_id=" + encodeURIComponent(modpackId) + "&seed=" + encodeURIComponent(seed)+"&spawn_x=" + encodeURIComponent(spawnX) +"&spawn_y=" + encodeURIComponent(spawnY) +
        "&spawn_z=" + encodeURIComponent(spawnZ);
    xhttp.send(data);
}

function deleteSession(sessionId) {
    const xhttp = new XMLHttpRequest();
    xhttp.open("POST", "session_delete.php", true);
    xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
    const data = "session_id=" + encodeURIComponent(sessionId);
    xhttp.send(data);
}


let seedCreationInProgress = false;

function createNewSeed(newSeed) {
    if (seedCreationInProgress) return;
    seedCreationInProgress = true;

    const xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function () {
        if (this.readyState !== 4) return;

        let response;
        try {
            response = JSON.parse(this.responseText);
        } catch (error) {
            seedCreationInProgress = false;
            console.error("Invalid response while creating seed.", error);
            alert("Error creating new seed: Invalid server response.");
            return;
        }

        seedCreationInProgress = false;
        if (response.success) {
            const seedList = document.querySelector("select[name='seed_list']");
            const option = document.createElement("option");
            option.value = newSeed;
            option.textContent = newSeed;
            seedList.appendChild(option);
            alert(response.message);
            document.querySelector(".create_new_seed_wrap").style.display = "none";
            document.querySelector("#new_session").style.height = "250px";
        } else if (response.info) {
            alert(response.message);
        } else {
            alert("Error creating new seed: " + (response.error || "Unknown error."));
        }
    };
    xhttp.open("POST", "seed_create.php", true);
    xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
    const data = "seed=" + encodeURIComponent(newSeed);
    xhttp.send(data);
}


function reloadSessionList() {
    sessions_display_as(sessions_view);
}


function updateSEssionSeed(sessionId, seed) {
    const xhttp = new XMLHttpRequest();
    xhttp.open("POST", "session_seed_update.php", true);
    xhttp.setRequestHeader("Content-type", "application/x-www-form-urlencoded");
    const data = "session_id=" + encodeURIComponent(sessionId) + "&seed=" + encodeURIComponent(seed);
    xhttp.send(data);
}