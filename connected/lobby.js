import { validRoom, makeRoom } from "./protocol.js";

export function mountLobby(api, container = document.body) {
  const host = document.createElement("div");
  host.style.cssText =
    container === document.body
      ? "position:fixed;right:20px;top:20px;z-index:99;"
      : "display:flex";
  container.append(host);
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `
    <style>
      :host { pointer-events:auto; }
      * { box-sizing:border-box; }
      dialog,button,select,input { background:#102f34; color:#fff9e4; font:600 14px system-ui,sans-serif; border:1px solid #ffffff44; }
      dialog { width:min(345px,92vw); padding:22px; border-radius:22px; box-shadow:0 25px 60px #01191baa; text-align:left; }
      dialog::backdrop { background:#061c2080; }
      button,select,input { height:38px; border-radius:20px; padding:0 14px; }
      button,select { cursor:pointer; }
      button:hover { background:#2b5153; }
      button:focus-visible,input:focus-visible,select:focus-visible { outline:2px solid #ffdf80; }
      h2 { margin:0; font-size:20px; }
      p { color:#cfdfd7; font:400 14px/1.45 system-ui,sans-serif; margin:12px 0; }
      header,section,form { display:flex; align-items:center; justify-content:space-between; gap:8px; }
      input { width:100%; min-width:0; font-family:monospace; letter-spacing:.1em; text-transform:uppercase; }
      label { display:block; margin:18px 0 6px; }
      strong { color:#ffdf80; letter-spacing:.11em; font:700 19px monospace; }
      [hidden] { display:none; }
      #new,#copy { background:#ffdf80; color:#102f34; }
      #status,#progress { color:#ffdf80; }
      #quest { margin:14px 0; padding:14px; background:#194247; border-radius:16px; }
      #quest h3 { margin:0; font-size:16px; color:#fff9e4; }
      #quest p { margin:7px 0; font-size:13px; }
      #enlist { background:#a7ecd4; color:#102f34; }
      #enlist[aria-pressed="true"] { color:#fff9e4; background:transparent; }
      @media(max-width:520px){#open {font-size:12px; padding:0 9px;} dialog{padding:16px;} }
    </style>
    <button id="open" aria-haspopup="dialog">Crew</button>
    <dialog aria-label="Journey crew">
      <header><h2>Travel together</h2><button id="done">Done</button></header>
      <p>See fellow travelers in the archipelago. Share movement and optionally link two beacons. Each player keeps their own progress.</p>
      <div id="setup">
        <section>
          <select aria-label="Connection" id="mode"><option value="online">Online</option><option value="tabs">Tabs</option></select>
          <button id="new">Create room</button>
        </section>
        <p id="hint"></p>
        <label for="room">Have a room code?</label>
        <form><input autocomplete="off" maxlength="8" id="room" placeholder="8 letters or digits"><button>Join</button></form>
      </div>
      <p id="status" role="status"></p>
      <section id="joined" hidden><strong></strong><button id="copy">Copy invite</button></section>
      <p id="privacy" hidden>Anyone with this link can join. Share it only with your crew.</p>
      <div id="quest" hidden>
        <h3>Twin Beacons</h3>
        <p>Join with a friend. Hold Shell Temple in the west and Wind Temple in the east at the same time for three seconds.</p>
        <p>Unlock teal wings and 30% faster flight for everyone in the quest while the room lasts.</p>
        <p id="progress" role="status"></p>
        <button id="enlist" aria-pressed="false">Join beacon quest</button>
      </div>
      <button id="leave" hidden>Leave room</button>
    </dialog>`;
  const $ = (selector) => root.querySelector(selector);
  const dialog = $("dialog"),
    mode = $("#mode"),
    room = $("#room"),
    note = $("#status");
  $("#open").onclick = () => dialog.showModal();
  $("#done").onclick = () => {
    dialog.close();
    root.activeElement?.blur();
  };
  dialog.onclose = () => root.activeElement?.blur();
  for (const event of ["keydown", "keyup", "pointerdown", "pointerup"])
    host.addEventListener(event, (e) => e.stopPropagation());
  mode.onchange = () =>
    ($("#hint").textContent =
      mode.value === "tabs"
        ? "Use tabs in this browser on the same site. Tabs can share local saves."
        : "Use a Connected server for up to eight players.");
  if (location.protocol === "file:") {
    mode.disabled =
      $("#new").disabled =
      room.disabled =
      $("form button").disabled =
        true;
    $("#hint").textContent =
      "This offline copy is single player. Run npm run connected from the source folder and open Journey on the server to play with others.";
  } else mode.onchange();
  $("#new").onclick = () => api.join(makeRoom(), mode.value);
  $("form").onsubmit = (e) => {
    e.preventDefault();
    const code = room.value.trim().toUpperCase();
    if (validRoom(code)) api.join(code, mode.value);
    else note.textContent = "Use eight characters from A–Z and 2–9.";
  };
  $("#enlist").onclick = () => api.enlist(!api.status().participating);
  $("#leave").onclick = () => api.leave();
  $("#copy").onclick = async () => {
    const s = api.status();
    const invite = new URL(location.href);
    invite.hash = "crew=" + s.mode + "-" + s.room;
    try {
      await navigator.clipboard.writeText(invite.href);
      $("#copy").textContent = "Copied";
    } catch {
      note.textContent =
        "Clipboard unavailable. Share the room code above with players using the same site and connection.";
    }
  };
  const unsubscribe = api.subscribe((s) => {
    const joined = s.state === "joined",
      idle = ["solo", "error"].includes(s.state);
    $("#open").textContent = joined
      ? "Crew · " + s.count
      : idle
        ? "Crew"
        : "Crew …";
    $("#setup").hidden = !idle;
    $("#joined").hidden = $("#privacy").hidden = !joined;
    $("#leave").hidden = idle;
    $("#quest").hidden = !(joined && s.beacons);
    $("#enlist").textContent = s.participating
      ? "Leave beacon quest"
      : "Join beacon quest";
    $("#enlist").setAttribute("aria-pressed", String(s.participating));
    const quest = s.challenge;
    $("#progress").textContent = !quest
      ? ""
      : quest.paused
        ? "Signal lost · Hold your position"
        : quest.won
          ? "Both beacons lit. Your wings are ready."
          : quest.shell && quest.wind
            ? "Hold both temples · " + quest.remaining + "s"
            : quest.shell
              ? "Shell lit · Reach Wind Temple"
              : quest.wind
                ? "Wind lit · Reach Shell Temple"
                : "Waiting for both temples";
    $("strong").textContent = s.room;
    if (!joined) $("#copy").textContent = "Copy invite";
    note.textContent = joined
      ? (s.mode === "tabs" ? "Tabs" : "Online") + " · " + s.count + " / 8"
      : {
          joining: "Connecting…",
          reconnecting: "Reconnecting…",
          error: s.reason,
          solo: "",
        }[s.state];
  });
  // Require an explicit join before sending movement to an invitation.
  const invite = /^#crew=(online|tabs)-([A-Z2-9]{8})$/.exec(location.hash);
  if (invite && !mode.disabled) {
    mode.value = invite[1];
    mode.onchange();
    room.value = invite[2];
    dialog.showModal();
  }
  return () => {
    unsubscribe();
    dialog.close();
    host.remove();
  };
}
