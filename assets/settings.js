"use strict";

(() => {
  const form = document.getElementById("settingsForm");
  const fields = form.querySelectorAll("input, select, textarea");
  const raw = form.elements.generateToRawJson;
  const convert = form.elements.importJson;
  const hint = document.getElementById("rawHint");
  const originalHint = hint.innerHTML;

  function syncRawMethods() {
    raw.disabled = !convert.checked;
    if (raw.disabled) raw.checked = false;
    hint.innerHTML = raw.disabled ? "Ative a importação de <code>dart:convert</code> para usar esta opção." : originalHint;
  }

  function populate(values) {
    for (const field of fields) {
      if (field.type === "checkbox") field.checked = values[field.id];
      else field.value = values[field.id];
    }
    syncRawMethods();
  }

  convert.addEventListener("change", syncRawMethods);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const values = Site.settings();
    for (const field of fields) {
      values[field.id] = field.type === "checkbox" ? field.checked : field.value.trim();
    }
    if (Site.saveSettings(values)) Site.toast("Configurações salvas.");
  });
  document.getElementById("resetBtn").addEventListener("click", () => {
    if (confirm("Restaurar as configurações padrão do conversor?")) {
      populate(DartGenerator.defaults);
      if (Site.saveSettings(DartGenerator.defaults)) Site.toast("Padrões restaurados.");
    }
  });
  populate(Site.settings());
})();
