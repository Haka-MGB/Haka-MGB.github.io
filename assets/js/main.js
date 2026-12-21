const navWrap = document.getElementById("navWrap");
const year = document.getElementById("year");

if (year) {
  year.textContent = new Date().getFullYear();
}

const updateNav = () => {
  navWrap?.classList.toggle("scrolled", window.scrollY > 20);
};

updateNav();
window.addEventListener("scroll", updateNav, { passive: true });
