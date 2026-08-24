/* ============================================================
   Booking calendar — vanilla JS, no dependencies.
   Reads /data/availability.json for booked/blocked dates.
   Call initCalendar(el, onSelect) once the DOM is ready.

   NOTE: this reads availability.json as a flat file. It's a good
   fit for a small number of monthly bookings that one person
   manages by hand. If you outgrow that (multiple staff booking
   at once, needing real-time double-booking protection), move
   this to a small database — see README.md.
   ============================================================ */

const DOW = ["S", "M", "T", "W", "T", "F", "S"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function pad(n) { return String(n).padStart(2, "0"); }
function toISODate(y, m, d) { return `${y}-${pad(m + 1)}-${pad(d)}`; }

async function loadAvailability() {
  try {
    const res = await fetch("data/availability.json", { cache: "no-store" });
    if (!res.ok) throw new Error("no availability file");
    return await res.json();
  } catch (e) {
    console.warn("Could not load availability.json — showing all dates open.", e);
    return { bookedDates: [], blockedDates: [] };
  }
}

async function initCalendar(rootEl, onSelect) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let view = { year: today.getFullYear(), month: today.getMonth() };
  let selectedISO = null;
  const availability = await loadAvailability();
  const unavailable = new Set([
    ...(availability.bookedDates || []),
    ...(availability.blockedDates || []),
  ]);

  rootEl.innerHTML = `
    <div class="cal-head">
      <button type="button" class="cal-prev" aria-label="Previous month">&#8592;</button>
      <span class="cal-title"></span>
      <button type="button" class="cal-next" aria-label="Next month">&#8594;</button>
    </div>
    <div class="cal-grid" role="grid"></div>
    <div class="cal-legend">
      <span><i class="legend-dot" style="background:rgba(215,245,228,.5)"></i>Open</span>
      <span><i class="legend-dot" style="background:var(--rust)"></i>Selected</span>
      <span><i class="legend-dot" style="background:rgba(230,64,47,.6)"></i>Booked</span>
    </div>
  `;

  const titleEl = rootEl.querySelector(".cal-title");
  const gridEl = rootEl.querySelector(".cal-grid");

  function render() {
    titleEl.textContent = `${MONTH_NAMES[view.month]} ${view.year}`;
    gridEl.innerHTML = "";
    DOW.forEach((d) => {
      const dow = document.createElement("div");
      dow.className = "dow";
      dow.textContent = d;
      gridEl.appendChild(dow);
    });

    const firstDay = new Date(view.year, view.month, 1).getDay();
    const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
      const empty = document.createElement("div");
      empty.className = "cal-day empty";
      gridEl.appendChild(empty);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const cellDate = new Date(view.year, view.month, d);
      const iso = toISODate(view.year, view.month, d);
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "cal-day";
      cell.textContent = String(d);
      cell.setAttribute("aria-label", iso);

      if (cellDate < today) {
        cell.classList.add("past");
        cell.disabled = true;
      } else if (unavailable.has(iso)) {
        cell.classList.add("booked");
        cell.disabled = true;
      } else {
        cell.classList.add("available");
        if (iso === selectedISO) cell.classList.add("selected");
        cell.addEventListener("click", () => {
          selectedISO = iso;
          render();
          if (typeof onSelect === "function") onSelect(iso);
        });
      }
      gridEl.appendChild(cell);
    }
  }

  rootEl.querySelector(".cal-prev").addEventListener("click", () => {
    view.month -= 1;
    if (view.month < 0) { view.month = 11; view.year -= 1; }
    render();
  });
  rootEl.querySelector(".cal-next").addEventListener("click", () => {
    view.month += 1;
    if (view.month > 11) { view.month = 0; view.year += 1; }
    render();
  });

  render();
}
