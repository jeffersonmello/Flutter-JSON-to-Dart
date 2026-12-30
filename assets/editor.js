"use strict";

function createEditor(id, language, readOnly = false) {
  const container = document.getElementById(id);
  const editor = ace.edit(container);
  editor.setOptions({
    readOnly,
    useWorker: false,
    tabSize: 2,
    wrap: true,
    showPrintMargin: false,
    displayIndentGuides: false,
    highlightActiveLine: false,
    highlightGutterLine: false,
    showFoldWidgets: false,
    fontFamily: '"JetBrains Mono", monospace',
    enableMobileMenu: true,
  });
  // Usa apenas as opções do conversor e mantém o painel Dart em modo de leitura.
  editor.commands.removeCommand("showSettingsMenu");
  // O modo Dart do Ace não distingue import e nomes de classes de outros identificadores.
  if (language === "dart") {
    const DartMode = ace.require("ace/mode/dart").Mode;
    const mode = new DartMode();
    mode.HighlightRules = class extends mode.HighlightRules {
      constructor() {
        super();
        this.$rules.start.unshift(
          { token: "keyword", regex: /import\b/ },
          { token: "entity.name", regex: /[A-Z]\w*/ },
        );
      }
    };
    editor.session.setMode(mode);
  } else {
    editor.session.setMode("ace/mode/json");
    editor.setOption("placeholder", "Cole seu JSON aqui");
  }
  const input = editor.textInput.getElement();
  input.setAttribute("aria-label", language === "dart" ? "Código Dart" : "JSON de entrada");
  container.setAttribute("aria-readonly", readOnly);
  input.setAttribute("aria-readonly", readOnly);
  function resize() {
    editor.renderer.setPadding(container.clientWidth < 430 ? 12 : 18);
    editor.resize();
  }
  new ResizeObserver(resize).observe(container);
  document.fonts.ready.then(() => {
    editor.renderer.updateFontSize();
    resize();
  });
  return editor;
}

function setupExpandButtons() {
  const panels = document.querySelectorAll(".panel");
  const siblings = document.querySelectorAll(".site-header, .site-footer .wrap, main > :not(.editors)");
  panels.forEach(panel => {
    const button = panel.querySelector(".expand");
    const label = button.getAttribute("aria-label");
    button.addEventListener("click", () => {
      const expanded = panel.classList.toggle("expanded");
      button.innerHTML = Site.icon(expanded ? "collapse" : "expand");
      button.title = expanded ? "Restaurar editor (Esc)" : "Expandir editor";
      button.setAttribute("aria-label", expanded ? "Restaurar editor" : label);
      for (const el of [...siblings, ...panels]) {
        if (el !== panel) el.inert = expanded;
      }
      button.focus({ preventScroll: true });
    });
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !event.defaultPrevented) {
      document.querySelector(".expanded .expand")?.click();
    }
  });
}
