(() => {
    const desktop = window.matchMedia("(min-width: 901px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;

    let blocks = [];
    let locked = false;
    let lastWheel = 0;
    let lastNative = 0;
    let idleTimer;

    const active = () => desktop.matches && !reduced.matches;
    const topbarHeight = () => document.querySelector(".topbar").offsetHeight;

    const currentIndex = () => {
        const line = topbarHeight() + 4;
        let index = 0;
        blocks.forEach((block, i) => {
            if (block.getBoundingClientRect().top <= line) index = i;
        });
        return index;
    };

    // espera o embalo do touchpad acabar
    const unlockWhenIdle = () => {
        clearTimeout(idleTimer);
        idleTimer = setTimeout(function check() {
            if (performance.now() - lastWheel < 200) {
                idleTimer = setTimeout(check, 60);
                return;
            }
            locked = false;
        }, 150);
    };

    const goTo = (block, alignBottom) => {
        const rect = block.getBoundingClientRect();
        const top = alignBottom
            ? window.scrollY + rect.bottom - window.innerHeight
            : window.scrollY + rect.top - topbarHeight();
        locked = true;
        window.scrollTo({ top, behavior: "smooth" });
        unlockWhenIdle();
    };

    const step = (direction) => {
        const index = currentIndex();
        const rect = blocks[index].getBoundingClientRect();

        if (direction > 0 && rect.bottom > window.innerHeight + 2) return false;
        if (direction < 0 && rect.top < topbarHeight() - 2) return false;

        const next = blocks[index + direction];
        if (!next) return false;

        // embalo da rolagem dentro do bloco alto
        if (performance.now() - lastNative < 300) return true;

        const tall = next.offsetHeight > window.innerHeight - topbarHeight();
        goTo(next, direction < 0 && tall);
        return true;
    };

    const busy = () => !active() || document.querySelector("dialog[open]") || root.querySelector(".topbar.open");

    window.addEventListener("wheel", (event) => {
        if (busy() || event.ctrlKey) return;
        lastWheel = performance.now();
        if (locked) {
            event.preventDefault();
            return;
        }
        if (Math.abs(event.deltaY) < Math.abs(event.deltaX) || event.deltaY === 0) return;
        if (step(Math.sign(event.deltaY))) event.preventDefault();
        else lastNative = performance.now();
    }, { passive: false });

    window.addEventListener("scroll", () => {
        if (locked) unlockWhenIdle();
    }, { passive: true });

    const keys = { PageDown: 1, ArrowDown: 1, " ": 1, PageUp: -1, ArrowUp: -1 };

    window.addEventListener("keydown", (event) => {
        if (busy() || !(event.key in keys) || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.target.closest("input, textarea, select, button, [contenteditable]")) return;
        const direction = event.key === " " && event.shiftKey ? -1 : keys[event.key];
        if (locked || step(direction)) event.preventDefault();
    });

    const setup = () => {
        blocks = [...document.querySelectorAll("main > section, body > footer")];
        root.classList.toggle("paging", active());
    };

    document.addEventListener("DOMContentLoaded", setup);
    desktop.addEventListener("change", setup);
    reduced.addEventListener("change", setup);
})();
