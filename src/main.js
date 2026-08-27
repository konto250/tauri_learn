import './styles.css';

const STORAGE_KEY = 'focus-list-todos';
let todos = loadTodos();
let filter = 'all';

const form = document.querySelector('#add-form');
const input = document.querySelector('#todo-input');
const list = document.querySelector('#todo-list');
const empty = document.querySelector('#empty-state');
const emptyTitle = document.querySelector('#empty-title');
const emptyDescription = document.querySelector('#empty-description');
const count = document.querySelector('#count');

function loadTodos() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function visibleTodos() {
  if (filter === 'active') return todos.filter((todo) => !todo.completed);
  if (filter === 'completed') return todos.filter((todo) => todo.completed);
  return todos;
}

function render() {
  const visible = visibleTodos();
  list.replaceChildren();
  visible.forEach((todo) => list.append(createTodoElement(todo)));
  empty.hidden = visible.length !== 0;

  const remaining = todos.filter((todo) => !todo.completed).length;
  count.textContent = `${remaining}件の未完了`;
  if (filter === 'completed') {
    emptyTitle.textContent = '完了したタスクはありません';
    emptyDescription.textContent = 'タスクを完了すると、ここに表示されます。';
  } else if (filter === 'active' && visible.length === 0) {
    emptyTitle.textContent = 'すべて完了しました';
    emptyDescription.textContent = '素晴らしいです。少し休憩しましょう。';
  } else {
    emptyTitle.textContent = 'タスクはありません';
    emptyDescription.textContent = '上のフォームから、今日やることを追加しましょう。';
  }
}

function createTodoElement(todo) {
  const item = document.createElement('article');
  item.className = `todo-item${todo.completed ? ' completed' : ''}`;
  item.dataset.id = todo.id;
  item.innerHTML = `
    <button class="check-button" type="button" aria-label="${todo.completed ? '未完了に戻す' : '完了にする'}" aria-pressed="${todo.completed}">
      <span>${todo.completed ? '✓' : ''}</span>
    </button>
    <p class="todo-text"></p>
    <button class="delete-button" type="button" aria-label="タスクを削除">×</button>`;
  item.querySelector('.todo-text').textContent = todo.text;
  item.querySelector('.check-button').addEventListener('click', () => {
    todo.completed = !todo.completed;
    saveTodos();
    render();
  });
  item.querySelector('.delete-button').addEventListener('click', () => {
    todos = todos.filter((entry) => entry.id !== todo.id);
    saveTodos();
    render();
  });
  return item;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return input.focus();
  todos.unshift({ id: crypto.randomUUID(), text, completed: false });
  input.value = '';
  saveTodos();
  filter = 'all';
  document.querySelectorAll('.filter').forEach((button) => button.classList.toggle('active', button.dataset.filter === filter));
  render();
  input.focus();
});

document.querySelectorAll('.filter').forEach((button) => {
  button.addEventListener('click', () => {
    filter = button.dataset.filter;
    document.querySelectorAll('.filter').forEach((entry) => entry.classList.toggle('active', entry === button));
    render();
  });
});

document.querySelector('#clear-completed').addEventListener('click', () => {
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  render();
});

render();
