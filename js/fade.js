document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    document.querySelectorAll("section, footer").forEach((block) => {
        block.querySelectorAll(".fade-in").forEach((el, i) => el.style.setProperty("--i", i));
    });

    const countUp = (el) => {
        const target = Number(el.dataset.count);
        if (reduced) return;
        const start = performance.now();
        const step = (now) => {
            const progress = Math.min((now - start) / 900, 1);
            el.textContent = Math.round(progress * target);
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };

    // observa o bloco, não o elemento, para a animação se repetir
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            const block = entry.target;
            const wasVisible = block.classList.contains("in-view");
            block.classList.toggle("in-view", entry.isIntersecting);
            block.querySelectorAll(".fade-in").forEach((el) => el.classList.toggle("visible", entry.isIntersecting));
            if (entry.isIntersecting && !wasVisible) {
                block.querySelectorAll("[data-count]").forEach(countUp);
            }
        });
    }, { rootMargin: "-20% 0px -20% 0px" });

    document.querySelectorAll("section, footer").forEach((block) => observer.observe(block));
});
