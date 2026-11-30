"use strict";

const venues = {
  arena: { name: "Johan Cruijff ArenA", colour: "#525b60", walk: 9 },
  ziggo: { name: "Ziggo Dome", colour: "#8ca8b6", walk: 10 },
  afas: { name: "AFAS Live", colour: "#c4b391", walk: 3 }
};
const keys = Object.keys(venues);
const byId = id => document.getElementById(id);
const day = byId("day");
const marker = byId("now");
const chart = byId("chart");
const number = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 });
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC"
});

function minutes(time) {
  const [hours, mins] = time.split(":").map(Number);
  return hours * 60 + mins;
}
function clock(value) {
  const minute = (value % 1440 + 1440) % 1440;
  const hh = String(Math.floor(minute / 60)).padStart(2, "0");
  const mm = String(minute % 60).padStart(2, "0");
  return hh + ":" + mm;
}
function timeLabel(value) {
  return clock(value) + (value >= 1440 ? " +1d" : value < 0 ? " −1d" : "");
}
function asDate(key) {
  return new Date(key + "T12:00:00Z");
}

function prepare(raw, i) {
  function fail() { throw new Error("Check event " + (i + 1) + " in events.js. See the format in README.md."); }
  if (!raw || typeof raw !== "object" || !Object.hasOwn(venues, raw.venue)
      || typeof raw.name !== "string" || !raw.name.trim()
      || !Number.isFinite(raw.weight) || raw.weight <= 0
      || !/^https?:\/\//i.test(raw.source) || !/^\d{4}-\d{2}-\d{2}$/.test(raw.date)) fail();
  const date = asDate(raw.date);
  if (!Number.isFinite(+date) || date.toISOString().slice(0, 10) !== raw.date) fail();
  if (![raw.doors, raw.start, raw.end].every(t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t))) fail();
  const doors = minutes(raw.doors);
  let start = minutes(raw.start);
  if (start < doors) start += 1440;
  let end = minutes(raw.end);
  while (end < start) end += 1440;
  if (end === start || end - doors >= 1440) fail();
  return { ...raw, doorsAt: doors, startsAt: start, endsAt: end };
}

// Smooth, finite wave. Both halves meet at 1 at the peak.
function wave(t, begin, peak, end) {
  if (t <= begin || t >= end) return 0;
  const distance = t < peak ? (peak - t) / (peak - begin) : (t - peak) / (end - peak);
  return (1 + Math.cos(Math.PI * distance)) / 2;
}

function contribution(t, event) {
  const walk = venues[event.venue].walk;
  const begin = event.doorsAt - 40 - walk;
  const end = event.startsAt + 5 - walk;
  const peak = Math.max(begin + 5, end - 45);
  const leaving = event.endsAt + walk;
  // Equal area for the two directions. A shorter departure window gives a taller peak.
  const inbound = wave(t, begin, peak, end) * 70 / (end - begin);
  const outbound = wave(t, leaving, leaving + 15, leaving + 70);
  return event.weight * (inbound + outbound);
}

function model(events) {
  const first = Math.floor(Math.min(...events.map(e => e.doorsAt - 90)) / 60) * 60;
  const last = Math.ceil(Math.max(...events.map(e => e.endsAt + 85)) / 60) * 60;
  const points = [];
  for (let t = first; t <= last; t += 5) {
    const values = { arena: 0, ziggo: 0, afas: 0 };
    for (const e of events) values[e.venue] += contribution(t, e);
    points.push({ t, values, total: keys.reduce((sum, k) => sum + values[k], 0) });
  }
  const peak = points.reduce((a, b) => a.total >= b.total ? a : b);
  return { events, first, last, points, peak };
}

const days = new Map();
let selected;
let ceiling;
function dot(key) {
  const el = document.createElement("span");
  el.className = "dot";
  el.style.setProperty("--dot", venues[key].colour);
  el.setAttribute("aria-hidden", "true");
  return el;
}
function eventRow(e) {
  const row = document.createElement("tr");
  const title = row.insertCell();
  const link = document.createElement("a");
  link.textContent = e.name;
  link.href = e.source;
  const venue = document.createElement("small");
  venue.textContent = venues[e.venue].name;
  title.append(dot(e.venue), link, venue);
  for (const time of [e.doorsAt, e.startsAt, e.endsAt]) {
    const cell = row.insertCell();
    cell.className = "time";
    cell.textContent = timeLabel(time);
  }
  return row;
}
const margins = { left: 29, right: 20, top: 24, bottom: 30 };
const localClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Amsterdam", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23"
});
function amsterdamTime(instant = new Date()) {
  const part = Object.fromEntries(localClock.formatToParts(instant).map(p => [p.type, p.value]));
  return { date: [part.year, part.month, part.day].join("-"), minute: Number(part.hour) * 60 + Number(part.minute) };
}
function minuteOnForecast(date, now) {
  // Calendar-day difference in UTC avoids using the viewer's time zone.
  return Math.round((asDate(now.date) - asDate(date)) / 86400000) * 1440 + now.minute;
}
function updateMarker() {
  if (!selected) return;
  const t = minuteOnForecast(day.value, amsterdamTime());
  marker.hidden = t < selected.first || t > selected.last;
  if (marker.hidden) return;
  const {left, right, top, bottom} = margins;
  const width = chart.clientWidth - left - right;
  const height = chart.clientHeight - top - bottom;
  const pos = (t - selected.first) / 5;
  const before = selected.points[Math.floor(pos)].total;
  const after = selected.points[Math.ceil(pos)].total;
  const total = before + (after - before) * (pos % 1);
  const x = left + width * (t - selected.first) / (selected.last - selected.first);
  marker.style.left = x + "px";
  marker.style.top = top + "px";
  marker.style.height = height + "px";
  marker.style.setProperty("--offset", (1 - total / ceiling) * height + "px");
  const label = byId("now-label");
  label.textContent = "Now " + clock(t % 1440);
  const half = label.offsetWidth / 2;
  label.style.left = (Math.max(half, Math.min(chart.clientWidth - half, x)) - x) + "px";
}
function draw() {
  if (!selected) return;
  const w = chart.clientWidth, h = chart.clientHeight;
  const ratio = window.devicePixelRatio || 1;
  chart.width = Math.round(w * ratio);
  chart.height = Math.round(h * ratio);
  const ctx = chart.getContext("2d");
  ctx.scale(ratio, ratio);
  const { left, right, top, bottom } = margins;
  const x = t => left + (t - selected.first) / (selected.last - selected.first) * (w - left - right);
  const y = n => h - bottom - n / ceiling * (h - bottom - top);
  ctx.font = "11px monospace";
  ctx.lineWidth = 1;
  ctx.textAlign = "right";
  for (let tick = 0; tick <= ceiling; tick += ceiling / 4) {
    ctx.fillStyle = "#5f686a";
    ctx.fillText(number.format(tick), left - 6, y(tick) + 4);
    ctx.strokeStyle = "#dce0df";
    ctx.beginPath(); ctx.moveTo(left, y(tick)); ctx.lineTo(w - right, y(tick)); ctx.stroke();
  }
  const bases = selected.points.map(() => 0);
  for (const key of keys) {
    ctx.beginPath();
    selected.points.forEach((p, i) => {
      const height = y(bases[i] + p.values[key]);
      if (i === 0) ctx.moveTo(x(p.t), height);
      else ctx.lineTo(x(p.t), height);
    });
    for (let i = bases.length - 1; i >= 0; i--) {
      ctx.lineTo(x(selected.points[i].t), y(bases[i]));
      bases[i] += selected.points[i].values[key];
    }
    ctx.closePath();
    ctx.fillStyle = venues[key].colour;
    ctx.fill();
  }
  ctx.fillStyle = "#5f686a";
  ctx.textAlign = "center";
  const hoursPerLabel = Math.max(1, Math.ceil((selected.last - selected.first) / 60 * 52 / (w - left - right)));
  for (let t = selected.first; t <= selected.last; t += 60 * hoursPerLabel) {
    ctx.fillText(clock(t), x(t), h - 9);
  }
  updateMarker();
}
function showDay() {
  selected = days.get(day.value);
  chart.setAttribute("aria-label", "Estimated event crowding on " + day.selectedOptions[0].text
    + ". Highest around " + timeLabel(selected.peak.t) + ", " + number.format(selected.peak.total) + " relative units.");
  byId("events").replaceChildren(...selected.events.map(eventRow));
  draw();
}
function startApp() {
  if (!Array.isArray(window.EVENTS)) throw new Error("The event list could not be read. Check events.js for missing commas or quotation marks.");
  if (!window.EVENTS.length) throw new Error("No event dates have been added yet.");
  const events = window.EVENTS.map(prepare);
  for (const date of [...new Set(events.map(e => e.date))].sort()) {
    days.set(date, model(events.filter(e => e.date === date).sort((a,b) => a.startsAt - b.startsAt)));
    day.add(new Option(dateFormat.format(asDate(date)), date));
  }
  ceiling = Math.max(4, 4 * Math.ceil(Math.max(...Array.from(days.values(), d => d.peak.total)) / 4));
  byId("forecast").hidden = false;
  const now = amsterdamTime();
  const dates = [...days.keys()];
  const active = dates.find(date => {
    const t = minuteOnForecast(date, now);
    const forecast = days.get(date);
    return t >= forecast.first && t <= forecast.last;
  });
  day.value = active || dates.find(date => date >= now.date) || dates[dates.length - 1];
  showDay();
  day.addEventListener("change", showDay);
  window.setInterval(updateMarker, 15000);
  document.addEventListener("visibilitychange", updateMarker);
  window.addEventListener("resize", draw);
}
try { startApp(); }
catch (error) {
  byId("status").textContent = error.message;
  day.disabled = true;
  byId("forecast").hidden = true;
}
