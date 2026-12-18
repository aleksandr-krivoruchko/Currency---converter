// Курси НБУ: скільки гривень коштує 1 одиниця валюти
const API = "https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json";
const CODES = ["USD", "EUR", "PLN"];

const refs = {
  giveEl: document.querySelector("#give-value"),
  takeEl: document.querySelector("#take-value"),
  selectEl: document.querySelector("#select"),
  dateEl: document.querySelector("#rate-date"),
};

const rates = {};

refs.giveEl.addEventListener("input", onGiveInput);
refs.takeEl.addEventListener("input", onTakeInput);
refs.selectEl.addEventListener("change", onGiveInput);

init();

async function init() {
  try {
    const [today, previous] = await Promise.all([
      fetchRates(),
      fetchRates(yesterday()),
    ]);

    CODES.forEach((code) => {
      const current = today[code];
      if (!current) return;
      rates[code] = current.rate;

      const el = document.querySelector(`[data-value="${code}"]`);
      el.textContent = current.rate.toFixed(2);

      const prev = previous[code];
      if (prev && prev.rate !== current.rate) {
        el.classList.add(current.rate > prev.rate ? "top" : "bottom");
      }
    });

    const anyRate = today[CODES[0]];
    if (anyRate) refs.dateEl.textContent = `Курс НБУ на ${anyRate.exchangedate}`;
  } catch (error) {
    refs.dateEl.textContent = "Не вдалося завантажити курси. Спробуйте пізніше.";
    console.error(error);
  }
}

async function fetchRates(date) {
  const url = date ? `${API}&date=${date}` : API;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const list = await response.json();
  return Object.fromEntries(list.map((item) => [item.cc, item]));
}

function yesterday() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
}

function currentRate() {
  return rates[refs.selectEl.value];
}

function onGiveInput() {
  const rate = currentRate();
  if (!rate || refs.giveEl.value === "") {
    refs.takeEl.value = "";
    return;
  }
  refs.takeEl.value = (Number(refs.giveEl.value) / rate).toFixed(2);
}

function onTakeInput() {
  const rate = currentRate();
  if (!rate || refs.takeEl.value === "") {
    refs.giveEl.value = "";
    return;
  }
  refs.giveEl.value = (Number(refs.takeEl.value) * rate).toFixed(2);
}
