document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("section, footer").forEach((block) => {
        block.querySelectorAll(".fade-in").forEach((el, i) => el.style.setProperty("--i", i));
    });

    // observa o bloco, não o elemento, para a animação se repetir
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            const block = entry.target;
            block.querySelectorAll(".fade-in").forEach((el) => el.classList.toggle("visible", entry.isIntersecting));
        });
    }, { rootMargin: "-20% 0px -20% 0px" });

    document.querySelectorAll("section, footer").forEach((block) => observer.observe(block));
});
