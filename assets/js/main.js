/* ===== Shared layout + behaviour for every page ===== */
(function () {
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  window.VS = { store };

  // ----- Theme (applied early to avoid flash) -----
  const prefersDark = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = store.get("vs-theme", prefersDark ? "dark" : "light");
  document.documentElement.dataset.theme = theme;

  const page = document.body.dataset.page || "";
  const links = [
    ["index.html", "Home", "home"],
    ["articles.html", "Articles", "articles"],
    ["tools.html", "Creator Tools", "tools"],
    ["gear.html", "Gear Guide", "gear"],
    ["about.html", "About", "about"],
    ["contact.html", "Contact", "contact"],
  ];

  // ----- Header -----
  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="container">
      <a href="index.html" class="logo"><span class="logo-mark">▶</span> VlogStart</a>
      <nav class="main-nav" id="mainNav" aria-label="Main">
        ${links.map(([h, t, k]) => `<a href="${h}" class="${k === page ? "active" : ""}">${t}</a>`).join("")}
      </nav>
      <div class="header-actions">
        <button class="icon-btn" id="themeBtn" aria-label="Toggle dark mode">${theme === "dark" ? "☀️" : "🌙"}</button>
        <button class="icon-btn menu-toggle" id="menuBtn" aria-label="Open menu" aria-expanded="false">☰</button>
      </div>
    </div>`;
  document.body.prepend(header);

  // ----- Footer -----
  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <a href="index.html" class="logo"><span class="logo-mark">▶</span> VlogStart</a>
          <p style="color:var(--muted);margin-top:12px;max-width:300px">The free, all-in-one starting point for new YouTube vloggers. Learn, plan, shoot, edit and grow.</p>
        </div>
        <div><h4>Learn</h4><ul>
          <li><a href="articles.html">All articles</a></li>
          <li><a href="articles.html?cat=Planning">Planning</a></li>
          <li><a href="articles.html?cat=Filming">Filming</a></li>
          <li><a href="articles.html?cat=Growth">Growth</a></li>
        </ul></div>
        <div><h4>Tools</h4><ul>
          <li><a href="tools.html#planner">Vlog planner</a></li>
          <li><a href="tools.html#titles">Title generator</a></li>
          <li><a href="tools.html#checklist">Upload checklist</a></li>
          <li><a href="gear.html">Gear guide</a></li>
        </ul></div>
        <div><h4>Company</h4><ul>
          <li><a href="about.html">About us</a></li>
          <li><a href="contact.html">Contact</a></li>
          <li><a href="about.html#faq">FAQ</a></li>
          <li><a href="https://www.youtube.com/creators/" target="_blank" rel="noopener">YouTube Creators ↗</a></li>
        </ul></div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} VlogStart. Made for new creators.</span>
        <span>Not affiliated with YouTube or Google.</span>
      </div>
    </div>`;
  document.body.append(footer);

  // ----- Extras: back-to-top + toast -----
  const top = document.createElement("button");
  top.className = "back-top"; top.ariaLabel = "Back to top"; top.textContent = "↑";
  top.onclick = () => scrollTo({ top: 0, behavior: "smooth" });
  document.body.append(top);
  addEventListener("scroll", () => top.classList.toggle("show", scrollY > 500), { passive: true });

  const toastEl = document.createElement("div");
  toastEl.className = "toast"; document.body.append(toastEl);
  let tt;
  window.VS.toast = (msg) => {
    toastEl.textContent = msg; toastEl.classList.add("show");
    clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove("show"), 2400);
  };

  // ----- Interactions -----
  document.getElementById("themeBtn").addEventListener("click", (e) => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    e.currentTarget.textContent = next === "dark" ? "☀️" : "🌙";
    store.set("vs-theme", next);
  });
  const nav = document.getElementById("mainNav");
  const menuBtn = document.getElementById("menuBtn");
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.textContent = open ? "✕" : "☰";
  });

  // Reveal on scroll
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } }), { threshold: .12 })
    : null;
  window.VS.reveal = (root = document) => root.querySelectorAll(".reveal:not(.visible)").forEach((el) => io ? io.observe(el) : el.classList.add("visible"));
  window.VS.reveal();

  // Newsletter forms (any form with .newsletter)
  document.querySelectorAll("form.newsletter").forEach((f) => {
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = f.querySelector("input").value.trim();
      const err = f.parentElement.querySelector(".error");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { if (err) err.textContent = "Please enter a valid email address."; return; }
      if (err) err.textContent = "";
      const subs = store.get("vs-subscribers", []);
      if (!subs.includes(email)) subs.push(email);
      store.set("vs-subscribers", subs);
      f.reset();
      window.VS.toast("🎉 You're subscribed! Weekly tips coming your way.");
    });
  });

  // Animated counters
  document.querySelectorAll("[data-count]").forEach((el) => {
    const end = +el.dataset.count, suffix = el.dataset.suffix || "";
    let n = 0; const step = Math.max(1, Math.ceil(end / 40));
    const t = setInterval(() => { n = Math.min(end, n + step); el.textContent = n + suffix; if (n >= end) clearInterval(t); }, 30);
  });
})();

/* Shared helper to render an article card */
function articleCard(a) {
  return `
  <a class="card post-card reveal" href="article.html?id=${a.id}">
    <div class="post-thumb" style="background:${a.color}">${a.emoji}</div>
    <div class="post-body">
      <div class="post-meta"><span class="tag">${a.category}</span><span>${a.readTime} min read</span><span>· ${a.level}</span></div>
      <h3>${a.title}</h3>
      <p>${a.excerpt}</p>
    </div>
  </a>`;
}
