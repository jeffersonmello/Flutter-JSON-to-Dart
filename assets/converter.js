"use strict";

(() => {
  const byId = id => document.getElementById(id);
  const input = createEditor("jsonEditor", "json");
  const output = createEditor("outputEditor", "dart", true);
  const className = byId("className");
  const sampleMenu = byId("samples");
  const options = byId("options");
  const settings = Site.settings();
  const draftKey = "json2dartDraft";
  const changeHint = "Use Gerar Dart para ver o código atualizado.";
  let validationTimer;
  let currentExample;
  let filename;

  function setStatus(id, text, state = "") {
    const target = byId(id);
    target.textContent = text;
    target.dataset.state = state;
  }

  function lines(editor) {
    const count = editor.session.getLength();
    return count === 1 ? "1 linha" : count + " linhas";
  }

  function displayCode(code, hint = "") {
    const empty = !code;
    output.setValue(code, -1);
    byId("copyBtn").disabled = empty;
    byId("downloadBtn").disabled = empty;
    byId("outputLines").textContent = empty ? "" : lines(output);
    byId("hint").textContent = hint;
    byId("hint").parentElement.hidden = !empty;
    byId("outputEditor").inert = empty;
    if (empty) {
      setStatus("resultStatus", "Aguardando geração");
      return;
    }
    const classes = [...code.matchAll(/^class (\w+) \{/gm)];
    const root = classes[0][1];
    filename = root.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase() + ".dart";
    const count = classes.length;
    setStatus("resultStatus", count === 1 ? "1 classe gerada" : count + " classes geradas", "ok");
  }

  function parseInput() {
    clearTimeout(validationTimer);
    const text = input.getValue();
    byId("inputLines").textContent = lines(input);
    if (!text.trim()) {
      setStatus("validity", "Sem conteúdo");
      return;
    }
    try {
      const value = JSON.parse(text);
      setStatus("validity", "JSON válido", "ok");
      return value;
    } catch (error) {
      const line = error.message.match(/line (\d+)/i)?.[1];
      setStatus("validity", line ? `JSON inválido na linha ${line}` : "JSON inválido", "error");
    }
  }

  function invalidate() {
    clearTimeout(validationTimer);
    className.removeAttribute("aria-invalid");
    if (byId("hint").textContent !== changeHint) displayCode("", changeHint);
    validationTimer = setTimeout(parseInput, 150);
  }

  function generate(announce = true) {
    className.removeAttribute("aria-invalid");
    const value = parseInput();
    if (value === undefined) {
      const message = input.getValue().trim() ? byId("validity").textContent : "Cole um JSON no editor de entrada.";
      displayCode("", message);
      if (announce) {
        Site.toast(message);
        input.focus();
      }
      return;
    }
    try {
      const code = DartGenerator.generate(className.value, value, settings);
      displayCode(code);
    } catch (error) {
      const message = error instanceof RangeError ? "O JSON é muito grande ou profundo." : error.message;
      displayCode("", message);
      if (announce) Site.toast(message);
      if (message.includes("nome de classe")) {
        className.setAttribute("aria-invalid", "true");
        if (announce) className.focus();
      }
      return;
    }
    if (!announce) return;
    document.querySelector(".expanded .expand")?.click();
    if (matchMedia("(max-width: 820px)").matches) {
      byId("result").scrollIntoView({ block: "nearest" });
    }
    Site.toast("Código Dart gerado.");
  }

  function loadExample(example) {
    currentExample = JSON.stringify(example.data, null, 2);
    className.value = example.name;
    input.setValue(currentExample, -1);
    generate(false);
  }

  examples.forEach(example => {
    const item = document.createElement("button");
    item.innerHTML = `${example.title} <small>${example.name}</small>`;
    item.addEventListener("click", () => {
      loadExample(example);
      sampleMenu.open = false;
    });
    byId("sampleList").append(item);
  });

  function syncOptions() {
    for (const checkbox of options.querySelectorAll("input")) {
      checkbox.disabled = checkbox.name === "generateToRawJson" && !settings.importJson;
      checkbox.checked = !checkbox.disabled && settings[checkbox.name];
      checkbox.parentElement.title = checkbox.disabled ? "Ative a importação de dart:convert nas configurações." : "";
    }
  }
  syncOptions();
  options.addEventListener("change", ({ target }) => {
    settings[target.name] = target.checked;
    Site.saveSettings(settings);
    if (output.getValue()) generate(false);
  });

  document.addEventListener("click", event => {
    for (const menu of [sampleMenu, options]) {
      if (!menu.contains(event.target)) menu.open = false;
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      for (const menu of [sampleMenu, options]) {
        if (menu.open) {
          menu.open = false;
          menu.querySelector("summary").focus();
        }
      }
    }
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      event.stopPropagation();
      options.open = sampleMenu.open = false;
      generate();
    }
  }, true);

  byId("formatJsonBtn").addEventListener("click", () => {
    const value = parseInput();
    if (value === undefined) return Site.toast(byId("validity").textContent);
    const wasGenerated = Boolean(output.getValue());
    input.selectAll();
    input.insert(JSON.stringify(value, null, 2));
    input.navigateFileStart();
    if (wasGenerated) generate(false);
    else parseInput();
    Site.toast("JSON formatado.");
  });
  byId("clearJsonBtn").addEventListener("click", () => {
    input.selectAll();
    input.remove();
    parseInput();
    input.focus();
  });
  byId("generateBtn").addEventListener("click", () => generate());

  byId("copyBtn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(output.getValue());
      Site.toast("Código copiado.");
    } catch {
      output.focus();
      output.selectAll();
      Site.toast("Código selecionado. Use o comando de copiar do seu dispositivo.");
    }
  });

  byId("downloadBtn").addEventListener("click", () => {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([output.getValue()], { type: "text/plain;charset=utf-8" }));
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });

  if (/Mac|iPhone|iPad/.test(navigator.platform)) byId("shortcut").textContent = "⌘";
  setupExpandButtons();
  input.on("paste", () => {
    if (input.getValue() === currentExample && input.selection.isEmpty()) input.selectAll();
  });
  input.on("change", invalidate);
  className.addEventListener("input", invalidate);

  // Mantém a entrada na aba ao consultar outras páginas do site.
  window.addEventListener("pagehide", () => {
    try {
      sessionStorage.setItem(draftKey, JSON.stringify({ name: className.value, json: input.getValue() }));
    } catch {
      // O editor funciona mesmo se o navegador bloquear o armazenamento.
    }
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) {
      Object.assign(settings, Site.settings());
      syncOptions();
      generate(false);
    }
  });
  let draft;
  try {
    draft = JSON.parse(sessionStorage.getItem(draftKey));
    sessionStorage.removeItem(draftKey);
  } catch {
    draft = null;
  }
  const requested = new URLSearchParams(location.search).get("exemplo");
  const sample = examples.find(item => item.name === requested);
  if (sample || !draft) {
    loadExample(sample || examples[0]);
    if (sample && location.protocol !== "file:") history.replaceState(null, "", location.pathname);
  } else {
    className.value = draft.name;
    currentExample = examples.map(item => JSON.stringify(item.data, null, 2)).find(text => draft.json === text);
    input.setValue(draft.json, -1);
    generate(false);
  }
})();
