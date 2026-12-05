// Scroll-reveal: elements with [data-reveal] fade/slide in when they scroll into view.
//   data-reveal           -> fade up (default)
//   data-reveal="left"    -> slide in from the left
//   data-reveal="right"   -> slide in from the right
//   data-reveal="zoom"    -> fade in with a slight zoom
// Children of a [data-reveal-stagger] parent appear one after another.
(function () {
    const root = document.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // No animation support or user prefers less motion: show everything as-is
    if (reduceMotion || !('IntersectionObserver' in window)) return;

    // Only hide elements once we know the script is running (no-JS users still see content)
    root.classList.add('reveal-ready');

    document.addEventListener('DOMContentLoaded', function () {
        document.querySelectorAll('[data-reveal-stagger]').forEach(function (group) {
            group.querySelectorAll(':scope > [data-reveal]').forEach(function (child, i) {
                child.style.setProperty('--reveal-delay', (i * 150) + 'ms');
            });
        });

        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-revealed');
                    observer.unobserve(entry.target); // animate only once
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

        document.querySelectorAll('[data-reveal]').forEach(function (el) {
            observer.observe(el);
        });
    });
})();
