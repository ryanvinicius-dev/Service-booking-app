const form = document.getElementById("booking-form");
const list = document.getElementById("appointments-list");
const counter = document.getElementById("counter");
const feedback = document.getElementById("feedback-msg");
const dateInput = document.getElementById("booking-date");

const today = new Date().toISOString().split("T")[0];
dateInput.min = today;
dateInput.value = today;

let appointments = JSON.parse(localStorage.getItem("service_bookings")) || [];

function showFeedback(message, type) {
  feedback.textContent = message;
  feedback.className = "feedback " + type;
  setTimeout(function () {
    feedback.className = "feedback hidden";
  }, 3500);
}

function saveAndRender() {
  localStorage.setItem("service_bookings", JSON.stringify(appointments));
  renderAppointments();
}

function renderAppointments() {
  list.innerHTML = "";
  counter.textContent = appointments.length;

  if (appointments.length === 0) {
    list.innerHTML =
      '<li class="appointment-item"><span>No appointments scheduled yet.</span></li>';
    return;
  }

  const sorted = [...appointments].sort(function (a, b) {
    return (a.date + " " + a.time).localeCompare(b.date + " " + b.time);
  });

  sorted.forEach(function (item) {
    const li = document.createElement("li");
    li.className = "appointment-item";
    li.innerHTML =
      '<div class="appointment-info">' +
      "<strong>" +
      item.client +
      " - " +
      item.service +
      "</strong>" +
      "<span>" +
      item.date +
      " at " +
      item.time +
      "</span>" +
      "</div>" +
      '<button class="btn-delete" data-id="' +
      item.id +
      '">Cancel</button>';
    list.appendChild(li);
  });
}

form.addEventListener("submit", function (e) {
  e.preventDefault();

  const client = document.getElementById("client-name").value.trim();
  const service = document.getElementById("service-type").value;
  const date = dateInput.value;
  const time = document.getElementById("booking-time").value;

  const isDuplicate = appointments.some(function (app) {
    return app.date === date && app.time === time;
  });

  if (isDuplicate) {
    showFeedback(
      "This time slot is already booked for the selected date.",
      "error"
    );
    return;
  }

  appointments.push({
    id: Date.now(),
    client: client,
    service: service,
    date: date,
    time: time,
  });

  form.reset();
  dateInput.value = today;
  showFeedback("Appointment confirmed!", "success");
  saveAndRender();
});

list.addEventListener("click", function (e) {
  if (e.target.classList.contains("btn-delete")) {
    const id = Number(e.target.dataset.id);
    appointments = appointments.filter(function (app) {
      return app.id !== id;
    });
    saveAndRender();
  }
});

renderAppointments();