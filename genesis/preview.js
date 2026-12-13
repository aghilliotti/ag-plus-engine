// Run an exported snapshot in an opaque origin. Never grant allow-same-origin:
// the game must have no access to the editor DOM or the user's saved progress.
export function setupPreview(build) {
  const byId = (id) => document.getElementById(id);
  const open = byId("preview"),
    dialog = byId("game-preview"),
    screen = byId("preview-screen"),
    loading = screen.querySelector("p"),
    size = byId("preview-size"),
    narrow = byId("preview-narrow");
  let frame;
  const measure = new ResizeObserver(() => {
    if (frame?.isConnected)
      size.textContent = frame.clientWidth + " × " + frame.clientHeight;
  });
  function close() {
    dialog.close();
  }
  byId("preview-close").onclick = close;
  dialog.onclose = () => {
    measure.disconnect();
    frame?.remove();
    frame = null;
    open.focus({ preventScroll: true });
  };
  narrow.onclick = () => {
    const active = screen.classList.toggle("narrow");
    narrow.setAttribute("aria-pressed", String(active));
  };
  // Keyboard events inside the game don't bubble out of the iframe.
  window.addEventListener("message", (event) => {
    if (
      dialog.open &&
      frame?.contentWindow &&
      event.source === frame.contentWindow &&
      event.origin === "null" &&
      event.data === "genesis:close-preview"
    )
      close();
  });
  open.onclick = async () => {
    loading.hidden = false;
    loading.textContent = "Preparing game…";
    size.textContent = "";
    dialog.showModal();
    const next = document.createElement("iframe");
    frame = next;
    next.title = "Standalone game";
    next.setAttribute("sandbox", "allow-scripts");
    try {
      const html = await build();
      // Closing or reopening while the local SDK loads cancels this handoff.
      if (!dialog.open || frame !== next) return;
      next.srcdoc = html.replace(
        /<\/html>$/,
        `<script>
addEventListener("keydown", e => {
  if (e.key === "Escape") {
    e.preventDefault();
    parent.postMessage("genesis:close-preview", "*");
  }
});
<\/script></html>`,
      );
      loading.hidden = true;
      screen.append(next);
      measure.observe(next);
      next.focus();
    } catch (error) {
      if (dialog.open && frame === next)
        loading.textContent = "Preview unavailable. " + error.message;
    }
  };
}
