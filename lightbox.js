(function () {
  var overlay;
  var imageEl;
  var closeBtn;
  var prevBtn;
  var nextBtn;
  var group = [];
  var index = 0;
  var lastFocus = null;
  var lockedY = 0;
  var touchX = null;
  var touchY = null;

  function isEligible(img) {
    if (!(img instanceof HTMLImageElement)) return false;
    if (!img.getAttribute("src")) return false;
    if (img.closest(".lightbox, .site-header, header, nav, .contact-icon, .brand")) return false;
    if (img.closest(".world") && !img.classList.contains("wall-paintings-card") && !img.classList.contains("workshops-card") && !img.classList.contains("process-card")) return false;
    return true;
  }

  function groupFor(img) {
    var section = img.closest("section") || img.parentElement;
    var images = Array.prototype.filter.call(section.querySelectorAll("img"), isEligible);
    if (images.length > 1 && images.indexOf(img) !== -1) return images;
    return [img];
  }

  function ensureOverlay() {
    if (overlay) return;
    overlay = document.createElement("div");
    overlay.className = "lightbox";
    overlay.hidden = true;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "תצוגת תמונה");
    overlay.innerHTML =
      '<button type="button" class="lightbox-close" aria-label="סגירה">×</button>' +
      '<button type="button" class="lightbox-nav lightbox-prev" aria-label="התמונה הקודמת">‹</button>' +
      '<img class="lightbox-image" alt="">' +
      '<button type="button" class="lightbox-nav lightbox-next" aria-label="התמונה הבאה">›</button>';
    document.body.appendChild(overlay);
    imageEl = overlay.querySelector(".lightbox-image");
    closeBtn = overlay.querySelector(".lightbox-close");
    prevBtn = overlay.querySelector(".lightbox-prev");
    nextBtn = overlay.querySelector(".lightbox-next");

    closeBtn.addEventListener("click", close);
    prevBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      show(index - 1);
    });
    nextBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      show(index + 1);
    });
    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) close();
    });
    overlay.addEventListener("touchstart", function (event) {
      if (!event.changedTouches.length) return;
      touchX = event.changedTouches[0].clientX;
      touchY = event.changedTouches[0].clientY;
    }, { passive: true });
    overlay.addEventListener("touchend", function (event) {
      if (touchX === null || !event.changedTouches.length || group.length < 2) return;
      var dx = event.changedTouches[0].clientX - touchX;
      var dy = event.changedTouches[0].clientY - touchY;
      touchX = null;
      touchY = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
      if (dx < 0) show(index + 1);
      else show(index - 1);
    }, { passive: true });
  }

  function lockScroll() {
    lockedY = window.scrollY || window.pageYOffset || 0;
    document.documentElement.classList.add("lightbox-open");
    document.body.classList.add("lightbox-open");
    document.body.style.top = "-" + lockedY + "px";
  }

  function unlockScroll() {
    var html = document.documentElement;
    var previousBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    html.classList.remove("lightbox-open");
    document.body.classList.remove("lightbox-open");
    document.body.style.top = "";
    window.scrollTo(0, lockedY);
    html.style.scrollBehavior = previousBehavior;
  }

  function show(nextIndex) {
    if (!group.length) return;
    index = (nextIndex + group.length) % group.length;
    var source = group[index];
    imageEl.src = source.currentSrc || source.src;
    imageEl.alt = source.alt || "";
    var many = group.length > 1;
    prevBtn.hidden = !many;
    nextBtn.hidden = !many;
    var rtl = document.documentElement.dir === "rtl";
    prevBtn.textContent = rtl ? "›" : "‹";
    nextBtn.textContent = rtl ? "‹" : "›";
  }

  function open(img) {
    ensureOverlay();
    group = groupFor(img);
    index = Math.max(0, group.indexOf(img));
    lastFocus = document.activeElement;
    show(index);
    overlay.hidden = false;
    lockScroll();
    closeBtn.focus();
  }

  function close() {
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    imageEl.removeAttribute("src");
    unlockScroll();
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  function markImages() {
    Array.prototype.forEach.call(document.images, function (img) {
      if (isEligible(img)) img.classList.add("lightbox-ready");
    });
  }

  document.addEventListener("click", function (event) {
    var img = event.target.closest("img");
    if (!img || !isEligible(img)) return;
    event.preventDefault();
    open(img);
  });

  document.addEventListener("keydown", function (event) {
    if (!overlay || overlay.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    } else if (event.key === "ArrowLeft" && group.length > 1) {
      event.preventDefault();
      show(index + 1);
    } else if (event.key === "ArrowRight" && group.length > 1) {
      event.preventDefault();
      show(index - 1);
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", markImages);
  } else {
    markImages();
  }
})();
