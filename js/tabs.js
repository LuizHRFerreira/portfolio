document.addEventListener("DOMContentLoaded", () => {
    const tabs = [...document.querySelectorAll(".projects-tab")];

    const select = (tab, focus) => {
        tabs.forEach((other) => {
            const selected = other === tab;
            other.setAttribute("aria-selected", selected);
            other.tabIndex = selected ? 0 : -1;
            document.getElementById(other.getAttribute("aria-controls")).classList.toggle("active", selected);
        });
        if (focus) tab.focus();
        // volta ao primeiro projeto da aba escolhida
        document.getElementById("projetos").scrollIntoView();
    };

    tabs.forEach((tab, i) => {
        tab.addEventListener("click", () => select(tab, false));
        // setas trocam de aba, como em qualquer grupo de abas
        tab.addEventListener("keydown", (event) => {
            if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
            const step = event.key === "ArrowRight" ? 1 : -1;
            select(tabs[(i + step + tabs.length) % tabs.length], true);
        });
    });
});
