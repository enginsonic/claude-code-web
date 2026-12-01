const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

const URL = pathToFileURL(path.join(__dirname, "..", "index.html")).href;
let browser, page, errors;

before(async () => { browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined }); });
after(async () => { await browser.close(); });

beforeEach(async () => {
  page = await (await browser.newContext()).newPage(); // contesto nuovo = localStorage pulito
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(URL);
});

const add = async (text) => { await page.fill("#input", text); await page.press("#input", "Enter"); };
const count = () => page.textContent("#count");

test("aggiunge attività e aggiorna il contatore", async () => {
  await add("prima"); await add("seconda");
  assert.equal(await page.locator("li").count(), 2);
  assert.equal(await count(), "2 da fare su 2");
});

test("spunta e elimina", async () => {
  await add("a"); await add("b");
  await page.locator("li input[type=checkbox]").first().check();
  assert.equal(await count(), "1 da fare su 2");
  await page.locator("li button").first().click();
  assert.equal(await count(), "1 da fare su 1");
});

test("persiste dopo il reload", async () => {
  await add("sopravvivo");
  await page.locator("li input[type=checkbox]").check();
  await page.reload();
  assert.equal(await page.locator("li.done").count(), 1);
  assert.equal(await count(), "0 da fare su 1");
});

test("ignora input vuoto o di soli spazi", async () => {
  await page.fill("#input", "   ");
  await page.evaluate(() => document.getElementById("form").requestSubmit());
  assert.equal(await page.locator("li").count(), 0);
});

test("HTML nell'input resta testo (no XSS)", async () => {
  await add("<img src=x onerror=window.pwned=1>");
  assert.equal(await page.locator("li img").count(), 0);
  assert.equal(await page.evaluate(() => window.pwned), undefined);
});

test("localStorage corrotto non rompe l'app", async () => {
  await page.evaluate(() => localStorage.setItem("tasks.v1", "{non json"));
  await page.reload();
  assert.equal(await count(), "0 da fare su 0");
  assert.deepEqual(errors, []);
});

test("filtri: da fare / fatte / tutte", async () => {
  await add("a"); await add("b");
  await page.locator("li input[type=checkbox]").first().check();
  await page.click('[data-filter="open"]');
  assert.equal(await page.locator("li").count(), 1);
  await page.click('[data-filter="done"]');
  assert.equal(await page.locator("li.done").count(), 1);
  await page.click('[data-filter="all"]');
  assert.equal(await page.locator("li").count(), 2);
});

test("cancella completate", async () => {
  await add("a"); await add("b");
  await page.locator("li input[type=checkbox]").first().check();
  await page.click("#clear");
  assert.equal(await page.locator("li").count(), 1);
  assert.equal(await page.locator("#clear").isHidden(), true);
});

test("modifica con doppio click: Enter salva, Escape annulla", async () => {
  await add("vecchio");
  await page.locator("li span").dblclick();
  await page.fill("li input.edit", "nuovo");
  await page.press("li input.edit", "Enter");
  assert.equal(await page.locator("li span").textContent(), "nuovo");
  await page.locator("li span").dblclick();
  await page.fill("li input.edit", "scartato");
  await page.press("li input.edit", "Escape");
  assert.equal(await page.locator("li span").textContent(), "nuovo");
});
