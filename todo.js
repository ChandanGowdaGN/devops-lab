const STORAGE_KEY = 'student_tasks_v1';

let tasks = [];
let editingId = null;

function loadTasks(){
	try{
		const raw = localStorage.getItem(STORAGE_KEY);
		tasks = raw ? JSON.parse(raw) : [];
	}catch(e){
		tasks = [];
	}
}

function saveTasks(){
	localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function formatDate(d){
	return d || '';
}

function isExpired(task){
	if(!task || !task.date) return false;
	// If no time provided, treat as end of day so a task dated today expires at 23:59
	const timePart = task.time && task.time.trim() ? task.time : '23:59';
	// Construct an ISO-like datetime string (local)
	const dt = new Date(task.date + 'T' + timePart);
	if(isNaN(dt.getTime())) return false;
	return dt.getTime() < Date.now();
}

function removeExpiredTasks(){
	const before = tasks.length;
	tasks = tasks.filter(t => !isExpired(t));
	const after = tasks.length;
	if(after !== before){
		saveTasks();
		render();
	}
}

function render(){
	const body = document.getElementById('task_body');
	body.innerHTML = '';
	if(tasks.length === 0){
		const tr = document.createElement('tr');
		const td = document.createElement('td');
		td.colSpan = 4;
		td.textContent = 'No tasks yet';
		td.style.color = '#666';
		tr.appendChild(td);
		body.appendChild(tr);
		return;
	}

	tasks.forEach(task => {
		const tr = document.createElement('tr');

		const t1 = document.createElement('td');
		t1.textContent = task.text;

		const t2 = document.createElement('td');
		t2.textContent = formatDate(task.date);

		const t3 = document.createElement('td');
		t3.textContent = task.time || '';

		const t4 = document.createElement('td');
		const edit = document.createElement('button');
		edit.textContent = 'Edit';
		edit.className = 'action_btn edit';
		edit.dataset.id = task.id;

		const del = document.createElement('button');
		del.textContent = 'Delete';
		del.className = 'action_btn delete';
		del.dataset.id = task.id;

		t4.appendChild(edit);
		t4.appendChild(del);

		tr.appendChild(t1);
		tr.appendChild(t2);
		tr.appendChild(t3);
		tr.appendChild(t4);

		body.appendChild(tr);
	});
}

function openForm(editTask){
	const formCard = document.getElementById('task_form');
	const form = document.getElementById('form');
	const title = document.getElementById('form_title');
	const taskInput = document.getElementById('task_input');
	const dateInput = document.getElementById('date_input');
	const timeInput = document.getElementById('time_input');

	if(editTask){
		editingId = editTask.id;
		title.textContent = 'Edit Task';
		taskInput.value = editTask.text;
		dateInput.value = editTask.date || '';
		timeInput.value = editTask.time || '';
	} else {
		editingId = null;
		title.textContent = 'Add Task';
		form.reset();
	}

	formCard.classList.remove('hidden');
}

function closeForm(){
	document.getElementById('task_form').classList.add('hidden');
	editingId = null;
}

function addTask(text, date, time){
	const task = { id: Date.now().toString(), text, date, time };
	tasks.push(task);
	saveTasks();
	render();
}

function updateTask(id, text, date, time){
	const t = tasks.find(x => x.id === id);
	if(!t) return;
	t.text = text;
	t.date = date;
	t.time = time;
	saveTasks();
	render();
}

function deleteTask(id){
	tasks = tasks.filter(t => t.id !== id);
	saveTasks();
	render();
}

function attachEvents(){
	document.getElementById('add_task').addEventListener('click', ()=> openForm());

	document.getElementById('cancel_btn').addEventListener('click', (e)=>{
		e.preventDefault();
		closeForm();
	});

	document.getElementById('form').addEventListener('submit', (e)=>{
		e.preventDefault();
		const text = document.getElementById('task_input').value.trim();
		const date = document.getElementById('date_input').value;
		const time = document.getElementById('time_input').value;
		if(!text) return;
		if(editingId){
			updateTask(editingId, text, date, time);
		} else {
			addTask(text, date, time);
		}
		closeForm();
	});

	document.getElementById('task_body').addEventListener('click', (e)=>{
		const btn = e.target.closest('button');
		if(!btn) return;
		const id = btn.dataset.id;
		if(btn.classList.contains('edit')){
			const task = tasks.find(t=>t.id===id);
			if(task) openForm(task);
		} else if(btn.classList.contains('delete')){
			if(confirm('Delete this task?')) deleteTask(id);
		}
	});
}

function init(){
	loadTasks();
	// remove expired tasks immediately on load
	removeExpiredTasks();
	attachEvents();
	render();
	// periodically purge expired tasks (every 60 seconds)
	setInterval(removeExpiredTasks, 60_000);
}

document.addEventListener('DOMContentLoaded', init);
