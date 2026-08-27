import './styles.css';
import { invoke } from '@tauri-apps/api/core';

let todos = [];
let filter = 'all';

const form = document.querySelector('#add-form');
const input = document.querySelector('#todo-input');
const list = document.querySelector('#todo-list');
const empty = document.querySelector('#empty-state');
const emptyTitle = document.querySelector('#empty-title');
const emptyDescription = document.querySelector('#empty-description');
const count = document.querySelector('#count');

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
  item.querySelector('.check-button').addEventListener('click', async () => {
    await invoke('toggle_todo', { id: todo.id });
    await refreshTodos();
  });
  item.querySelector('.delete-button').addEventListener('click', async () => {
    await invoke('delete_todo', { id: todo.id });
    await refreshTodos();
  });
  return item;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return input.focus();
  await invoke('add_todo', { text });
  input.value = '';
  filter = 'all';
  document.querySelectorAll('.filter').forEach((button) => button.classList.toggle('active', button.dataset.filter === filter));
  await refreshTodos();
  input.focus();
});

document.querySelectorAll('.filter').forEach((button) => {
  button.addEventListener('click', () => {
    filter = button.dataset.filter;
    document.querySelectorAll('.filter').forEach((entry) => entry.classList.toggle('active', entry === button));
    render();
  });
});

document.querySelector('#clear-completed').addEventListener('click', async () => {
  await invoke('clear_completed');
  await refreshTodos();
});

async function refreshTodos() {
  todos = await invoke('get_todos');
  render();
}

refreshTodos().catch((error) => {
  empty.hidden = false;
  emptyTitle.textContent = 'Todoを読み込めませんでした';
  emptyDescription.textContent = String(error);
});
