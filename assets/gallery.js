"use strict";

(() => {
  const input = createEditor("jsonEditor", "json", true);
  const output = createEditor("outputEditor", "dart", true);
  const tabs = document.querySelector("#sampleTabs");

  function selectExample(example) {
    for (const tab of tabs.children) {
      tab.setAttribute("aria-pressed", tab.value === example.name);
    }
    document.querySelector("#tryExample").href = "index.html?exemplo=" + example.name;
    input.setValue(JSON.stringify(example.data, null, 2), -1);
    output.setValue(DartGenerator.generate(example.name, example.data, Site.settings()), -1);
  }

  for (const example of examples) {
    const tab = document.createElement("button");
    tab.textContent = example.title;
    tab.value = example.name;
    tab.addEventListener("click", () => selectExample(example));
    tabs.append(tab);
  }
  selectExample(examples[0]);
  setupExpandButtons();
})();
