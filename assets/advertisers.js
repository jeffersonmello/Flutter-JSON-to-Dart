"use strict";

const form = document.getElementById("advertiserForm");
const proposal = document.getElementById("proposal");
form.addEventListener("input", () => { proposal.hidden = true; });
form.addEventListener("submit", async event => {
  event.preventDefault();
  const { name, email, company, message } = Object.fromEntries(new FormData(form));
  const text = `Proposta de anúncio no JSON2Dart — ${company}\n\n${message}\n\n${name}\n${email}`;
  try {
    await navigator.clipboard.writeText(text);
    Site.toast("Proposta copiada. Envie pelo canal de contato escolhido.");
  } catch {
    proposal.hidden = false;
    proposal.value = text;
    proposal.select();
    Site.toast("Selecione e copie sua proposta abaixo.");
  }
});
