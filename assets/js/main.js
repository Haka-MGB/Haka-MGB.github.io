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

const loadSection = async (id, file) => {
  const target = document.getElementById(id);
  if (!target) return;

  try {
    const response = await fetch(file);
    if (!response.ok) {
      throw new Error(`Could not load ${file}: ${response.status}`);
    }
    target.outerHTML = await response.text();
  } catch (error) {
    console.error(error);
  }
};

loadSection("projects", "sections/projects.html");
loadSection("skills", "sections/skills.html");
loadSection("experience", "sections/experience.html");
