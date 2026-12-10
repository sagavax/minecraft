// game_session.php - session detail page
const session_wrap = document.querySelector('.session');
const session_id = session_wrap.getAttribute('session-id');
const session_dashboard = document.querySelector('.session_dashboard');
const session_wall = document.querySelector('.session_wall');
const basic_session_info = document.querySelector('.basic_session_info');

const PANEL_SELECTOR = '.new_session_notes, .new_session_tasks, .new_session_bases, ' +
                       '.session_notes_list, .session_tasks_list, .session_bases_list';


/* ---------- dashboard: prepinanie panelov ---------- */

// vrati panel, ktory patri k tlacitku v dashboarde
function panelForButton(button) {
    if (button.name.startsWith('new_session_')) {
        return document.querySelector(`.new_session_${button.name.slice('new_session_'.length)}s`);
    }
    if (button.name.startsWith('session_')) {
        return document.querySelector(`.session_${button.name.slice('session_'.length)}_list`);
    }
    return null;
}

session_dashboard.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || !button.name) return;

    const panel = panelForButton(button);
    if (!panel) return;

    const wasOpen = getComputedStyle(panel).display !== 'none';

    // zavri vsetky panely a zrus zvyraznenie tlacitok
    document.querySelectorAll(PANEL_SELECTOR).forEach(p => p.style.display = 'none');
    session_dashboard.querySelectorAll('button').forEach(b => b.classList.remove('jade_button'));

    // ak bol panel zatvoreny, otvor ho (druhy klik ho len zavrie)
    if (!wasOpen) {
        panel.style.display = 'flex';
        button.classList.add('jade_button');
    }
});


/* ---------- zakladne info o session ---------- */

basic_session_info.addEventListener('change', (event) => {
    if (event.target.name === 'session_modpack_id') {
        postData('session_modpack_update.php', { session_id, modpack_id: event.target.value });
    }
});

basic_session_info.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || button.name !== 'delete_session') return;

    if (!confirm('Delete this game session including all notes, tasks and bases?')) return;

    button.disabled = true;
    postData('session_delete.php', { session_id }, (response) => {
        if (response.trim() === 'ok') {
            window.location.href = 'game_sessions.php';
        } else {
            button.disabled = false;
            alert('Error deleting session: ' + response);
        }
    });
});

basic_session_info.addEventListener('keyup', (event) => {
    if (event.target.name === 'session_seed') {
        postData('session_seed_update.php', { session_id, seed: event.target.value });
    }
});


/* ---------- notes / tasks / bases: ukladanie a mazanie ---------- */

session_wall.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || !button.name) return;
    // tlacitka v dashboarde maju rovnake name ako ukladacie tlacitka - tie len prepinaju panely
    if (button.closest('.session_dashboard')) return;

    switch (button.name) {
        case 'new_session_note': {
            const noteHeader = document.getElementById('session_note_header').value.trim();
            const noteText = document.getElementById('session_note_text').value.trim();
            if (noteText === '') {
                alert('Please enter note text.');
                return;
            }
            saveSessionNote(noteHeader, noteText);
            break;
        }
        case 'remove_note': {
            const note = button.closest('.session_note');
            postData('session_note_remove.php', { note_id: note.getAttribute('note-id') });
            note.remove();
            break;
        }
        case 'new_session_task': {
            const taskText = document.getElementById('session_task_text').value.trim();
            const priorita = document.getElementById('session_task_priorita').value;
            if (taskText === '') {
                alert('Please enter a task text.');
                return;
            }
            saveSessionTask(taskText, priorita);
            break;
        }
        case 'complete_task': {
            const task = button.closest('.session_task');
            postData('session_task_status_update.php', { task_id: task.getAttribute('task-id'), status: 'done' });
            button.replaceWith(Object.assign(document.createElement('span'), {
                className: 'span_task_completed',
                innerText: 'done'
            }));
            break;
        }
        case 'remove_task': {
            const task = button.closest('.session_task');
            postData('session_task_remove.php', { task_id: task.getAttribute('task-id') });
            task.remove();
            break;
        }
        case 'new_session_base': {
            const coordX = document.getElementById('session_base_coord_x').value.trim();
            const coordY = document.getElementById('session_base_coord_y').value.trim();
            const coordZ = document.getElementById('session_base_coord_z').value.trim();
            saveSessionBase(coordX, coordY, coordZ);
            break;
        }
        case 'remove_base': {
            const base = button.closest('.session_base');
            postData('session_base_remove.php', { base_id: base.getAttribute('base-id') });
            base.remove();
            break;
        }
    }
});


/* ---------- AJAX ---------- */

// POST na server, onSuccess dostane text odpovede
function postData(url, params, onSuccess) {
    const xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function () {
        if (this.readyState === 4 && this.status === 200 && onSuccess) {
            onSuccess(this.responseText);
        }
    };
    xhttp.open('POST', url, true);
    xhttp.setRequestHeader('Content-type', 'application/x-www-form-urlencoded');
    xhttp.send(new URLSearchParams(params).toString());
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// vlozi novu polozku na zaciatok zoznamu (pod nadpis) a odstrani hlasku "No ... available"
function prependToList(listSelector, html) {
    const list = document.querySelector(listSelector);
    list.querySelector('.info_message')?.remove();
    const heading = list.querySelector(':scope > h3');
    if (heading) {
        heading.insertAdjacentHTML('afterend', html);
    } else {
        list.insertAdjacentHTML('afterbegin', html);
    }
}

function saveSessionNote(noteHeader, noteText) {
    postData('session_note_create.php', { session_id, note_header: noteHeader, note_text: noteText }, (response) => {
        const noteId = response.trim();
        prependToList('.session_notes_list',
            `<div class='session_note' note-id='${noteId}'>` +
                `<div class='session_note_header'>${escapeHtml(noteHeader)}</div>` +
                `<div class='session_note_text'>${escapeHtml(noteText)}</div>` +
                `<div class='session_note_act'><button class='button small_button' name='remove_note' type='button'><i class='fa fa-times' title='Delete note'></i></button></div>` +
            `</div>`
        );
        document.getElementById('session_note_header').value = '';
        document.getElementById('session_note_text').value = '';
    });
}

function saveSessionTask(taskText, priorita) {
    postData('session_task_create.php', { session_id, task_text: taskText, priorita }, (response) => {
        const taskId = response.trim();
        prependToList('.session_tasks_list',
            `<div class='session_task priorita_${priorita}' task-id='${taskId}'>` +
                `<div class='task_body'>${escapeHtml(taskText)}</div>` +
                `<div class='task_footer'>` +
                    `<div class='task_priorita'>${priorita}</div>` +
                    `<div class='task_action'>` +
                        `<button type='button' name='complete_task' class='button small_button pull-right' title='Mark as done'><i class='fa fa-check'></i></button>` +
                        `<button type='button' name='remove_task' class='button small_button pull-right' title='Delete task'><i class='fa fa-times'></i></button>` +
                    `</div>` +
                `</div>` +
            `</div>`
        );
        document.getElementById('session_task_text').value = '';
    });
}

function saveSessionBase(coordX, coordY, coordZ) {
    postData('session_base_create.php', { session_id, coord_x: coordX, coord_y: coordY, coord_z: coordZ }, (response) => {
        const base = JSON.parse(response);
        prependToList('.session_bases_list',
            `<div class='session_base' base-id='${base.base_id}'>` +
                `<div class='session_base_name'>${escapeHtml(base.base_name)}</div>` +
                `<div class='base_coord_card'>` +
                    `<div class='coord tooltip' title='X'>${escapeHtml(coordX)}</div>` +
                    `<div class='coord tooltip' title='Y'>${escapeHtml(coordY)}</div>` +
                    `<div class='coord tooltip' title='Z'>${escapeHtml(coordZ)}</div>` +
                `</div>` +
                `<div class='session_base_act'><button class='button small_button' name='remove_base' type='button'><i class='fa fa-times' title='Delete base'></i></button></div>` +
            `</div>`
        );
        document.getElementById('session_base_coord_x').value = '';
        document.getElementById('session_base_coord_y').value = '';
        document.getElementById('session_base_coord_z').value = '';
    });
}
