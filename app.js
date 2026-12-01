// Stato: unica fonte di verità. La UI è sempre derivata da qui.
const KEY = "tasks.v1";
let tasks = load();
let filter = "all"; // solo UI, non persistito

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
  const visible = tasks.filter((t) =>
    filter === "all" || (filter === "done") === t.done);
  list.replaceChildren(...visible.map((t) => {
    const li = document.createElement("li");
    li.className = t.done ? "done" : "";

    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = t.done;
    box.onchange = () => { t.done = box.checked; update(); };

    const text = document.createElement("span");
    text.textContent = t.text; // textContent, mai innerHTML: niente XSS
    text.ondblclick = () => edit(t, text);

    const del = document.createElement("button");
    del.textContent = "elimina";
    del.onclick = () => { tasks = tasks.filter((x) => x.id !== t.id); update(); };

    li.append(box, text, del);
    return li;
  }));
  const open = tasks.filter((t) => !t.done).length;
  document.querySelectorAll("#filters button").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.filter === filter)));
  $("clear").hidden = !tasks.some((t) => t.done);
  $("count").textContent = `${open} da fare su ${tasks.length}`;
}

function edit(t, span) {
  const inp = document.createElement("input");
  inp.value = t.text;
  inp.className = "edit";
  let finished = false;
  const finish = (commit) => {
    if (finished) return;
    finished = true;
    const v = inp.value.trim();
    if (commit && v) t.text = v;
    update();
  };
  inp.onkeydown = (e) => {
    if (e.key === "Enter") finish(true);
    else if (e.key === "Escape") finish(false);
  };
  inp.onblur = () => finish(true);
  span.replaceWith(inp);
  inp.focus();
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

document.querySelectorAll("#filters button").forEach((b) => {
  b.onclick = () => { filter = b.dataset.filter; render(); };
});
$("clear").onclick = () => { tasks = tasks.filter((t) => !t.done); update(); };

render();
