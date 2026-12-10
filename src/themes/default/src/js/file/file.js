// The bottom close button disappears with its panel. Move focus before hiding it.
document.addEventListener("hide.bs.collapse", (event) => {
  const panel = event.target;
  if (
    !(panel instanceof Element) ||
    !panel.matches(".bcl-file .collapse") ||
    event.defaultPrevented ||
    !panel.contains(document.activeElement)
  ) {
    return;
  }

  const trigger = Array.from(
    panel.closest(".bcl-file").querySelectorAll('button[data-bs-toggle="collapse"]'),
  ).find(
    (button) =>
      !panel.contains(button) &&
      !button.disabled &&
      button.getAttribute("aria-controls") === panel.id,
  );

  trigger?.focus();
});
