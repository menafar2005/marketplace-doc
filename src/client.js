// JS سمت مرورگر: تب‌های کد (همگام‌شده در کل صفحه)، کپی، جستجو، تم، TOC فعال. بدون وابستگی.
export const clientJs = `
(function () {
  var doc = document;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $all(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  // ---- بلوک‌های کد: انتخاب تب برای همه‌ی بلوک‌هایی که همان زبان را دارند ----
  var requestSelector = '.cb[data-group="http-request"]';
  function selectBlock(cb, label) {
    var panels = $all(".cb-panel", cb);
    if (!panels.some(function (p) { return p.dataset.label === label; })) return;
    var dropdown = $(".cb-select", cb);
    if (dropdown) dropdown.value = label;
    $all(".cb-tab", cb).forEach(function (t) { t.setAttribute("aria-selected", String(t.dataset.label === label)); });
    panels.forEach(function (p) { p.hidden = p.dataset.label !== label; });
  }
  function select(label) {
    $all(".cb").forEach(function (cb) { if ($(".cb-tab", cb)) selectBlock(cb, label); });
    $all(".hint").forEach(function (h) { h.classList.toggle("on", h.getAttribute("data-for") === label); });
  }
  var saved = store.get("codeTab");
  if (saved) select(saved);
  var firstHint = $(".hint");
  if (firstHint && !$(".hint.on")) { var sel = $(".cb-tab[aria-selected=true]"); if (sel) select(sel.getAttribute("data-label")); }

  $all(".cb-select").forEach(function (dropdown) {
    dropdown.addEventListener("change", function () {
      var block = dropdown.closest(".cb");
      if (block.matches(requestSelector)) $all(requestSelector).forEach(function (cb) { selectBlock(cb, dropdown.value); });
      else selectBlock(block, dropdown.value);
    });
  });
  $all(".request-variants").forEach(function (picker) {
    picker.addEventListener("change", function () {
      $all("[data-request-variant]", picker.closest(".ep-request")).forEach(function (variant) {
        variant.hidden = variant.dataset.requestVariant !== picker.value;
      });
    });
  });

  doc.addEventListener("click", function (e) {
    var tab = e.target.closest && e.target.closest(".cb-tab");
    if (tab) {
      var label = tab.getAttribute("data-label");
      select(label);
      if ($all(".cb-tab", tab.closest(".cb")).length > 1) store.set("codeTab", label);
      return;
    }
    var epb = e.target.closest && e.target.closest(".ep-copy");
    if (epb && navigator.clipboard) {
      navigator.clipboard.writeText(epb.getAttribute("data-copy")).then(function () {
        epb.classList.add("copied");
        setTimeout(function () { epb.classList.remove("copied"); }, 1500);
      }, function () {});
      return;
    }
    var btn = e.target.closest && e.target.closest(".cb-copy");
    if (btn) {
      var pre = $(".cb-panel:not([hidden])", btn.closest(".cb"));
      if (navigator.clipboard && pre) {
        navigator.clipboard.writeText(pre.innerText).then(function () {
          btn.classList.add("copied");
          setTimeout(function () { btn.classList.remove("copied"); }, 1500);
        }, function () {});
      }
    }
  });

  // ---- کپی صفحه به Markdown ----
  var cm = $("#copy-md");
  if (cm) cm.addEventListener("click", function () {
    var span = $("span", cm), old = span.textContent;
    fetch(cm.getAttribute("data-src")).then(function (r) { return r.text(); }).then(function (t) {
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () {
        span.textContent = "کپی شد";
        setTimeout(function () { span.textContent = old; }, 1500);
      });
    });
  });

  // ---- تم ----
  var themeBtn = $("#theme");
  if (themeBtn) themeBtn.addEventListener("click", function () {
    var root = doc.documentElement;
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    store.set("theme", next);
  });

  // ---- سایدبار جمع‌شونده روی موبایل + آیتم فعال در دید ----
  var det = $(".sidebar-menu");
  if (det && matchMedia("(max-width: 900px)").matches) det.open = false;
  var cur = $(".nav-list a[aria-current]");
  var sb = $(".sidebar");
  if (cur && sb && sb.scrollHeight > sb.clientHeight) {
    var top = cur.getBoundingClientRect().top - sb.getBoundingClientRect().top;
    if (top > sb.clientHeight - 80) sb.scrollTop = top - 120;
  }

  // ---- حفظ لینک‌های قدیمی گروه‌ها و نمایش فیلدهای لینک‌شده ----
  function followEndpointHash() {
    var hash = location.hash.slice(1);
    if (!hash) return;
    try { hash = decodeURIComponent(hash); } catch (e) { return; }
    var legacy = $all(".api-catalog [data-legacy-anchors]").find(function (link) {
      var anchors = link.dataset.legacyAnchors.split(" ");
      return anchors.includes(hash) || hash.startsWith(anchors[0] + "--");
    });
    if (legacy) {
      var target = hash === legacy.dataset.legacyAnchors.split(" ")[0] ? "" : "#" + hash;
      location.replace(legacy.getAttribute("href") + location.search + target);
      return;
    }
    var field = doc.getElementById(hash);
    if (!field) return;
    var nested = false;
    for (var parent = field.parentElement; parent; parent = parent.parentElement) {
      if (parent.matches("details.children, details.mint-disclosure") && !parent.open) { parent.open = true; nested = true; }
    }
    if (nested) field.scrollIntoView();
  }
  followEndpointHash();
  window.addEventListener("hashchange", followEndpointHash);

  // ---- جستجو ----
  var dialog = $("#docs-search"), searchButton = $("#search-open"), q = $("#q"), box = $("#results"), status = $("#search-status"), timer, controller;
  function setStatus(message) { status.textContent = message; status.hidden = !message; }
  function openSearch() {
    if (!dialog.open) dialog.showModal();
    q.focus(); q.select();
  }
  function render(items) {
    box.replaceChildren();
    setStatus(items.length ? "" : "نتیجه‌ای پیدا نشد.");
    items.forEach(function (it) {
      var a = doc.createElement("a"); a.href = it.url;
      var s = doc.createElement("strong"); s.textContent = it.page + (it.heading && it.heading !== it.page ? " › " + it.heading : "");
      var p = doc.createElement("span"); p.textContent = it.snippet;
      a.appendChild(s); a.appendChild(p); box.appendChild(a);
    });
  }
  if (dialog) {
    searchButton.addEventListener("click", openSearch);
    $("#search-close").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); dialog.close(); }
    });
    dialog.addEventListener("close", function () { searchButton.focus(); });
    q.addEventListener("input", function () {
      clearTimeout(timer);
      if (controller) controller.abort();
      box.replaceChildren();
      setStatus("");
      var v = q.value.trim();
      if (v.length < 2) return;
      timer = setTimeout(function () {
        var current = controller = new AbortController();
        setStatus("در حال جستجو…");
        fetch("/search?q=" + encodeURIComponent(v) + "&limit=8", { signal: current.signal })
          .then(function (response) { if (!response.ok) throw new Error("Search failed"); return response.json(); })
          .then(function (data) { if (!current.signal.aborted) render(data.results || []); })
          .catch(function () { if (!current.signal.aborted) setStatus("جستجو انجام نشد. دوباره تلاش کنید."); });
      }, 180);
    });
    q.addEventListener("keydown", function (e) {
      var first = $("a", box);
      if (first && e.key === "ArrowDown") { e.preventDefault(); first.focus(); }
    });
    doc.addEventListener("keydown", function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
      }
    });
  }

  // ---- TOC فعال ----
  var links = $all(".toc a[href^='#']");
  if (links.length && "IntersectionObserver" in window) {
    var map = {};
    links.forEach(function (a) { map[decodeURIComponent(a.getAttribute("href").slice(1))] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          links.forEach(function (a) { a.classList.remove("on"); });
          map[en.target.id].classList.add("on");
        }
      });
    }, { rootMargin: "-60px 0px -70% 0px" });
    Object.keys(map).forEach(function (id) { var h = doc.getElementById(id); if (h) io.observe(h); });
    links[0].classList.add("on");
  }
})();
`;
