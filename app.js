{
  const $ = (s) => document.querySelector(s);
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const state = Object.fromEntries(TICKETS.map((t) => [t.id, { ran: [], wrong: [], solved: false }]));
  let current = TICKETS[0];

  function wall() {
    $("#wall").replaceChildren(...Array.from({ length: 12 }, (_, i) => {
      const t = TICKETS.find((x) => x.pc === i);
      if (!t) return el("span", { className: "pc on" }, el("i"));
      const s = state[t.id];
      const b = el("button", { className: "pc " + (s.solved ? "on fixed" : "down"), type: "button" }, el("i"), el("b", { textContent: s.solved ? "Fixed" : "Ticket " + (TICKETS.indexOf(t) + 1) }));
      b.setAttribute("aria-label", `${t.title}${s.solved ? ", fixed" : ""}`);
      b.onclick = () => { open(t); $("#desk").scrollIntoView(); };
      return b;
    }));
    const left = TICKETS.filter((t) => !state[t.id].solved).length;
    $("#status").textContent = left ? `${12 - left} of 12 PCs working` : "All 12 working. Nice shift.";
  }

  function tabs() {
    $("#tabs").replaceChildren(...TICKETS.map((t) => {
      const b = el("button", { type: "button", id: "tab-" + t.id }, el("span", { textContent: t.title }), el("small", { textContent: state[t.id].solved ? "Closed" : "Open" }));
      b.setAttribute("aria-pressed", t === current);
      b.onclick = () => open(t);
      return b;
    }));
  }

  function note(t) {
    const s = state[t.id];
    const cause = t.causes.find((c) => c.right).text;
    return [`Issue: ${t.title}`, `Cause: ${cause}`, "", "Checked:", ...(s.ran.length ? s.ran.map((id) => "- " + t.checks.find((c) => c.id === id).ask) : ["- Nothing. Lucky guess."]), "", "Fix: " + t.fix].join("\n");
  }

  function draw() {
    const t = current, s = state[t.id];
    $("#title").textContent = t.title;
    $("#from").textContent = t.from;
    $("#quote").textContent = t.quote;
    $("#source").textContent = t.source;

    $("#checks").replaceChildren(...t.checks.map((c) => {
      const b = el("button", { type: "button", textContent: c.ask, disabled: s.ran.includes(c.id) });
      b.onclick = () => { s.ran.push(c.id); draw(); $("#screen").scrollTop = 1e6; $("#causes button")?.scrollIntoView({ block: "nearest" }); };
      return b;
    }));

    $("#screen").replaceChildren(...(s.ran.length
      ? s.ran.flatMap((id) => { const c = t.checks.find((x) => x.id === id); return [el("strong", { textContent: c.cmd + "\n" }), c.out + "\n\n"]; })
      : ["Nothing checked yet. Pick a question and the answer shows here."]));

    $("#causes").replaceChildren(...t.causes.map((c) => {
      const missed = s.wrong.includes(c.text);
      const b = el("button", { type: "button", textContent: c.text, disabled: s.solved || missed, className: s.solved && c.right ? "right" : missed ? "missed" : "" });
      b.onclick = () => { if (c.right) s.solved = true; else s.wrong.push(c.text); wall(); tabs(); draw(); };
      return b;
    }));

    const last = t.causes.find((c) => c.text === s.wrong.at(-1));
    $("#feedback").textContent = s.solved ? "" : last ? `Not that one. ${last.why}` : "";

    $("#result").hidden = !s.solved;
    if (!s.solved) return;
    const seen = t.proof.filter((id) => s.ran.includes(id)).length;
    $("#verdict").textContent = seen === t.proof.length ? "That's it, and you had the proof." : "That's it. Here's the proof you skipped.";
    $("#proof").textContent = t.proof.map((id) => t.checks.find((c) => c.id === id)).map((c) => c.ask).join("  ");
    $("#proof").parentElement.hidden = seen === t.proof.length;
    $("#fix").textContent = t.fix;
    $("#lesson").textContent = t.lesson;
    $("#note").textContent = note(t);
    $("#repo").href = "https://github.com/sur3aa/" + t.repo;
    const next = TICKETS.find((x) => !state[x.id].solved);
    $("#next").textContent = next ? "Next ticket: " + next.title : "Message me on LinkedIn";
    $("#next").onclick = () => { if (next) { open(next); $("#desk").scrollIntoView(); } else location.href = "https://www.linkedin.com/in/malik-it"; };
  }

  function open(t) { current = t; tabs(); draw(); }

  $("#copy").onclick = async () => {
    try { await navigator.clipboard.writeText($("#note").textContent); $("#copy").textContent = "Copied"; }
    catch { $("#copy").textContent = "Select the text to copy it"; }
    setTimeout(() => { $("#copy").textContent = "Copy the ticket note"; }, 2000);
  };

  wall(); open(current);
}
