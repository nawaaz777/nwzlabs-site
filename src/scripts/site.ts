/**
 * Header, menu, sample questions, and the FAQ.
 * The script never calls the network. The first sample state is already in the HTML.
 */

export function start() {
  const root = document.documentElement;
  if (root.dataset.ready === "true") return;
  root.dataset.ready = "true";

  settleHeader();
  bindMenu();
  bindSample();
  bindQuestions();
}

function settleHeader() {
  const header = document.querySelector<HTMLElement>("[data-header]");
  if (!header?.classList.contains("is-overlay")) return;

  const onScroll = () => {
    header.classList.toggle("is-settled", window.scrollY > 8);
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function bindMenu() {
  const header = document.querySelector<HTMLElement>("[data-header]");
  const overlay = document.querySelector<HTMLElement>("[data-menu]");
  const openButton = document.querySelector<HTMLButtonElement>("[data-menu-open]");
  const closeButton = document.querySelector<HTMLButtonElement>("[data-menu-close]");
  if (!header || !overlay || !openButton || !closeButton) return;

  const focusable = () =>
    [...overlay.querySelectorAll<HTMLElement>("a, button")].filter(
      (el) => !el.hasAttribute("disabled"),
    );

  const open = () => {
    overlay.hidden = false;
    openButton.setAttribute("aria-expanded", "true");
    document.body.classList.add("menu-open");
    closeButton.focus();
  };

  const close = () => {
    overlay.hidden = true;
    openButton.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
    openButton.focus();
  };

  openButton.addEventListener("click", open);
  closeButton.addEventListener("click", close);

  overlay.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      overlay.hidden = true;
      openButton.setAttribute("aria-expanded", "false");
      document.body.classList.remove("menu-open");
    });
  });

  document.addEventListener("keydown", (event) => {
    if (overlay.hidden) return;

    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }

    if (event.key !== "Tab") return;
    const items = focusable();
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) return;

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
}

function bindSample() {
  const still = document.querySelector<HTMLElement>("[data-still]");
  if (!still) return;

  const live = still.querySelector<HTMLElement>("[data-live]");

  still.querySelectorAll<HTMLButtonElement>("[data-moment]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.moment;
      if (!id) return;
      const lines = (button.dataset.lines ?? "").split(",").filter(Boolean);

      still.querySelectorAll<HTMLElement>("[data-for]").forEach((el) => {
        el.toggleAttribute("hidden", el.dataset.for !== id);
      });

      still.querySelectorAll<HTMLButtonElement>("[data-moment]").forEach((el) => {
        el.setAttribute("aria-pressed", el.dataset.moment === id ? "true" : "false");
      });

      still.querySelectorAll<HTMLElement>("[data-line]").forEach((el) => {
        el.classList.toggle("is-on", lines.includes(el.dataset.line ?? ""));
      });

      const reply = still.querySelector<HTMLElement>(`[data-reply][data-for="${id}"]`);
      if (live && reply) live.textContent = reply.textContent?.trim() ?? "";
    });
  });
}

function bindQuestions() {
  document.querySelectorAll<HTMLButtonElement>("[data-faq-button]").forEach((button) => {
    button.addEventListener("click", () => {
      const panelId = button.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      const open = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", open ? "false" : "true");
      if (panel) panel.hidden = open;
    });
  });
}
