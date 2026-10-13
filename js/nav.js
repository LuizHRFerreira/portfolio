document.addEventListener("DOMContentLoaded", () => {
    const links = document.querySelectorAll(".topbar-links a");

    // o destino de link que cruza o meio da tela é a seção atual
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            links.forEach((link) => {
                const current = link.getAttribute("href") === `#${entry.target.id}`;
                link.classList.toggle("active", current);
                // leitores de tela anunciam o link da seção atual
                if (current) link.setAttribute("aria-current", "location");
                else link.removeAttribute("aria-current");
            });
        });
    }, { rootMargin: "-50% 0px -50% 0px" });

    links.forEach((link) => observer.observe(document.querySelector(link.getAttribute("href"))));
});
