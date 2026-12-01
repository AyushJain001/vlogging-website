/* ===== Creator tools ===== */
const $ = (s) => document.querySelector(s);
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ----- Tabs (with URL hash support) -----
const tabs = document.querySelectorAll("#tabs .chip");
function openTool(id) {
  if (!document.getElementById(id)) id = "planner";
  tabs.forEach((t) => t.classList.toggle("active", t.dataset.tool === id));
  document.querySelectorAll(".tool-panel").forEach((p) => p.classList.toggle("active", p.id === id));
  history.replaceState(null, "", "#" + id);
}
tabs.forEach((t) => t.addEventListener("click", () => openTool(t.dataset.tool)));
addEventListener("hashchange", () => openTool(location.hash.slice(1)));
openTool(location.hash.slice(1));

// ----- Planner (autosave) -----
const planForm = $("#planForm");
const savedPlan = VS.store.get("vs-plan", {});
for (const [k, v] of Object.entries(savedPlan)) if (planForm[k]) planForm[k].value = v;
planForm.addEventListener("input", () => VS.store.set("vs-plan", Object.fromEntries(new FormData(planForm))));
function planText() {
  const f = Object.fromEntries(new FormData(planForm));
  return `VLOG PLAN — ${f.topic || "Untitled"}\nFilming date: ${f.date || "-"}\n\nHOOK\n${f.hook}\n\nKEY MOMENTS\n${f.moments}\n\nSHOT LIST\n${f.shots}\n\nENDING / CTA\n${f.cta}\n\nMade with VlogStart`;
}
$("#copyPlan").onclick = async () => {
  try { await navigator.clipboard.writeText(planText()); VS.toast("Plan copied to clipboard"); } catch { VS.toast("Couldn't copy — try Download"); }
};
$("#downloadPlan").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([planText()], { type: "text/plain" }));
  a.download = "vlog-plan.txt"; a.click(); URL.revokeObjectURL(a.href);
};
$("#clearPlan").onclick = () => { planForm.reset(); VS.store.set("vs-plan", {}); VS.toast("Planner cleared"); };

// ----- Title generator -----
const formats = [
  "I Tried {t} for the First Time 😳", "A Day in My Life: {t}", "{t} on a Budget — Is It Worth It?",
  "Things Nobody Tells You About {t}", "My Honest {t} Experience", "{t}: What Really Happened",
  "24 Hours of {t}", "{t} Vlog | Expectation vs Reality", "Beginner's Guide to {t} (From Someone Who Just Started)",
  "Why I Almost Gave Up on {t}",
];
$("#titleForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const t = esc($("#titleTopic").value.trim().replace(/\b\w/g, (c) => c.toUpperCase()));
  $("#titleList").innerHTML = formats.sort(() => Math.random() - 0.5).slice(0, 6)
    .map((f) => { const x = f.replace("{t}", t); return `<li><span>${x}</span><button class="btn btn-outline btn-sm" data-copy="${x}">Copy</button></li>`; }).join("");
});
document.addEventListener("click", async (e) => {
  const v = e.target.dataset && e.target.dataset.copy;
  if (!v) return;
  const tmp = document.createElement("textarea"); tmp.innerHTML = v;
  try { await navigator.clipboard.writeText(tmp.value); VS.toast("Copied!"); } catch { VS.toast("Couldn't copy"); }
});

// ----- Title checker -----
const powerWords = ["first", "honest", "secret", "best", "worst", "tried", "why", "how", "nobody", "real", "budget", "day", "week", "mistakes", "vs"];
function checkTitle() {
  const v = $("#checkInput").value.trim();
  $("#checkCount").textContent = `${v.length} / 100`;
  const tips = []; let score = 0;
  if (!v) { $("#checkScore").textContent = 0; $("#checkBar").style.width = "0"; $("#checkTips").innerHTML = ""; return; }
  if (v.length >= 30 && v.length <= 60) { score += 30; tips.push(["✅", "Great length (30–60 characters)."]); }
  else tips.push(["⚠️", v.length < 30 ? "A bit short — add more detail or curiosity." : "Over 60 characters may get cut off on phones."]);
  const pw = powerWords.filter((w) => v.toLowerCase().includes(w));
  if (pw.length) { score += 20; tips.push(["✅", `Uses engaging words: ${pw.join(", ")}.`]); } else tips.push(["💡", "Add an engaging word like 'tried', 'honest' or 'first'."]);
  if (/\d/.test(v)) { score += 15; tips.push(["✅", "Numbers make titles specific."]); } else tips.push(["💡", "Try adding a number (e.g. ₹500, 24 hours, 7 days)."]);
  if (v !== v.toUpperCase()) { score += 15; tips.push(["✅", "Not all caps — good, it reads as trustworthy."]); } else tips.push(["⚠️", "ALL CAPS can look spammy."]);
  if (!/vlog\s*#?\d+/i.test(v)) { score += 20; tips.push(["✅", "Descriptive (not just 'Vlog #12')."]); } else tips.push(["⚠️", "'Vlog #N' tells viewers nothing — describe what happens."]);
  $("#checkScore").textContent = score;
  $("#checkBar").style.width = score + "%";
  $("#checkTips").innerHTML = tips.map(([i, t]) => `<li><span>${i} ${t}</span></li>`).join("");
}
$("#checkInput").addEventListener("input", checkTitle);

// ----- Idea generator -----
const ideas = {
  "Student life": ["Study with me: 5-hour exam prep", "What I eat in a day at college", "Hostel room tour", "Day before exams vs day after", "Trying to be productive for 7 days", "How I spend ₹1000 in a week", "First day of semester"],
  Travel: ["24 hours in my own city as a tourist", "Budget trip under ₹3000", "Trying every street food in one market", "Hidden spots near me", "Solo trip for the first time", "Packing for a weekend trip", "Overnight train journey"],
  Food: ["Cooking my mom's recipe for the first time", "Rating every café on my street", "5 meals under ₹100", "Trying viral food trends", "Week of meal prep", "Restaurant vs homemade", "Learning one new dish a day"],
  Fitness: ["Day 1 of my fitness journey", "30-day pushup challenge", "What I eat to build muscle", "Home workout with no equipment", "Trying a 5 AM routine", "Running my first 5K", "Gym beginner mistakes I made"],
  Tech: ["What's on my phone", "Desk setup on a budget", "Testing cheap vs expensive earbuds", "One week without social media", "Apps that changed my productivity", "Unboxing + honest first impressions", "Building my first PC"],
  "Daily life": ["A realistic day in my life", "Sunday reset routine", "Trying a new hobby for a week", "Things I bought this month", "Morning routine (honest version)", "Room makeover on a budget", "Saying yes to everything for a day"],
};
function genIdeas() {
  const list = [...ideas[$("#nicheSel").value]].sort(() => Math.random() - 0.5).slice(0, 5);
  $("#ideaList").innerHTML = list.map((x) => `<li><span>🎬 ${x}</span><button class="btn btn-outline btn-sm" data-copy="${x}">Copy</button></li>`).join("");
}
$("#ideaBtn").onclick = genIdeas;
genIdeas();

// ----- Schedule planner -----
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
function schedule() {
  const h = +$("#hours").value, per = +$("#ctype").value;
  $("#hoursVal").textContent = h;
  const n = Math.max(1, Math.min(7, Math.floor(h / per)));
  const tooFew = h < per;
  const picks = { 1: [6], 2: [2, 6], 3: [0, 3, 5], 4: [0, 2, 4, 6], 5: [0, 1, 3, 4, 6], 6: [0, 1, 2, 3, 4, 6], 7: [0, 1, 2, 3, 4, 5, 6] }[n];
  $("#schedText").innerHTML = tooFew
    ? `With ${h} hrs/week, aim for <b>1 upload every ${Math.ceil(per / h)} weeks</b>, or try a lighter format. Consistency beats frequency!`
    : `Aim for <b>${n} upload${n > 1 ? "s" : ""} per week</b>. Suggested days:`;
  $("#cal").innerHTML = days.map((d, i) => `<div class="${picks.includes(i) ? "on" : ""}">${d}</div>`).join("");
}
$("#hours").oninput = schedule; $("#ctype").onchange = schedule; schedule();

// ----- Checklist -----
const items = [
  "Hook in the first 10 seconds", "Audio is clear, no background noise", "Boring parts cut out",
  "Music is copyright-free", "Captions / subtitles added", "Thumbnail made (big text, clear face)",
  "Title under ~60 characters", "Description with keyword & chapters", "End screen & cards added",
  "Correct playlist chosen", "A Short cut from the vlog", "Shared on Instagram / WhatsApp",
];
let checks = VS.store.get("vs-checks", {});
function renderChecks() {
  $("#checks").innerHTML = items.map((t, i) => `<li><label><input type="checkbox" data-i="${i}" ${checks[i] ? "checked" : ""}/> ${t}</label></li>`).join("");
  const done = items.filter((_, i) => checks[i]).length;
  $("#checkDone").textContent = done; $("#checkTotal").textContent = items.length;
  $("#listBar").style.width = (done / items.length) * 100 + "%";
  if (done === items.length) VS.toast("🚀 Ready to upload!");
}
$("#checks").addEventListener("change", (e) => { checks[e.target.dataset.i] = e.target.checked; VS.store.set("vs-checks", checks); renderChecks(); });
$("#resetChecks").onclick = () => { checks = {}; VS.store.set("vs-checks", checks); renderChecks(); };
renderChecks();
