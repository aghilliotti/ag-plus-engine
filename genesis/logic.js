import { endpoints } from "./doors.js";

// Work against a draft. Applying a circuit with several connections produces
// one history entry. Closing the dialog always discards uncommitted changes.
export function editLogic(project, selected, apply) {
  const dialog = document.getElementById("logic-editor");
  const nodes = endpoints(project),
    byId = new Map(nodes.map((n) => [n.id, n]));
  const rules = structuredClone(project.doors ?? []);
  let current = rules.findIndex(
    (r) => r.door === selected || r.switches.includes(selected),
  );
  if (current < 0) current = 0;

  function add(parent, kind, text = "", className = "") {
    const e = document.createElement(kind);
    e.className = className;
    e.textContent = text;
    parent.append(e);
    return e;
  }
  function button(parent, label, action, name = "") {
    const e = add(parent, "button", label);
    e.onclick = action;
    if (name) e.setAttribute("aria-label", name);
    return e;
  }
  function available() {
    const used = new Set(rules.flatMap((r) => [r.door, ...r.switches]));
    return nodes.filter((n) => !used.has(n.id));
  }
  function insert() {
    const free = available();
    const door =
      free.find((n) => n.id === selected) ??
      free.find((n) => n.solid) ??
      free[0];
    const trigger =
      free.find((n) => n !== door && !n.solid) ?? free.find((n) => n !== door);
    if (!trigger) return;
    current = rules.length;
    rules.push({ door: door.id, switches: [trigger.id], mode: "all" });
    draw();
  }
  function draw() {
    dialog.replaceChildren();
    const heading = add(dialog, "div", "", "logic-head");
    add(heading, "strong", "Door logic");
    const create = button(heading, "+ Add rule", insert);
    create.disabled = rules.length >= 32 || available().length < 2;
    add(
      dialog,
      "p",
      "Link visible meshes without children or actions. Each object can belong to one rule.",
    );
    const tabs = add(dialog, "div", "", "logic-tabs");
    rules.forEach((r, i) => {
      const tab = button(tabs, r.door, () => {
        current = i;
        draw();
      });
      tab.setAttribute("aria-pressed", current === i);
    });
    const r = rules[current];
    if (!r) {
      add(
        dialog,
        "p",
        create.disabled
          ? "Add at least two unused objects, then return here. Try the Tide Lock sample for a wired puzzle."
          : "Select Add rule to connect switches to a door.",
        "logic-empty",
      );
    } else {
      const free = available();
      const graph = add(dialog, "div", "", "circuit");
      const sources = add(graph, "div", "", "circuit-part"),
        gate = add(graph, "div", "", "circuit-gate"),
        target = add(graph, "div", "", "circuit-part");
      function picker(parent, id, label, update) {
        const line = add(parent, "div", "", "logic-line");
        const node = byId.get(id),
          mat = project.scene.materials?.find((m) => m.id === node.material);
        const swatch = add(line, "i");
        swatch.style.background =
          "rgb(" +
          (mat?.color ?? [1, 1, 1])
            .map((x) => Math.round(Math.pow(x, 1 / 2.2) * 255))
            .join(",") +
          ")";
        const menu = add(line, "select");
        menu.setAttribute("aria-label", label);
        for (const n of [node, ...free]) menu.add(new Option(n.id, n.id));
        menu.value = id;
        menu.onchange = () => {
          update(menu.value);
          draw();
        };
        return line;
      }
      add(sources, "h2", "Click switches");
      r.switches.forEach((id, i) => {
        const line = picker(
          sources,
          id,
          "Switch " + (i + 1),
          (next) => (r.switches[i] = next),
        );
        if (i > 0)
          button(
            line,
            "↑",
            () => {
              [r.switches[i], r.switches[i - 1]] = [
                r.switches[i - 1],
                r.switches[i],
              ];
              draw();
            },
            "Move switch " + (i + 1) + " up",
          );
        if (r.switches.length > 1)
          button(
            line,
            "×",
            () => {
              r.switches.splice(i, 1);
              draw();
            },
            "Remove switch " + (i + 1),
          );
      });
      button(sources, "+ Switch", () => {
        r.switches.push(free[0].id);
        draw();
      }).disabled = !free.length || r.switches.length >= 8;
      add(gate, "h2", "Condition");
      const mode = add(gate, "select");
      mode.setAttribute("aria-label", "Condition");
      for (const [key, label] of [
        ["all", "All"],
        ["any", "Any"],
        ["sequence", "In order"],
      ])
        mode.add(new Option(label, key));
      mode.value = r.mode;
      mode.onchange = () => {
        r.mode = mode.value;
        draw();
      };
      add(target, "h2", "Open door");
      picker(target, r.door, "Door", (id) => (r.door = id));
      add(target, "small", "Solid until opened");
      const info = add(dialog, "div", "", "logic-head");
      add(
        info,
        "span",
        {
          all: "Press each switch once, in any order.",
          any: "One switch is enough to open the door.",
          sequence:
            "Press switches from top to bottom. A mistake resets this rule.",
        }[r.mode],
      );
      button(info, "Remove rule", () => {
        rules.splice(current, 1);
        current = 0;
        draw();
      });
    }
    const warning = add(dialog, "p", "", "logic-error");
    warning.setAttribute("role", "alert");
    const actions = add(dialog, "div", "", "logic-actions");
    button(actions, "Cancel", () => dialog.close());
    button(actions, "Apply logic", () => {
      const next = structuredClone(project);
      next.doors = rules;
      for (const rule of rules)
        next.scene.nodes.find((n) => n.id === rule.door).solid = true;
      const message = apply(next, r?.door ?? selected);
      if (message) warning.textContent = message;
      else dialog.close();
    }).className = "primary";
  }
  if (!rules.length && nodes.length >= 2) insert();
  else draw();
  dialog.showModal();
}
