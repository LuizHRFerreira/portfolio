document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // numera os elementos de cada bloco para a entrada em sequência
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

    // observa o bloco (que não se move), não cada elemento: assim o deslocamento
    // da própria animação não tira o elemento da tela e a animação se repete
    // toda vez que o bloco volta a aparecer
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
    // vale quando o bloco cruza a faixa central da tela, por mais alto que ele seja
    }, { rootMargin: "-20% 0px -20% 0px" });

    document.querySelectorAll("section, footer").forEach((block) => observer.observe(block));
});
