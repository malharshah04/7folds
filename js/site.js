(() => {
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Builds an element. Text always goes in as text, never as HTML.
  const h = (tag, props = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k in el && k !== "style" ? (el[k] = v) : el.setAttribute(k, v);
    el.append(...kids.filter((kid) => kid != null));
    return el;
  };

  /* Menu on small screens */
  const toggle = $(".menu");
  toggle?.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", open);
    $("#nav").classList.toggle("open", open);
  });

  /* Intro: seven panels that fold away. Shown once per visit. */
  const intro = $("#intro");
  if (intro) {
    let seen = calm;
    try { seen ||= sessionStorage.getItem("intro") === "done"; } catch {}
    if (!seen) {
      intro.showModal();
      const leave = () => {
        if (intro.classList.contains("leave")) return;
        try { sessionStorage.setItem("intro", "done"); } catch {}
        intro.classList.add("leave");
        setTimeout(() => intro.close(), 1100);
      };
      $("button", intro).addEventListener("click", leave);
      intro.addEventListener("cancel", (e) => { e.preventDefault(); leave(); });
    }
  }

  /* Home page slider */
  const slider = $(".slider");
  if (slider) {
    const slides = $$(".slide", slider);
    const dots = $$(".dots button", slider);
    const pause = $(".pause", slider);
    let at = 0, timer;
    const show = (n) => {
      at = (n + slides.length) % slides.length;
      slides.forEach((s, i) => { s.classList.toggle("on", i === at); s.inert = i !== at; });
      dots.forEach((d, i) => d.setAttribute("aria-current", i === at));
    };
    const play = (on) => {
      clearInterval(timer);
      if (on) timer = setInterval(() => document.hidden || $("#intro")?.open || show(at + 1), 6000);
      pause.textContent = on ? "Pause" : "Play";
    };
    dots.forEach((d, i) => d.addEventListener("click", () => { show(i); play(false); }));
    pause.addEventListener("click", () => play(pause.textContent === "Play"));
    show(0); play(!calm);
  }

  /* Location map, larger */
  const map = $("#map");
  if (map) {
    $("#map-open").addEventListener("click", () => map.showModal());
    map.addEventListener("click", (e) => { if (e.target === map || e.target.closest("button")) map.close(); });
  }

  /* Projects */
  const facts = (rows) => h("dl", { className: "facts" },
    ...rows.filter(([, v]) => v).map(([k, v]) => h("div", {}, h("dt", {}, k), h("dd", {}, v))));

  function bars(rows, unit) {
    const max = Math.max(...rows.map((r) => r.value));
    return h("ul", { className: "bars" }, ...rows.map((r) => {
      const bar = h("i"); bar.style.width = `${(r.value / max) * 100}%`;
      return h("li", {}, h("span", {}, r.label), h("span", { className: "track" }, bar), h("b", {}, `${r.value} ${unit}`));
    }));
  }

  function homes(list) {
    const types = ["All", ...new Set(list.map((x) => x.type))];
    const out = h("div", { ariaLive: "polite" });
    const buttons = types.map((t) => h("button", { type: "button", onclick: () => pick(t) }, t));
    const pick = (t) => {
      buttons.forEach((b) => b.setAttribute("aria-pressed", b.textContent === t));
      out.replaceChildren(bars(list.filter((x) => t === "All" || x.type === t)
        .map((x) => ({ label: x.type, value: x.carpet })), "sq ft"));
    };
    pick("All");
    return h("div", {}, h("div", { className: "filters", role: "group", ariaLabel: "Home size" }, ...buttons), out);
  }

  const project = (p) => h("article", { className: "project", id: p.id },
    h("header", { className: "project-top" },
      h("div", { className: "wrap" },
        h("div", {},
          h("p", { className: "status" }, [p.status, p.type?.toLowerCase()].filter(Boolean).join(", ")),
          h("h2", {}, p.name),
          p.registeredName ? h("p", {}, `Registered with MahaRERA as ${p.registeredName}`) : null,
          h("p", { className: "lead" }, p.summary || "")),
        facts([["Location", p.area], ["MahaRERA number", p.rera], ["Site", p.site], ["Wings", p.wings], ["Homes", p.homesCount], ["Listed completion", p.completion]]))),
    h("div", { className: "wrap project-body" },
      p.homes?.length ? h("section", {}, h("h3", {}, "Compare home sizes"), h("p", {}, "Carpet area of each home type."), homes(p.homes)) : null,
      p.nearby?.length ? h("section", {}, h("h3", {}, "What's close by"), h("p", {}, "Distance from the site."),
        bars(p.nearby.map((n) => ({ label: n.place, value: n.km })), "km")) : null,
      p.amenities?.length ? h("section", {}, h("h3", {}, "Amenities"), h("ul", { className: "ticks" }, ...p.amenities.map((a) => h("li", {}, a)))) : null,
      h("section", {}, h("h3", {}, "Good to know"),
        facts([["Address", p.address], ["Developer", p.developer], ["Parking", p.parking]]),
        p.completionNote ? h("p", { className: "note" }, p.completionNote) : null,
        h("a", { className: "btn", href: `enquiry.html?project=${encodeURIComponent(p.id)}` }, `Ask about ${p.name}`))));

  const fill = async (q, name, make) => {
    const el = $(q);
    if (el) el.replaceChildren(...(await Store.list(name)).map(make));
  };
  fill("#projects", "projects", project);
  fill("#team", "team", (m) => h("article", { className: "member" },
    h("div", { className: "mono", ariaHidden: "true" }, m.name.split(" ").map((w) => w[0]).join("").slice(0, 2)),
    h("div", {}, h("h3", {}, m.name), m.focus ? h("p", { className: "status" }, m.focus) : null, h("p", {}, m.bio || ""))));

  /* Enquiry form */
  const form = $("#enquiry");
  if (form) {
    const note = $("#form-note");
    const wanted = new URLSearchParams(location.search).get("project");
    Store.list("projects").then((all) => {
      form.project.append(...all.map((p) => h("option", { value: p.id, selected: p.id === wanted }, p.name)));
    });
    const rules = {
      name: (v) => v || "Enter your name.",
      email: (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "Enter an email address like name@example.com.",
      mobile: (v) => (!v && !form.email.value.trim() ? "Enter a mobile number or an email address, so we can reply."
        : !v || /^[+\d][\d\s()-]{6,18}$/.test(v) || "Enter a mobile number using digits only."),
      message: (v) => v || "Write your question or comment."
    };
    const check = (name) => {
      const input = form.elements[name], result = rules[name](input.value.trim());
      const bad = result && result !== true && result !== input.value.trim() ? result : "";
      $(`#${name}-error`).textContent = bad;
      input.setAttribute("aria-invalid", Boolean(bad));
      return !bad;
    };
    for (const name of Object.keys(rules)) form.elements[name].addEventListener("input", () => {
      if (form.elements[name].getAttribute("aria-invalid") === "true") check(name);
    });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const failed = Object.keys(rules).filter((name) => !check(name));
      if (failed.length) { note.textContent = ""; form.elements[failed[0]].focus(); return; }
      if (form.website.value) return; // filled in only by bots
      if (!Store.connected) {
        note.className = "note warn";
        note.textContent = "Your enquiry wasn't sent, because this form isn't connected to a database yet. What you typed is still here.";
        return;
      }
      const button = $("button[type=submit]", form);
      button.disabled = true; button.textContent = "Sending…";
      const fields = ["name", "email", "mobile", "company", "designation", "address", "country", "project", "message"];
      try {
        await Store.sendEnquiry(Object.fromEntries(fields.map((f) => [f, form.elements[f].value.trim()])));
        form.reset();
        note.className = "note ok";
        note.textContent = "Thank you. Your enquiry has been sent.";
      } catch (error) {
        console.error(error);
        note.className = "note warn";
        note.textContent = "Your enquiry couldn't be sent. Check your connection and try again. What you typed is still here.";
      }
      button.disabled = false; button.textContent = "Send enquiry";
    });
  }
})();
