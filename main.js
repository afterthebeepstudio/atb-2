// Shared behavior across every page: mobile nav + active link state.
document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("nav.main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.textContent = isOpen ? "✕" : "☰";
    });
    nav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        toggle.textContent = "☰";
      })
    );
  }

  // Highlight current page in nav
  const here = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("nav.main-nav a[data-page]").forEach((a) => {
    if (a.dataset.page === here) a.classList.add("active");
  });
});
