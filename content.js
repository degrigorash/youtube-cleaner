(function () {
  "use strict";

  const SHORTS_HREF = "/shorts/";

  const EXPLORE_TITLES = new Set([
    "Trending", "Shopping", "Music", "Movies", "Movies & TV",
    "Live", "Gaming", "News", "Sports", "Courses",
    "Fashion & Beauty", "Podcasts", "Playables",
  ]);

  const SIDEBAR_SECTIONS_TO_HIDE = [
    "explore",
    "more from youtube",
  ];

  const SIDEBAR_ENTRIES_TO_HIDE = new Set([
    ...EXPLORE_TITLES,
    "Report history",
  ]);

  function hide(el) {
    if (el && el.style.display !== "none") {
      el.style.setProperty("display", "none", "important");
    }
  }

  // -----------------------------------------------------------------
  //  Hide individual shorts items in grids / feeds
  // -----------------------------------------------------------------
  function hideShortsItems() {
    const items = document.querySelectorAll(
      'ytd-rich-item-renderer, ytd-grid-video-renderer, ' +
      'ytd-video-renderer, ytd-compact-video-renderer'
    );
    for (const item of items) {
      if (item.querySelector('a[href*="' + SHORTS_HREF + '"]')) {
        hide(item);
      }
    }
  }

  // -----------------------------------------------------------------
  //  Hide shorts shelves / reel shelves
  // -----------------------------------------------------------------
  function hideShortsShelves() {
    const shelves = document.querySelectorAll(
      "ytd-rich-shelf-renderer[is-shorts], ytd-reel-shelf-renderer"
    );
    for (const shelf of shelves) hide(shelf);
  }

  // -----------------------------------------------------------------
  //  Sidebar: hide sections by heading text and individual entries
  // -----------------------------------------------------------------
  function hideSidebarSections() {
    // Strategy 1: find all guide section renderers and match by title
    const sections = document.querySelectorAll("ytd-guide-section-renderer");
    for (const section of sections) {
      const titleEl = section.querySelector(
        "#guide-section-title, h3, #header yt-formatted-string, " +
        "#guide-section-title yt-formatted-string"
      );

      if (titleEl) {
        const text = (titleEl.textContent || "").trim().toLowerCase();
        for (const label of SIDEBAR_SECTIONS_TO_HIDE) {
          if (text.includes(label)) {
            hide(section);
            break;
          }
        }
      }

      // Also check if section contains mostly explore-category entries
      // (some layouts omit the "Explore" heading)
      const entries = section.querySelectorAll("ytd-guide-entry-renderer");
      let exploreCount = 0;
      for (const entry of entries) {
        const anchor = entry.querySelector("a[title]");
        if (anchor && EXPLORE_TITLES.has(anchor.getAttribute("title"))) {
          exploreCount++;
        }
      }
      if (entries.length > 0 && exploreCount >= entries.length * 0.5) {
        hide(section);
      }
    }

    // Strategy 2: hide individual entries by title (catches items
    // that appear outside their expected section)
    const allEntries = document.querySelectorAll(
      "ytd-guide-renderer ytd-guide-entry-renderer"
    );
    for (const entry of allEntries) {
      const anchor = entry.querySelector("a[title]");
      if (anchor && SIDEBAR_ENTRIES_TO_HIDE.has(anchor.getAttribute("title"))) {
        hide(entry);
      }
    }

    // Strategy 3: hide collapsible sections only if they contain
    // explore-category entries (avoid hiding the personal "You" section)
    const collapsible = document.querySelectorAll(
      "ytd-guide-collapsible-section-entry-renderer"
    );
    for (const el of collapsible) {
      const entries = el.querySelectorAll("ytd-guide-entry-renderer");
      let exploreHits = 0;
      for (const entry of entries) {
        const anchor = entry.querySelector("a[title]");
        if (anchor && EXPLORE_TITLES.has(anchor.getAttribute("title"))) {
          exploreHits++;
        }
      }
      if (exploreHits > 0) hide(el);
    }

    // Strategy 4: walk all section headers looking for text matches
    // (covers dynamically rendered or localized headings)
    const allHeaders = document.querySelectorAll(
      "ytd-guide-section-renderer #header"
    );
    for (const header of allHeaders) {
      const text = (header.textContent || "").trim().toLowerCase();
      for (const label of SIDEBAR_SECTIONS_TO_HIDE) {
        if (text.includes(label)) {
          const section = header.closest("ytd-guide-section-renderer");
          if (section) hide(section);
          break;
        }
      }
    }
  }

  // -----------------------------------------------------------------
  //  Subscriptions page: force chronological "Latest" order
  // -----------------------------------------------------------------
  let lastUrl = location.href;
  let sortAttempted = false;

  function isSubscriptionsPage() {
    return location.pathname.startsWith("/feed/subscriptions");
  }

  function forceLatestSort() {
    if (!isSubscriptionsPage() || sortAttempted) return;

    // Approach 1: find the chips bar and click "Latest"
    const chips = document.querySelectorAll("yt-chip-cloud-chip-renderer");
    for (const chip of chips) {
      const text = (chip.textContent || "").trim();
      if (text === "Latest" || text === "Newest" || text === "Recently uploaded") {
        const selected =
          chip.getAttribute("selected") !== null ||
          chip.getAttribute("aria-selected") === "true" ||
          chip.hasAttribute("chip-style") && chip.getAttribute("chip-style") === "STYLE_HOME_FILTER_CHIP_SELECTED";

        if (!selected) {
          const clickTarget = chip.querySelector("button, a, yt-formatted-string") || chip;
          clickTarget.click();
        }
        sortAttempted = true;
        return;
      }
    }

    // Approach 2: find a sort/grid menu and pick newest
    const sortMenu = document.querySelector(
      'yt-sort-filter-sub-menu-renderer, [aria-label="Sort"], ' +
      'ytd-feed-filter-chip-bar-renderer yt-sort-filter-sub-menu-renderer'
    );
    if (sortMenu && !sortAttempted) {
      const btn = sortMenu.querySelector("button, yt-icon-button, tp-yt-iron-icon") || sortMenu;
      btn.click();
      sortAttempted = true;

      setTimeout(() => {
        const menuItems = document.querySelectorAll(
          "ytd-menu-service-item-renderer, tp-yt-paper-item, " +
          "ytd-popup-container tp-yt-paper-listbox tp-yt-paper-item"
        );
        for (const mi of menuItems) {
          const t = (mi.textContent || "").trim().toLowerCase();
          if (t.includes("newest") || t.includes("latest") || t.includes("date added") || t.includes("recently uploaded")) {
            mi.click();
            break;
          }
        }
      }, 400);
    }
  }

  // -----------------------------------------------------------------
  //  Hide the "Most relevant" label/section on subscriptions
  // -----------------------------------------------------------------
  function hideSubscriptionClutter() {
    if (!isSubscriptionsPage()) return;

    // Hide any "Most relevant" heading or section indicator
    const richGridHeaders = document.querySelectorAll(
      "ytd-rich-grid-renderer #title, " +
      "ytd-rich-grid-renderer .grid-subheader, " +
      "ytd-rich-shelf-renderer #title-text"
    );
    for (const el of richGridHeaders) {
      const text = (el.textContent || "").trim().toLowerCase();
      if (text.includes("most relevant")) {
        const shelf = el.closest("ytd-rich-shelf-renderer");
        if (shelf) {
          hide(shelf);
        } else {
          hide(el);
        }
      }
    }
  }

  // -----------------------------------------------------------------
  //  Video page: hide end-screen overlays
  // -----------------------------------------------------------------
  function hideEndScreen() {
    const els = document.querySelectorAll(
      ".ytp-ce-element, .ytp-endscreen-content, " +
      ".ytp-ce-covering-overlay, .videowall-endscreen"
    );
    for (const el of els) hide(el);
  }

  // -----------------------------------------------------------------
  //  Hide Create button (JS fallback for when CSS :has doesn't match)
  // -----------------------------------------------------------------
  function hideCreateButton() {
    const menuButtons = document.querySelectorAll(
      "ytd-masthead #buttons ytd-topbar-menu-button-renderer"
    );
    for (const btn of menuButtons) {
      const ariaEl = btn.querySelector(
        '[aria-label="Create"], [aria-label="Create a video or post"], ' +
        '[aria-label="Upload"], [aria-label="Upload video"]'
      );
      if (ariaEl) {
        hide(btn);
        continue;
      }

      // Fallback: the Create button usually has an SVG with a specific path
      // or is the first button before the notification bell
      const svgPath = btn.querySelector('path[d*="M14"]');
      const text = (btn.textContent || "").trim().toLowerCase();
      if (text.includes("create") || text.includes("upload")) {
        hide(btn);
      }
    }
  }

  // -----------------------------------------------------------------
  //  Main cleanup
  // -----------------------------------------------------------------
  function cleanPage() {
    hideShortsShelves();
    hideShortsItems();
    hideSidebarSections();
    hideEndScreen();
    hideCreateButton();

    if (isSubscriptionsPage()) {
      forceLatestSort();
      hideSubscriptionClutter();
    }
  }

  // -----------------------------------------------------------------
  //  SPA navigation detection
  // -----------------------------------------------------------------
  function onNavigate() {
    const currentUrl = location.href;
    if (currentUrl !== lastUrl) {
      lastUrl = currentUrl;
      sortAttempted = false;
      setTimeout(cleanPage, 400);
      setTimeout(cleanPage, 1200);
      setTimeout(cleanPage, 3000);
    }
  }

  // -----------------------------------------------------------------
  //  Throttled MutationObserver
  // -----------------------------------------------------------------
  let pending = null;
  const observer = new MutationObserver(() => {
    if (pending) return;
    pending = setTimeout(() => {
      pending = null;
      cleanPage();
      onNavigate();
    }, 150);
  });

  // -----------------------------------------------------------------
  //  Bootstrap
  // -----------------------------------------------------------------
  function init() {
    cleanPage();

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    window.addEventListener("yt-navigate-finish", () => {
      sortAttempted = false;
      setTimeout(cleanPage, 300);
      setTimeout(cleanPage, 1000);
      setTimeout(cleanPage, 2500);
    });

    // Periodic fallback for late-loading elements
    let runs = 0;
    const interval = setInterval(() => {
      cleanPage();
      if (++runs > 15) clearInterval(interval);
    }, 2000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
