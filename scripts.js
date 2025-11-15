// Seletores principais
const form = document.querySelector(".form");
const dateInput = document.querySelector("#date");
const clientInput = document.querySelector("#client");
const hoursList = document.querySelector("#hours");

// Listas de períodos no painel lateral
const periodMorning = document.querySelector("#period-morning");
const periodAfternoon = document.querySelector("#period-afternoon");
const periodNight = document.querySelector("#period-night");

// Armazena o horário selecionado
let selectedHour = null;

// Carregar agendamentos salvos
let schedules = JSON.parse(localStorage.getItem("schedules")) || {};

// -------------------------------
// Função para selecionar horário
// -------------------------------
hoursList.addEventListener("click", (event) => {
  const li = event.target;

  if (!li.classList.contains("hour-available")) return;

  document.querySelectorAll(".hour-available").forEach((h) => {
    h.classList.remove("hour-selected");
  });

  li.classList.add("hour-selected");
  selectedHour = li.getAttribute("value");
});

// -------------------------------
// Validação do formulário
// -------------------------------
form.addEventListener("submit", (event) => {
  event.preventDefault();

  const date = dateInput.value;
  const client = clientInput.value.trim();

  if (!date) {
    alert("Selecione uma data.");
    return;
  }

  if (!selectedHour) {
    alert("Selecione um horário disponível.");
    return;
  }

  if (client.length < 2) {
    alert("Digite um nome válido.");
    return;
  }

  // Verificar se a data existe
  if (!schedules[date]) schedules[date] = {};

  // Verificar se o horário já foi ocupado
  if (schedules[date][selectedHour]) {
    alert("Este horário já está agendado!");
    return;
  }

  // Registrar agendamento
  schedules[date][selectedHour] = client;

  // Salvar no localStorage
  localStorage.setItem("schedules", JSON.stringify(schedules));

  alert(`Agendamento realizado para ${client} às ${selectedHour}.`);

  // Atualizar painel lateral
  renderSchedules(date);

  // Limpar seleção
  clientInput.value = "";
  selectedHour = null;
  document.querySelectorAll(".hour-selected").forEach((h) => {
    h.classList.remove("hour-selected");
  });
});

// -------------------------------
// Atualizar painel lateral
// -------------------------------
function renderSchedules(date) {
  // limpar listas
  periodMorning.innerHTML = "";
  periodAfternoon.innerHTML = "";
  periodNight.innerHTML = "";

  if (!schedules[date]) return;

  const entries = Object.entries(schedules[date]).sort();

  entries.forEach(([hour, client]) => {
    const li = document.createElement("li");

    li.innerHTML = `
      <strong>${hour}</strong>
      <span>${client}</span>
      <img src="./src/assets/cancel.svg" class="cancel-icon" alt="Cancelar" data-hour="${hour}" data-date="${date}" />
    `;

    if (hour < "12:00") periodMorning.appendChild(li);
    else if (hour < "18:00") periodAfternoon.appendChild(li);
    else periodNight.appendChild(li);
  });
}

// -------------------------------
// Ao mudar a data → atualizar painel
// -------------------------------
dateInput.addEventListener("change", () => {
  const date = dateInput.value;
  renderSchedules(date);
});

// -------------------------------
// Cancelar agendamento
// -------------------------------
document.querySelector(".schedule").addEventListener("click", (event) => {
  if (!event.target.classList.contains("cancel-icon")) return;

  const hour = event.target.dataset.hour;
  const date = event.target.dataset.date;

  if (confirm("Deseja cancelar este agendamento?")) {
    delete schedules[date][hour];

    if (Object.keys(schedules[date]).length === 0) {
      delete schedules[date];
    }

    localStorage.setItem("schedules", JSON.stringify(schedules));

    renderSchedules(dateInput.value);
  }
});
