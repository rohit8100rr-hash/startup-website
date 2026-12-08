/* Editorial Animations: Header Scroll State, Reveal Observer & Magnetic Cursor */
(function () {
  function initHeaderScroll() {
    const header = document.querySelector(".site-header");
    if (!header) return;
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function initScrollReveals() {
    const elements = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    elements.forEach((el) => observer.observe(el));
  }

  function initCustomCursor() {
    const cursor = document.getElementById("custom-cursor");
    if (!cursor || window.matchMedia("(hover: none)").matches) return;

    let mouseX = 0;
    let mouseY = 0;
    let curX = 0;
    let curY = 0;

    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.classList.add("is-active");

      const target = e.target.closest("[data-cursor]");
      if (target) {
        cursor.classList.add("is-expanded");
        cursor.textContent = target.getAttribute("data-cursor") || "View";
      } else {
        cursor.classList.remove("is-expanded");
        cursor.textContent = "";
      }
    });

    document.addEventListener("mouseleave", () => {
      cursor.classList.remove("is-active");
    });

    function animate() {
      curX += (mouseX - curX) * 0.2;
      curY += (mouseY - curY) * 0.2;
      cursor.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`;
      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHeaderScroll();
    initScrollReveals();
    initCustomCursor();
  });

  window.refreshScrollReveals = initScrollReveals;
})();
