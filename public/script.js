const form = document.querySelector("#contactForm");
const statusEl = document.querySelector("#formStatus");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  statusEl.textContent = "Enviando...";
  statusEl.classList.remove("error");

  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());

  try {
    const response = await fetch("/api/contato", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.erro || "Não foi possível enviar sua mensagem.");
    }

    form.reset();
    statusEl.textContent = "Mensagem enviada. Em breve entraremos em contato.";
  } catch (error) {
    statusEl.textContent = error.message;
    statusEl.classList.add("error");
  }
});
