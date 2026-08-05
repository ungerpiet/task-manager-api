function loadTasks() {
    fetch('http://localhost:8080/tasks')
        .then(response => response.json())
        .then(tasks => {
            const list = document.getElementById('task-list');
            list.innerHTML = '';
            
            if (tasks) {
                tasks.forEach(task => renderTask(task) );
            }   
        });
}

function renderTask(task) {
    const list = document.getElementById('task-list');
    const date = new Date(task.created_at).toLocaleDateString('de-DE');
    
    const li = document.createElement('li');

    const headerDiv = document.createElement('div');
    headerDiv.textContent = task.title;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed;

    const detailDiv = document.createElement('div');
    detailDiv.style.display = 'none';

    const statusP = document.createElement('p');
    statusP.textContent = `Status: ${task.completed ? 'Erledigt' : 'Offen'}`;

    const descParagraph = document.createElement('p')
    descParagraph.textContent = 'Beschreibung: '

    const textarea = document.createElement('textarea');
    textarea.value = task.description || '';

    descParagraph.appendChild(textarea);
    detailDiv.appendChild(descParagraph);

    const dateParagraph = document.createElement('p');
    dateParagraph.textContent = `Erstellt am ${date}`;
    detailDiv.appendChild(dateParagraph);

    detailDiv.appendChild(statusP);

    headerDiv.addEventListener('click', function() {
        detailDiv.style.display = detailDiv.style.display === 'none' ? 'block' : 'none'
    });

    textarea.addEventListener("change", () => {
        task.description = textarea.value;
        updateTaskDescription(task.id, task.title, task.description, task.completed)
    })

    checkbox.onchange = function() {
        task.completed = checkbox.checked
        toggleTaskStatus(task.id, task.title, task.description, task.completed);
        statusP.textContent = `Status: ${checkbox.checked ? 'Erledigt' : 'Offen'}`;
    }



    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Löschen';
    deleteBtn.onclick = function() {
        deleteTask(task.id, li);
    };
                            
    li.appendChild(checkbox);
    li.appendChild(headerDiv);
    li.appendChild(detailDiv);
    li.appendChild(deleteBtn);
                
    list.appendChild(li);
}

function updateTaskDescription(id, title, newDescription, completed) {
    fetch(`http://localhost:8080/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            title: title,
            description: newDescription,
            completed: completed 
        })
    });
}

function toggleTaskStatus (id, title, description, isCompleted) {
    fetch(`http://localhost:8080/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            title: title,
            description: description,
            completed: isCompleted 
        })
    });
}

function deleteTask(id, liElement) {
    fetch(`http://localhost:8080/tasks/${id}`, {
        method: 'DELETE'
    })
    .then(() => {
        liElement.remove();
    });
}

function createTask() {
    const input = document.getElementById('task-input');
    const meinTitel = input.value.trim();

    if (!meinTitel) return;

    fetch('http://localhost:8080/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: meinTitel })
    })
    .then(response => response.json())
    .then(newTask => {
        input.value = '';
        renderTask(newTask);
    });
}

window.onload = function(){
    loadTasks();

    document.getElementById('task-form').addEventListener('submit', function(event) {
        event.preventDefault();
        createTask();
    });
}