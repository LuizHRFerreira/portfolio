document.addEventListener("DOMContentLoaded", () => {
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

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const openDialog = (id) => {
        const dialog = document.getElementById(id);
        dialog.showModal();
        dialog.scrollTop = 0;
        dialog.querySelectorAll("video").forEach((video) => {
            if (reduced) {
                video.controls = true;
                video.preload = "metadata";
            } else {
                video.play().catch(() => {});
            }
        });
    };

    document.querySelectorAll("[data-dialog]").forEach((button) => {
        button.addEventListener("click", () => openDialog(button.dataset.dialog));

        button.closest(".card").addEventListener("click", (event) => {
            if (event.target.closest("a, button")) return;
            openDialog(button.dataset.dialog);
        });
    });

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
        dialog.addEventListener("close", () => dialog.querySelectorAll("video").forEach((video) => video.pause()));
        dialog.addEventListener("click", (event) => {
            if (event.target === dialog) dialog.close();
        });
    });
});
