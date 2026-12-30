"use strict";

const Site = (() => {
  const repository = "https://github.com/jeffersonmello/Flutter-JSON-to-Dart";
  const paths = {
    moon: '<path d="M20.8 14a9 9 0 0 1-10.7-10.8A9 9 0 1 0 20.8 14Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
    github: '<path fill="currentColor" stroke="none" d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.57.11.78-.25.78-.55v-2.14c-3.2.69-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.72.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.02 1.75 2.69 1.24 3.35.94.1-.74.4-1.25.73-1.54-2.55-.29-5.23-1.27-5.23-5.68 0-1.25.45-2.28 1.19-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.16 1.18a11 11 0 0 1 5.75 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05a4.45 4.45 0 0 1 1.18 3.09c0 4.42-2.69 5.38-5.25 5.67.42.36.78 1.06.78 2.14v3.16c0 .3.21.67.79.55A11.5 11.5 0 0 0 12 .7Z"/>',
    external: '<path d="M6 18 18 6M7 6h11v11"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    x: '<path d="m6 6 12 12M6 18 18 6"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    file: '<path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9ZM13 2v7h7m-10 4-2 2 2 2m4-4 2 2-2 2"/>',
    sliders: '<path d="M3 7h3m6 0h9M3 17h9m6 0h3"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>',
    bolt: '<path fill="currentColor" d="M14 2 4 13h7l-1 9 10-12h-7Z"/>',
    braces: '<path stroke-width="2.5" d="M9 3H8a2.5 2.5 0 0 0-2.5 2.5V9c0 2-1 3-3 3 2 0 3 1 3 3v3.5A2.5 2.5 0 0 0 8 21h1m6-18h1a2.5 2.5 0 0 1 2.5 2.5V9c0 2 1 3 3 3-2 0-3 1-3 3v3.5A2.5 2.5 0 0 1 16 21h-1"/>',
    dart: '<g stroke="none"><path fill="#00d2fc" d="M1 7 7 1h9l7 7v10l-5 5H8l-7-7Z"/><path fill="#0084d8" d="M1 7h12l10 11-5 5H8l-7-7Z"/><path fill="#0759a4" d="M1 7 17 23H8l-7-7Z"/><path fill="#43cdfe" d="M7 1v12l10 10h1l5-5Z"/></g>',
    format: '<path d="M3 5h18M8 10h13M8 15h10M3 20h18M2.5 10l2 2.5-2 2.5"/>',
    trash: '<path d="M3 6h18M9 6V3h6v3m-10 0 1.2 14a1.5 1.5 0 0 0 1.5 1.4h8.6a1.5 1.5 0 0 0 1.5-1.4L19 6m-9 4v7m4-7v7"/>',
    expand: '<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/>',
    collapse: '<path d="M4 8h4V4m8 0v4h4M4 16h4v4m8 0v-4h4"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v1"/>',
    keyboard: '<rect x="1.5" y="5" width="21" height="14" rx="2.5"/><path d="M5 9h.01M8.5 9h.01M12 9h.01M15.5 9h.01M19 9h.01M5 12h.01M8.5 12h.01M12 12h.01M15.5 12h.01M19 12h.01M8.5 15.4h7"/>',
    heart: '<path d="M20.5 5.5a5.5 5.5 0 0 0-7.8 0l-.7.8-.7-.8a5.5 5.5 0 0 0-7.8 7.8L12 21l8.5-7.7a5.5 5.5 0 0 0 0-7.8Z"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    code: '<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
  };

  function icon(name) {
    return `<svg class="icon i-${name}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
  }

  function read(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      toast("Não foi possível salvar neste navegador.");
      return false;
    }
  }

  const settingsKey = "dartConverterSettings";
  function settings() {
    return { ...DartGenerator.defaults, ...read(settingsKey) };
  }

  function saveSettings(value) {
    return write(settingsKey, value);
  }

  let toastTimer;
  function toast(message) {
    const box = document.querySelector(".toast");
    box.textContent = message;
    box.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove("visible"), 3200);
  }

  function initHeader() {
    const pages = { index: "Conversor", examples: "Exemplos", documentation: "Documentação", settings: "Configurações" };
    const links = Object.entries(pages).map(([page, text]) => {
      const active = page === document.body.dataset.page ? ' aria-current="page"' : "";
      return `<a href="${page}.html"${active}>${text}</a>`;
    });
    document.querySelector(".site-header").innerHTML = `
      <a class="skip-link button" href="#main">Pular para o conteúdo</a>
      <div class="wrap">
        <a class="brand" href="index.html"><img src="assets/mark.svg" width="38" height="36" alt="">JSON2Dart</a>
        <nav id="menu" aria-label="Principal">${links.join("")}<a class="mobile-only" href="advertisers.html">Anunciar</a></nav>
        <div class="header-actions">
          <button id="theme"></button>
          <a class="github" href="${repository}" target="_blank" rel="noopener" aria-label="GitHub">${icon("github")}<span>GitHub</span>${icon("external")}</a>
          <button class="mobile-only" id="menuBtn" aria-label="Menu" aria-controls="menu" aria-expanded="false">${icon("menu")}</button>
        </div>
      </div>`;
    const theme = document.querySelector("#theme");
    function updateTheme() {
      const dark = document.documentElement.dataset.theme === "dark";
      theme.innerHTML = icon(dark ? "sun" : "moon");
      theme.title = dark ? "Ativar tema claro" : "Ativar tema escuro";
      theme.setAttribute("aria-label", theme.title);
    }
    updateTheme();
    theme.addEventListener("click", () => {
      const html = document.documentElement;
      html.dataset.theme = html.dataset.theme === "dark" ? "light" : "dark";
      write("json2dartTheme", html.dataset.theme);
      updateTheme();
    });

    const menu = document.querySelector("#menu");
    const button = document.querySelector("#menuBtn");
    function setMenu(open) {
      menu.classList.toggle("open", open);
      button.setAttribute("aria-expanded", open);
      button.innerHTML = icon(open ? "x" : "menu");
    }
    button.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
    document.addEventListener("click", e => {
      if (menu.classList.contains("open") && !e.composedPath().includes(button)) setMenu(false);
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && menu.classList.contains("open")) {
        setMenu(false);
        button.focus();
      }
    });
  }

  async function countVisits() {
    if (!/^https?:$/.test(location.protocol)) return;
    try {
      // Em uma hospedagem estática o PHP é servido como arquivo, sem aceitar POST.
      const info = await fetch("update_visits.php", { method: "HEAD" });
      if (!info.headers.get("content-type")?.includes("application/json")) return;
      const response = await fetch("update_visits.php", { method: "POST" });
      if (!response.ok) return;
      const { totalVisits, lastUpdated } = await response.json();
      if (!Number.isInteger(totalVisits)) return;
      const counter = document.querySelector("#visits");
      counter.textContent = `${totalVisits.toLocaleString("pt-BR")} ${totalVisits === 1 ? "visita" : "visitas"}`;
      if (lastUpdated) counter.title = "Atualizado em " + lastUpdated;
    } catch {
      // A hospedagem estática funciona sem o contador em PHP.
    }
  }

  document.documentElement.dataset.theme = read("json2dartTheme") === "dark" ? "dark" : "light";
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-icon]").forEach(el => { el.outerHTML = icon(el.dataset.icon); });
    initHeader();
    document.querySelector(".site-footer").innerHTML = `
      <div class="wrap">
        <span>© ${new Date().getFullYear()} JSON2Dart</span>
        <span id="visits"></span>
        <a href="${repository}" target="_blank" rel="noopener" title="Dê uma estrela no GitHub">${icon("heart")}Apoiar no GitHub</a>
        <a href="advertisers.html">Anunciar</a>
      </div>
      <div class="toast" role="status"></div>`;
    if (document.body.dataset.page === "index") countVisits();
  });

  return { icon, toast, settings, saveSettings };
})();
