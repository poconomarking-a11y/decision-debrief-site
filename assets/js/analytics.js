/**
 * Anonymous GA4 event helper for decision-debrief.com.
 * Fires only on G-T0DM4V2ENC. Never reads or sends form values,
 * names, conditions, ratings, dates, pay amounts, ZIP codes, or other
 * personal, medical, or sensitive input.
 */
(function () {
  var GA_ID = "G-T0DM4V2ENC";
  var ALLOWED_EVENTS = {
    tool_used: true,
    tool_print_pdf: true,
    app_store_click: true,
    newsletter_signup: true
  };
  var ALLOWED_KEYS = {
    tool_name: true,
    action: true,
    state_code: true,
    store: true,
    page_path: true,
    source: true
  };
  var firedOnce = {};

  var TOOL_BY_FILE = {
    "mos-condition-checker.html": "mos_condition_checker",
    "state-benefits.html": "state_benefits",
    "back-pay.html": "back_pay",
    "payday-calendar.html": "payday_calendar",
    "tdiu-checker.html": "tdiu_checker",
    "statement-builder.html": "statement_builder",
    "appeal-deadline.html": "appeal_deadline",
    "c-and-p-exam-prep.html": "c_and_p_exam_prep",
    "symptom-logs.html": "symptom_logs",
    "va-forms.html": "va_forms",
    "smc-dependent-rates.html": "smc_dependent_rates",
    "secondary-conditions.html": "secondary_conditions"
  };

  function pageFile() {
    var path = String(location.pathname || "");
    var parts = path.split("/");
    return parts[parts.length - 1] || "";
  }

  function toolNameFromPath() {
    return TOOL_BY_FILE[pageFile()] || "";
  }

  function canTrack() {
    return typeof window.gtag === "function";
  }

  function cleanToken(value) {
    var text = String(value || "");
    return /^[a-z0-9_]+$/.test(text) ? text : "";
  }

  function cleanPath(value) {
    var text = String(value || location.pathname || "/");
    text = text.split("?")[0].split("#")[0];
    return text.charAt(0) === "/" ? text : "/" + text;
  }

  function sanitize(params) {
    var out = { send_to: GA_ID };
    if (!params || typeof params !== "object") return out;
    Object.keys(params).forEach(function (key) {
      if (!ALLOWED_KEYS[key]) return;
      var value = params[key];
      if (value == null || value === "") return;
      if (key === "state_code") {
        value = String(value).toUpperCase();
        if (!/^[A-Z]{2}$/.test(value)) return;
        out[key] = value;
        return;
      }
      if (key === "store") {
        value = String(value);
        if (value !== "apple" && value !== "google") return;
        out[key] = value;
        return;
      }
      if (key === "page_path") {
        out[key] = cleanPath(value);
        return;
      }
      if (key === "source") {
        value = String(value).toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);
        if (value) out[key] = value;
        return;
      }
      value = cleanToken(value);
      if (value) out[key] = value;
    });
    return out;
  }

  function track(eventName, params) {
    try {
      if (!ALLOWED_EVENTS[eventName] || !canTrack()) return;
      window.gtag("event", eventName, sanitize(params));
    } catch (err) {
      /* Ad blockers or a missing tag must never break the page. */
    }
  }

  function trackOnce(key, eventName, params) {
    if (firedOnce[key]) return;
    firedOnce[key] = true;
    track(eventName, params);
  }

  function storeFromLink(anchor) {
    if (!anchor) return "";
    var href = String(anchor.getAttribute("href") || "");
    if (anchor.classList.contains("store-apple") || /apps\.apple\.com/i.test(href)) return "apple";
    if (anchor.classList.contains("store-google") || /play\.google\.com/i.test(href)) return "google";
    return "";
  }

  function isPrintControl(el) {
    if (!el) return false;
    if (el.id === "mos-print") return true;
    var text = String(el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
    if (text === "print" || text.indexOf("print / save pdf") !== -1 || text.indexOf("save pdf") !== -1) return true;
    var onclick = String(el.getAttribute("onclick") || "");
    return /window\.print\s*\(/.test(onclick);
  }

  function isPdfDownload(el) {
    if (!el || el.tagName !== "A") return false;
    var href = String(el.getAttribute("href") || "");
    if (!/\.pdf($|\?)/i.test(href)) return false;
    if (el.hasAttribute("download")) return true;
    var text = String(el.textContent || "").toLowerCase();
    return text.indexOf("download") !== -1 && text.indexOf("pdf") !== -1;
  }

  function onDocumentClick(event) {
    var target = event.target;
    if (!target || !target.closest) return;

    var storeLink = target.closest("a");
    var store = storeFromLink(storeLink);
    if (store) {
      var source = "";
      try {
        source = String(new URLSearchParams(location.search).get("utm_source") || "");
      } catch (err) {
        source = "";
      }
      if (!source && /^\/get(\.html)?\/?$/.test(String(location.pathname || ""))) source = "get";
      track("app_store_click", {
        store: store,
        page_path: location.pathname,
        source: source
      });
    }

    var control = target.closest("button, a");
    var tool = toolNameFromPath();
    if (!tool || !control) return;

    if (isPrintControl(control) || (tool === "symptom_logs" && isPdfDownload(control))) {
      track("tool_print_pdf", { tool_name: tool });
    }

    if (tool === "symptom_logs" && isPdfDownload(control)) {
      track("tool_used", { tool_name: tool, action: "download_pdf" });
    }

    if (tool === "va_forms" && control.tagName === "A" && /\.pdf($|\?)/i.test(String(control.getAttribute("href") || ""))) {
      trackOnce("va_forms", "tool_used", { tool_name: tool, action: "open_form" });
    }
  }

  function bindMos() {
    var run = document.getElementById("mos-run");
    if (!run) return;
    run.addEventListener("click", function () {
      track("tool_used", { tool_name: "mos_condition_checker", action: "check_results" });
    });
  }

  function bindStateBenefits() {
    var select = document.getElementById("sb-state");
    if (!select) return;
    var lastCode = "";
    function fireState() {
      var code = String(select.value || "").toUpperCase();
      if (!/^[A-Z]{2}$/.test(code) || code === lastCode) return;
      lastCode = code;
      track("tool_used", {
        tool_name: "state_benefits",
        action: "select_state",
        state_code: code
      });
    }
    select.addEventListener("change", fireState);
    var tries = 0;
    (function pollInitialState() {
      fireState();
      if (!lastCode && tries++ < 50) setTimeout(pollInitialState, 50);
    })();
  }

  function bindOnceOn(el, events, key, params) {
    if (!el) return;
    events.forEach(function (name) {
      el.addEventListener(name, function () {
        trackOnce(key, "tool_used", params);
      });
    });
  }

  function bindTdiu() {
    var rows = document.getElementById("tdiu-rows");
    if (!rows) return;
    rows.addEventListener("change", function () {
      trackOnce("tdiu_checker", "tool_used", { tool_name: "tdiu_checker", action: "calculate" });
    });
  }

  function bindStatementBuilder() {
    if (!document.getElementById("s-out")) return;
    var box = document.querySelector(".tool-box");
    bindOnceOn(box, ["input", "change"], "statement_builder", {
      tool_name: "statement_builder",
      action: "draft"
    });
    bindOnceOn(document.getElementById("s-copy"), ["click"], "statement_builder", {
      tool_name: "statement_builder",
      action: "draft"
    });
  }

  function bindAppealDeadline() {
    var input = document.getElementById("d-date");
    if (!input) return;
    function maybeFire() {
      if (!input.value) return;
      trackOnce("appeal_deadline", "tool_used", { tool_name: "appeal_deadline", action: "calculate" });
    }
    input.addEventListener("input", maybeFire);
    input.addEventListener("change", maybeFire);
  }

  function bindBackPay() {
    var effective = document.getElementById("bp-eff");
    if (!effective) return;
    function maybeFire() {
      if (!effective.value) return;
      trackOnce("back_pay", "tool_used", { tool_name: "back_pay", action: "calculate" });
    }
    effective.addEventListener("input", maybeFire);
    effective.addEventListener("change", maybeFire);
  }

  function bindPayday() {
    if (!document.getElementById("pd-countdown")) return;
    var params = { tool_name: "payday_calendar", action: "interact" };
    bindOnceOn(document.getElementById("pd-year-2026"), ["click"], "payday_calendar", params);
    bindOnceOn(document.getElementById("pd-year-2027"), ["click"], "payday_calendar", params);
    bindOnceOn(document.getElementById("pd-ratings"), ["click"], "payday_calendar", params);
    bindOnceOn(document.getElementById("pd-monthly"), ["input"], "payday_calendar", params);
    bindOnceOn(document.getElementById("pd-cola-input"), ["input"], "payday_calendar", params);
  }

  function bindFolds(tool, action) {
    if (toolNameFromPath() !== tool) return;
    document.querySelectorAll("details.fold").forEach(function (fold) {
      fold.addEventListener("toggle", function () {
        if (!fold.open) return;
        trackOnce(tool, "tool_used", { tool_name: tool, action: action });
      });
    });
  }

  function init() {
    if (window.__ddAnalyticsInit) return;
    window.__ddAnalyticsInit = true;
    document.addEventListener("click", onDocumentClick, true);
    bindMos();
    bindStateBenefits();
    bindTdiu();
    bindStatementBuilder();
    bindAppealDeadline();
    bindBackPay();
    bindPayday();
    bindFolds("c_and_p_exam_prep", "open_section");
    bindFolds("smc_dependent_rates", "open_table");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
