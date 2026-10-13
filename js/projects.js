document.addEventListener("DOMContentLoaded", () => {
    // filtro da grade de projetos
    const filters = document.querySelectorAll(".projects-filter");
    const cards = document.querySelectorAll(".projects-grid .card");

    filters.forEach((filter) => {
        filter.addEventListener("click", () => {
            filters.forEach((other) => other.setAttribute("aria-pressed", other === filter));
            cards.forEach((card) => {
                card.hidden = filter.dataset.filter !== "todos" && card.dataset.category !== filter.dataset.filter;
            });
        });
    });

    // painel de detalhes de cada projeto acadêmico
    const openDialog = (id) => {
        const dialog = document.getElementById(id);
        dialog.showModal();
        dialog.scrollTop = 0;
    };

    document.querySelectorAll("[data-dialog]").forEach((button) => {
        button.addEventListener("click", () => openDialog(button.dataset.dialog));

        // o cartão inteiro abre os detalhes; os links e botões dentro dele seguem funcionando sozinhos
        button.closest(".card").addEventListener("click", (event) => {
            if (event.target.closest("a, button")) return;
            openDialog(button.dataset.dialog);
        });
    });

    // cartão profissional com site: clicar em qualquer ponto abre o site, como o link "Acessar o site"
    document.querySelectorAll('.projects-grid .card[data-category="profissional"]').forEach((card) => {
        const link = card.querySelector(".card-links a");
        if (!link) return;
        card.classList.add("card-clickable");
        card.addEventListener("click", (event) => {
            if (event.target.closest("a, button")) return;
            window.open(link.href, "_blank", "noopener");
        });
    });

    document.querySelectorAll(".project-dialog").forEach((dialog) => {
        dialog.querySelector(".project-dialog-close").addEventListener("click", () => dialog.close());
        // clique fora do painel (no backdrop) fecha
        dialog.addEventListener("click", (event) => {
            if (event.target === dialog) dialog.close();
        });
    });
});
