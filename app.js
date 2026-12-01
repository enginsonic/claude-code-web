// Stato: unica fonte di verità. La UI è sempre derivata da qui.
const KEY = "tasks.v1";
let tasks = load();

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? []; }
  catch { return []; }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(tasks)); } catch {}
}

const $ = (id) => document.getElementById(id);

function render() {
  const list = $("list");
  list.replaceChildren(...tasks.map((t) => {
    const li = document.createElement("li");
    li.className = t.done ? "done" : "";

    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = t.done;
    box.onchange = () => { t.done = box.checked; update(); };

    const text = document.createElement("span");
    text.textContent = t.text; // textContent, mai innerHTML: niente XSS

    const del = document.createElement("button");
    del.textContent = "elimina";
    del.onclick = () => { tasks = tasks.filter((x) => x.id !== t.id); update(); };

    li.append(box, text, del);
    return li;
  }));
  const open = tasks.filter((t) => !t.done).length;
  $("count").textContent = `${open} da fare su ${tasks.length}`;
}

function update() { save(); render(); }

$("form").onsubmit = (e) => {
  e.preventDefault();
  const text = $("input").value.trim();
  if (!text) return;
  tasks.push({ id: crypto.randomUUID(), text, done: false });
  $("input").value = "";
  update();
};

render();
