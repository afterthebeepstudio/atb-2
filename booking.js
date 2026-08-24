/* ============================================================
   BOOKING PAGE LOGIC
   - Renders package + add-on choices from js/data.js
   - Calculates a running total + deposit due today
   - Wires up the Square Web Payments SDK for the deposit charge

   ⚠️ SQUARE SETUP — edit these two lines with your own IDs.
   Both are public/safe to expose in front-end code.
   Get them from the Square Developer Dashboard → your app →
   Sandbox or Production tab.
   ============================================================ */
const SQUARE_APP_ID = "REPLACE_WITH_YOUR_SQUARE_APPLICATION_ID"; // e.g. sandbox-sq0idb-xxxx or sq0idp-xxxx
const SQUARE_LOCATION_ID = "REPLACE_WITH_YOUR_SQUARE_LOCATION_ID";

// Where the tokenized card + order details get sent to actually charge
// the card. This must be a server endpoint — see /api/create-payment.js
// and README.md for how to deploy it (Vercel/Netlify function).
const PAYMENT_ENDPOINT = "/api/create-payment";

let selectedPackageId = null;
let selectedDate = null;
let selectedAddonIds = new Set();
let squareCard = null;

function money(n) {
  return n.toLocaleString("en-CA", { style: "currency", currency: "CAD" });
}

function renderPackages() {
  const wrap = document.getElementById("package-options");
  wrap.innerHTML = SITE_DATA.packages
    .map(
      (p, i) => `
    <label class="card pkg-option" data-id="${p.id}">
      <div class="card-msg-tag">MSG ${String(i + 1).padStart(2, "0")}/${String(
        SITE_DATA.packages.length
      ).padStart(2, "0")} — ${p.subtitle}</div>
      ${p.badge ? `<span class="card-badge">${p.badge}</span>` : ""}
      <h3>${p.name}</h3>
      <div class="price">${p.priceLabel}</div>
      <p>${p.description}</p>
      <input type="radio" name="package" value="${p.id}" style="margin-top:auto" />
      <span class="small-note">Select this package</span>
    </label>`
    )
    .join("");

  wrap.querySelectorAll('input[name="package"]').forEach((input) => {
    input.addEventListener("change", (e) => {
      selectedPackageId = e.target.value;
      wrap.querySelectorAll(".pkg-option").forEach((el) => el.style.outline = "");
      e.target.closest(".pkg-option").style.outline = "3px solid var(--rust)";
      updateSummary();
    });
  });
}

function renderAddons() {
  const wrap = document.getElementById("addon-list");
  wrap.innerHTML = SITE_DATA.addons
    .map(
      (a) => `
    <div class="addon-row">
      <div class="addon-info">
        <h4>${a.name}</h4>
        <p>${a.description}</p>
      </div>
      <div class="addon-toggle">
        <span class="addon-price">+${money(a.price)}</span>
        <label class="switch">
          <input type="checkbox" data-addon="${a.id}" />
          <span class="slider"></span>
        </label>
      </div>
    </div>`
    )
    .join("");

  wrap.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
    cb.addEventListener("change", (e) => {
      const id = e.target.dataset.addon;
      if (e.target.checked) selectedAddonIds.add(id);
      else selectedAddonIds.delete(id);
      updateSummary();
    });
  });
}

function currentTotal() {
  const pkg = SITE_DATA.packages.find((p) => p.id === selectedPackageId);
  const pkgTotal = pkg ? pkg.priceValue : 0;
  const addonsTotal = [...selectedAddonIds].reduce((sum, id) => {
    const a = SITE_DATA.addons.find((x) => x.id === id);
    return sum + (a ? a.price : 0);
  }, 0);
  return { pkg, pkgTotal, addonsTotal, total: pkgTotal + addonsTotal };
}

function updateSummary() {
  const { pkg, pkgTotal, addonsTotal, total } = currentTotal();
  const deposit = Math.round(total * SITE_DATA.depositRate * 100) / 100;
  const balance = Math.round((total - deposit) * 100) / 100;

  document.getElementById("summary-package").textContent = pkg ? pkg.name : "—";
  document.getElementById("summary-package-price").textContent = pkg ? money(pkgTotal) : money(0);
  document.getElementById("summary-addons-price").textContent = money(addonsTotal);
  document.getElementById("summary-total").textContent = money(total);
  document.getElementById("summary-deposit").textContent = money(deposit);
  document.getElementById("summary-balance").textContent = money(balance);
  document.getElementById("summary-date").textContent = selectedDate || "Not selected yet";

  const payBtn = document.getElementById("pay-button");
  if (payBtn) payBtn.disabled = !(pkg && selectedDate);
}

async function initSquare() {
  const statusEl = document.getElementById("pay-status");
  if (!window.Square) {
    statusEl.textContent =
      "Square payments aren't loaded. Check your internet connection or the Square SDK script tag.";
    statusEl.classList.add("error");
    return;
  }
  if (SQUARE_APP_ID.startsWith("REPLACE_")) {
    statusEl.textContent =
      "Square isn't configured yet — add your Application ID and Location ID in js/booking.js.";
    statusEl.classList.add("error");
    return;
  }
  try {
    const payments = window.Square.payments(SQUARE_APP_ID, SQUARE_LOCATION_ID);
    squareCard = await payments.card();
    await squareCard.attach("#square-card-container");
  } catch (e) {
    console.error(e);
    statusEl.textContent = "Couldn't load the card form. " + e.message;
    statusEl.classList.add("error");
  }
}

async function handlePayment(e) {
  e.preventDefault();
  const statusEl = document.getElementById("pay-status");
  statusEl.className = "pay-status";
  statusEl.textContent = "";

  const form = document.getElementById("booking-form");
  if (!form.reportValidity()) return;

  const { pkg, total } = currentTotal();
  if (!pkg || !selectedDate) {
    statusEl.textContent = "Choose a package and a date first.";
    statusEl.classList.add("error");
    return;
  }
  if (!squareCard) {
    statusEl.textContent = "Payment form isn't ready yet.";
    statusEl.classList.add("error");
    return;
  }

  const payBtn = document.getElementById("pay-button");
  payBtn.disabled = true;
  payBtn.textContent = "Processing…";

  try {
    const tokenResult = await squareCard.tokenize();
    if (tokenResult.status !== "OK") {
      throw new Error(tokenResult.errors?.[0]?.message || "Card details couldn't be verified.");
    }

    const deposit = Math.round(total * SITE_DATA.depositRate * 100); // cents
    const payload = {
      sourceId: tokenResult.token,
      amount: deposit,
      currency: "CAD",
      note: `Deposit — ${pkg.name} — ${selectedDate}`,
      customer: {
        name: form.fullName.value,
        email: form.email.value,
        phone: form.phone.value,
      },
      booking: {
        date: selectedDate,
        package: pkg.id,
        addons: [...selectedAddonIds],
      },
    };

    const res = await fetch(PAYMENT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || "Payment couldn't be processed.");
    }

    statusEl.textContent =
      "Deposit received — your date is held! A confirmation email is on its way.";
    statusEl.classList.add("success");
    form.reset();
    payBtn.textContent = "Reserved ✓";
  } catch (err) {
    console.error(err);
    statusEl.textContent = err.message || "Something went wrong. Please try again.";
    statusEl.classList.add("error");
    payBtn.disabled = false;
    payBtn.textContent = "Pay deposit & hold my date";
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  renderPackages();
  renderAddons();
  updateSummary();

  const calEl = document.getElementById("booking-calendar");
  if (calEl) {
    initCalendar(calEl, (iso) => {
      selectedDate = iso;
      updateSummary();
    });
  }

  await initSquare();

  const form = document.getElementById("booking-form");
  if (form) form.addEventListener("submit", handlePayment);
});
