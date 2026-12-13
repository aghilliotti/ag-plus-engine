// These helpers are embedded in the exported game without the editor. Use a
// separate storage key per ruleset and campaign. Changing the selected editing
// view alone must not make a player's save disappear.
export async function checkpointKey(game, digest = globalThis.crypto?.subtle) {
  const { active, checkpoints, ...content } = game;
  const bytes = new TextEncoder().encode(JSON.stringify(content));
  const hash = new Uint8Array(await digest.digest("SHA-256", bytes));
  return (
    "ag-genesis:progress:v1:" +
    Array.from(hash, (n) => n.toString(16).padStart(2, "0")).join("")
  );
}

export function checkpointStore(
  key,
  size,
  notify,
  storage = () => localStorage,
) {
  let snapshot,
    disabled = false,
    initial = 0;
  function unavailable(
    message = "Local saves unavailable. Playing without saving.",
  ) {
    disabled = true;
    notify(message);
  }
  try {
    snapshot = storage().getItem(key);
    if (snapshot !== null) {
      let record;
      try {
        if (snapshot.length < 512) record = JSON.parse(snapshot);
      } catch {}
      if (
        record?.version === 1 &&
        record.key === key &&
        record.size === size &&
        Number.isInteger(record.index) &&
        record.index > 0 &&
        record.index < size
      ) {
        initial = record.index;
      } else notify("Invalid checkpoint ignored.");
    }
  } catch {
    unavailable();
  }
  return {
    initial,
    save(index) {
      if (disabled || !Number.isInteger(index) || index < 0 || index >= size)
        return;
      try {
        const store = storage();
        if (store.getItem(key) !== snapshot) {
          unavailable("Checkpoint changed elsewhere. Reload to use it.");
          return;
        }
        const next = index
          ? JSON.stringify({ version: 1, key, size, index })
          : null;
        if (next === snapshot) return;
        if (index) store.setItem(key, next);
        else store.removeItem(key);
        snapshot = next;
        notify(
          index
            ? "Level " + (index + 1) + " saved locally."
            : "Checkpoint cleared.",
        );
      } catch {
        unavailable("Could not update the local checkpoint.");
      }
    },
  };
}

// No gameplay input listeners are installed until the player makes a choice.
// Escape safely resumes without destroying the checkpoint.
export function chooseStart(game, index) {
  if (!index) return Promise.resolve(0);
  return new Promise((resolve) => {
    const dialog = document.createElement("dialog");
    dialog.setAttribute("aria-labelledby", "resume-title");
    dialog.setAttribute("aria-describedby", "resume-description");
    const title = document.createElement("h2");
    title.id = "resume-title";
    title.textContent = "Resume " + game.title + "?";
    const detail = document.createElement("p");
    detail.id = "resume-description";
    detail.textContent =
      "Level " +
      (index + 1) +
      " of " +
      game.levels.length +
      " · " +
      game.levels[index].title +
      ". Starting fresh clears this game's checkpoint in this browser.";
    const resume = document.createElement("button"),
      fresh = document.createElement("button");
    resume.textContent = "Resume";
    resume.autofocus = true;
    fresh.textContent = "Start fresh";
    dialog.append(title, detail, resume, fresh);
    document.body.append(dialog);
    function finish(freshStart) {
      dialog.remove();
      document.querySelector("canvas").focus();
      resolve(freshStart ? 0 : index);
    }
    resume.onclick = () => finish(false);
    fresh.onclick = () => finish(true);
    dialog.oncancel = (e) => {
      e.preventDefault();
      finish(false);
    };
    try {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else {
        dialog.open = true;
        resume.focus();
      }
    } catch {
      finish(false);
    }
  });
}
