use serde::{Deserialize, Serialize};
use std::{fs, path::PathBuf, time::{SystemTime, UNIX_EPOCH}};
use tauri::{AppHandle, Manager};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Todo {
    pub id: String,
    pub text: String,
    pub completed: bool,
}

fn storage_path(app: &AppHandle) -> Result<PathBuf, String> {
    let directory = app.path().app_data_dir().map_err(|error| error.to_string())?;
    fs::create_dir_all(&directory).map_err(|error| error.to_string())?;
    Ok(directory.join("todos.json"))
}

fn read_todos(app: &AppHandle) -> Result<Vec<Todo>, String> {
    let path = storage_path(app)?;
    if !path.exists() { return Ok(Vec::new()); }
    let contents = fs::read_to_string(path).map_err(|error| error.to_string())?;
    serde_json::from_str(&contents).map_err(|error| error.to_string())
}

fn write_todos(app: &AppHandle, todos: &[Todo]) -> Result<(), String> {
    let path = storage_path(app)?;
    let contents = serde_json::to_string_pretty(todos).map_err(|error| error.to_string())?;
    fs::write(path, contents).map_err(|error| error.to_string())
}

#[tauri::command]
fn get_todos(app: AppHandle) -> Result<Vec<Todo>, String> { read_todos(&app) }

#[tauri::command]
fn add_todo(app: AppHandle, text: String) -> Result<Todo, String> {
    let text = text.trim().to_string();
    if text.is_empty() { return Err("Todoの内容が空です".into()); }
    let mut todos = read_todos(&app)?;
    let id = SystemTime::now().duration_since(UNIX_EPOCH).map_err(|error| error.to_string())?.as_nanos().to_string();
    let todo = Todo { id, text, completed: false };
    todos.insert(0, todo.clone());
    write_todos(&app, &todos)?;
    Ok(todo)
}

#[tauri::command]
fn toggle_todo(app: AppHandle, id: String) -> Result<(), String> {
    let mut todos = read_todos(&app)?;
    let todo = todos.iter_mut().find(|todo| todo.id == id).ok_or("Todoが見つかりません")?;
    todo.completed = !todo.completed;
    write_todos(&app, &todos)
}

#[tauri::command]
fn delete_todo(app: AppHandle, id: String) -> Result<(), String> {
    let mut todos = read_todos(&app)?;
    todos.retain(|todo| todo.id != id);
    write_todos(&app, &todos)
}

#[tauri::command]
fn clear_completed(app: AppHandle) -> Result<(), String> {
    let mut todos = read_todos(&app)?;
    todos.retain(|todo| !todo.completed);
    write_todos(&app, &todos)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![get_todos, add_todo, toggle_todo, delete_todo, clear_completed])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
