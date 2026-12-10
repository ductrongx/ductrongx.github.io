/* ==========================================================================
   Various functions that we want to use within the template
   ========================================================================== */

/*jslint es6 */
'use strict';

// Constants for CDNs
const PLOTLY_URL = "https://cdn.jsdelivr.net/npm/plotly.js@3.6.0/dist/plotly.min.js";
const MERMAID_URL = "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";

const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
const themeIcons = new Map([["light", "fa-sun"], ["paper", "fa-book-open"], ["dark", "fa-moon"]]);
let themePreference;
try {
  themePreference = localStorage.getItem("theme");
} catch {
  // Follow the system theme when storage is unavailable.
}

function determineComputedTheme() {
  return themeIcons.has(themePreference) ? themePreference : systemTheme.matches ? "dark" : "light";
}

function setupThemePicker() {
  const picker = document.querySelector("#theme-toggle");
  const trigger = picker.querySelector(".theme-toggle__trigger");
  const options = picker.querySelector("#theme-options");
  const choices = Array.from(options.querySelectorAll("[data-theme-choice]"));
  const icon = picker.querySelector("#theme-icon");
  const themeColor = document.querySelector('meta[name="theme-color"]');

  function applyTheme() {
    const theme = determineComputedTheme();
    const root = document.documentElement;
    if (theme === "light") delete root.dataset.theme;
    else root.dataset.theme = theme;

    icon.classList.remove(...themeIcons.values());
    icon.classList.add(themeIcons.get(theme));
    for (const choice of choices) {
      choice.setAttribute("aria-pressed", String(choice.dataset.themeChoice === theme));
    }
    themeColor.content = getComputedStyle(root).getPropertyValue("--global-bg-color").trim();
  }

  function setOpen(open, restoreFocus = false) {
    options.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
    if (open) options.querySelector('[aria-pressed="true"]').focus();
    else if (restoreFocus) trigger.focus();
  }

  trigger.addEventListener("click", () => setOpen(options.hidden));
  for (const choice of choices) {
    choice.addEventListener("click", () => {
      themePreference = choice.dataset.themeChoice;
      try {
        localStorage.setItem("theme", themePreference);
      } catch {
        // The chosen theme still applies to this page.
      }
      applyTheme();
      setOpen(false, true);
      redrawPlotly();
    });
  }

  document.addEventListener("click", event => {
    if (!options.hidden && !picker.contains(event.target)) setOpen(false);
  });
  picker.addEventListener("keydown", event => {
    if (event.key === "Escape" && !options.hidden) {
      event.preventDefault();
      setOpen(false, true);
    }
  });
  picker.addEventListener("focusout", event => {
    if (!options.hidden && !picker.contains(event.relatedTarget)) setOpen(false);
  });
  systemTheme.addEventListener("change", () => {
    if (!themeIcons.has(themePreference)) {
      applyTheme();
      redrawPlotly();
    }
  });
  applyTheme();
}

// Defer the loading of Mermaid to only if there is a field on the page to be rendered
let mermaidElements = document.querySelectorAll("pre>code.language-mermaid");
if (mermaidElements.length > 0) {
  document.addEventListener("readystatechange", function() {
    // Append the Mermaid module to the DOM
    const moduleScript = document.createElement('script');
    moduleScript.type = 'module';
    moduleScript.textContent = `
      import mermaid from '${MERMAID_URL}';
      mermaid.initialize({startOnLoad:true, theme:'default'});
      await mermaid.run({querySelector:'code.language-mermaid'});
    `;
    document.body.appendChild(moduleScript);
  });
}

/* ==========================================================================
   Plotly integration script so that Markdown codeblocks will be rendered
   ========================================================================== */

// Read the Plotly data from the code block, hide it, and render the chart as new node. This allows for the
// JSON data to be retrieve when the theme is switched. The listener should only be added if the data is
// actually present on the page.
//
// NOTE that plotlyDarkLayout and plotlyLightLayout will be exposed in the minimized file
let plotlyElements = document.querySelectorAll("pre>code.language-plotly");
if (plotlyElements.length > 0) {
  document.addEventListener("readystatechange", function() {
    // Return if not ready
    if (document.readyState !== "complete") {
      return;
    }

    // Prepare to load Plotly from the CDN
    const script = document.createElement('script');
    script.src = PLOTLY_URL;
    script.async = true;

    // Once loaded, update the page elements to work with it
    script.onload = function() {
      plotlyElements.forEach(function(elem) {
        // Parse the Plotly JSON data and hide it
        let jsonData = JSON.parse(elem.textContent);
        elem.parentElement.classList.add("hidden");

        // Add the Plotly node
        let chartElement = document.createElement("div");
        elem.parentElement.after(chartElement);

        // Set the theme for the plot and render it
        const theme = (determineComputedTheme() === "dark") ? plotlyDarkLayout : plotlyLightLayout;
        if (jsonData.layout) {
          jsonData.layout.template = (jsonData.layout.template) ? { ...theme, ...jsonData.layout.template } : theme;
        } else {
          jsonData.layout = { template: theme };
        }
        Plotly.react(chartElement, jsonData.data, jsonData.layout);
      });
    }

    // Add the script to the document
    document.head.appendChild(script);
  });
}

function redrawPlotly() {
  if (!window.Plotly) return;
  plotlyElements.forEach(function(elem) {
    // Parse the Plotly JSON data
    let jsonData = JSON.parse(elem.textContent);

    // Get the Plotly node
    let chartElement = $(elem).parent().next().get(0);
    if (!chartElement) return;

    // Set the theme for the plot and render it
    const theme = (determineComputedTheme() === "dark") ? plotlyDarkLayout : plotlyLightLayout;
    if (jsonData.layout) {
      jsonData.layout.template = (jsonData.layout.template) ? { ...theme, ...jsonData.layout.template } : theme;
    } else {
      jsonData.layout = { template: theme };
    }
    Plotly.react(chartElement, jsonData.data, jsonData.layout);
  });
}

function setupPageOutline() {
  const outline = document.querySelector(".page-toc");
  const content = document.querySelector(".page__content");
  if (!outline || !content || content.querySelector(".toc")) return;

  const headings = Array.from(content.querySelectorAll("h2[id], h3[id]"))
    .filter(heading => heading.id && heading.textContent.trim());
  if (headings.length < 2) return;

  const list = outline.querySelector("ul");
  const entries = [];
  let section;
  let subsectionList;

  for (const heading of headings) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = "#" + encodeURIComponent(heading.id);
    link.textContent = heading.textContent.trim();
    item.append(link);
    entries.push({ heading, link });

    if (heading.tagName === "H2") {
      section = item;
      subsectionList = null;
      list.append(item);
    } else if (section) {
      if (!subsectionList) {
        subsectionList = document.createElement("ul");
        section.append(subsectionList);
      }
      subsectionList.append(item);
    } else {
      list.append(item);
    }
  }

  // Match the breakpoint used by the article grid in _page.scss.
  const wideArticle = window.matchMedia("(min-width: 1280px)");
  outline.open = wideArticle.matches;
  outline.hidden = false;
  wideArticle.addEventListener("change", event => {
    outline.open = event.matches;
  });

  const masthead = document.querySelector(".masthead");
  let activeLink;
  let updateFrame;

  function entryFromHash() {
    return entries.find(entry => entry.link.hash === window.location.hash);
  }

  function setActive(link) {
    if (activeLink === link) return;
    activeLink?.removeAttribute("aria-current");
    link.setAttribute("aria-current", "location");
    activeLink = link;
  }

  function updateActiveSection() {
    updateFrame = undefined;
    const readingLine = (masthead?.getBoundingClientRect().bottom ?? 0) + 32;
    let current = entries[0];
    for (const entry of entries) {
      if (entry.heading.getBoundingClientRect().top > readingLine) break;
      current = entry;
    }

    // Near the end, a linked heading may be visible but unable to reach the reading line.
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      const linked = entryFromHash();
      const linkedTop = linked?.heading.getBoundingClientRect().top;
      if (linkedTop > readingLine && linkedTop < window.innerHeight) current = linked;
    }
    setActive(current.link);
  }

  function scheduleUpdate() {
    if (updateFrame === undefined) {
      updateFrame = window.requestAnimationFrame(updateActiveSection);
    }
  }

  function updateFromHash() {
    const target = entryFromHash();
    if (target) setActive(target.link);
    else scheduleUpdate();
  }

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate);
  window.addEventListener("hashchange", updateFromHash);
  updateFromHash();
}

setupPageOutline();

/* ==========================================================================
   Actions that should occur when the page has been fully loaded
   ========================================================================== */

$(document).ready(function () {
  // Kramdown supplies the permalink; move it after the heading when scripts run.
  document.querySelectorAll(":is(.page__content, .archive) :is(h1, h2, h3, h4, h5, h6)[id]").forEach(heading => {
    const link = heading.firstElementChild;
    if (link && link.matches("a[href^='#']:empty") && link.getAttribute("href") === "#" + heading.id) {
      link.classList.add("heading-permalink");
      link.setAttribute("aria-label", "Permalink");
      heading.appendChild(link);
    }
  });

  // SCSS SETTINGS - These should be the same as the settings in the relevant files
  const scssLarge = 925;          // pixels, from /_sass/_themes.scss
  const scssMastheadHeight = 70;  // pixels, from the current theme (e.g., /_sass/theme/_default.scss)

  setupThemePicker();

  // Follow menu drop down
  $(".author__urls-wrapper button").on("click", function () {
    $(".author__urls").fadeToggle("fast", function () { });
    $(".author__urls-wrapper button").toggleClass("open");
  });

  // Restore the follow menu if toggled on a window resize
  jQuery(window).on('resize', function () {
    if ($('.author__urls.social-icons').css('display') == 'none' && $(window).width() >= scssLarge) {
      $(".author__urls").css('display', 'block')
    }
  });

});
