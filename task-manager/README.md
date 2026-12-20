# Task Manager

A simple web app for keeping track of things you need to do. Add tasks, edit them, tick them off when they are done, and delete the ones you no longer need. Your list is saved in the browser, so it is still there after a refresh.

## Project explanation

Task Manager is a single-page app built with plain HTML, CSS and JavaScript. It has no backend and no build step, so it runs straight from the files.

**Features**

- Add a task (empty or whitespace-only tasks are ignored)
- Edit a task in place (Enter or Save to keep the change, Escape or Cancel to discard it)
- Delete a task
- Mark a task as complete, and undo it
- Filter the list by All, Active or Completed
- Clear all completed tasks in one click
- See how many tasks are left
- Tasks are saved in the browser with `localStorage`
- Works on phones and desktops, with a light and a dark colour scheme that follow your device setting

**How it works**

The app keeps its tasks in one array. Each task is an object with an `id`, the `text` and a `completed` flag. Every action (add, edit, delete, complete) changes that array, saves it to `localStorage`, and redraws the list. Task text is inserted with `textContent`, so anything a user types is shown as plain text.

## Tech stack

| Part | Used for |
| --- | --- |
| HTML5 | Page structure and the form |
| CSS3 | Layout with flexbox, colours with custom properties, dark mode with `prefers-color-scheme` |
| JavaScript (ES6+) | App logic and DOM updates, with no frameworks or libraries |
| Web Storage (`localStorage`) | Saving tasks in the browser |

There are no dependencies to install.

## How to run the project

You need a modern web browser such as Chrome, Edge, Firefox or Safari.

**Option 1: open the file directly**

1. Get the project folder. Download it, or clone it with Git:
   ```bash
   git clone <repository-url>
   cd task-manager
   ```
2. Open `index.html` in your browser. Double-click the file, or right-click it and choose "Open with" and pick a browser.

**Option 2: run a local server**

Use this if you prefer to view the app at a `localhost` address.

- With Python 3, run this inside the project folder, then open http://localhost:8000:
  ```bash
  python -m http.server 8000
  ```
- With VS Code, install the Live Server extension, right-click `index.html` and choose "Open with Live Server".

**Using the app**

1. Type a task in the box and press Enter or click "Add task".
2. Tick the checkbox to mark a task as complete.
3. Click "Edit" to change a task, or "Delete" to remove it.
4. Use All, Active and Completed to filter, and "Clear completed" to remove finished tasks.

## Project structure

```
task-manager/
├── index.html   # page structure
├── style.css    # styling
├── script.js    # app logic
└── README.md
```

## Notes

- Tasks are stored per browser and per device. Clearing the site data in your browser removes them.
