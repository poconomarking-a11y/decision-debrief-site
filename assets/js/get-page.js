/**
 * Download landing page for /get.
 * Detects iPhone vs Android, highlights the matching store,
 * and passes UTM params into App Store / Google Play links.
 */
(function () {
  var APPLE_BASE = "https://apps.apple.com/us/app/decision-debrief/id6844838412";
  var GOOGLE_BASE = "https://play.google.com/store/apps/details?id=com.veteranadvocacygroup.decisiondebrief";
  var GET_URL = "https://decision-debrief.com/get";
  /* App Store Connect provider token. Leave blank until a campaign link is created in App Store Connect. */
  var APPLE_PT = "";

  function cleanUtm(value) {
    return String(value || "")
      .trim()
      .slice(0, 80)
      .replace(/[^\w.\- ]+/g, "");
  }

  function readUtms() {
    var q;
    try {
      q = new URLSearchParams(location.search);
    } catch (err) {
      q = { get: function () { return ""; } };
    }
    return {
      utm_source: cleanUtm(q.get("utm_source")),
      utm_medium: cleanUtm(q.get("utm_medium")),
      utm_campaign: cleanUtm(q.get("utm_campaign"))
    };
  }

  function campaignToken(utms) {
    var raw = utms.utm_campaign || utms.utm_source || "get";
    var token = raw.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 30);
    return token || "get";
  }

  function appleUrl(utms) {
    var url = APPLE_BASE + "?mt=8&ct=" + encodeURIComponent(campaignToken(utms));
    if (APPLE_PT) url += "&pt=" + encodeURIComponent(APPLE_PT);
    return url;
  }

  function googleUrl(utms) {
    var source = utms.utm_source || "get";
    var medium = utms.utm_medium || "landing";
    var campaign = utms.utm_campaign || "get";
    var referrer =
      "utm_source=" + encodeURIComponent(source) +
      "&utm_medium=" + encodeURIComponent(medium) +
      "&utm_campaign=" + encodeURIComponent(campaign);
    return GOOGLE_BASE + "&referrer=" + encodeURIComponent(referrer);
  }

  function landingUrl(utms) {
    var url = GET_URL;
    var parts = [];
    if (utms.utm_source) parts.push("utm_source=" + encodeURIComponent(utms.utm_source));
    if (utms.utm_medium) parts.push("utm_medium=" + encodeURIComponent(utms.utm_medium));
    if (utms.utm_campaign) parts.push("utm_campaign=" + encodeURIComponent(utms.utm_campaign));
    return parts.length ? url + "?" + parts.join("&") : url;
  }

  function detectPlatform() {
    var ua = navigator.userAgent || "";
    if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
    if (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) return "ios";
    if (/Android/i.test(ua)) return "android";
    return "desktop";
  }

  function applyStoreLinks(utms) {
    var apple = appleUrl(utms);
    var google = googleUrl(utms);
    document.querySelectorAll("a.store-apple").forEach(function (link) {
      link.setAttribute("href", apple);
    });
    document.querySelectorAll("a.store-google").forEach(function (link) {
      link.setAttribute("href", google);
    });
  }

  function applyPlatform(platform) {
    document.body.classList.remove("is-ios", "is-android", "is-desktop");
    document.body.classList.add("is-" + platform);
    document.body.setAttribute("data-platform", platform);

    var hint = document.getElementById("store-hint");
    if (hint) {
      if (platform === "ios") hint.textContent = "This iPhone or iPad can download from the App Store.";
      else if (platform === "android") hint.textContent = "This Android phone can download from Google Play.";
      else hint.textContent = "Choose your phone’s store, or scan the code to open this page on your phone.";
    }

    var stickyApple = document.getElementById("sticky-apple");
    var stickyGoogle = document.getElementById("sticky-google");
    if (stickyApple && stickyGoogle) {
      if (platform === "android") {
        stickyApple.hidden = true;
        stickyGoogle.hidden = false;
      } else if (platform === "ios") {
        stickyApple.hidden = false;
        stickyGoogle.hidden = true;
      } else {
        stickyApple.hidden = false;
        stickyGoogle.hidden = false;
      }
    }
  }

  function drawQr(text) {
    var host = document.getElementById("get-qr");
    if (!host || typeof qrcode !== "function") return;
    var qr = qrcode(0, "M");
    qr.addData(text);
    qr.make();
    host.innerHTML = qr.createSvgTag({
      cellSize: 4,
      margin: 8,
      scalable: true,
      alt: "QR code to open decision-debrief.com/get on your phone"
    });
    var svg = host.querySelector("svg");
    if (svg) {
      svg.setAttribute("role", "img");
      svg.setAttribute("aria-label", "QR code to open decision-debrief.com/get on your phone");
      svg.removeAttribute("width");
      svg.removeAttribute("height");
    }
  }

  function maybeRefreshQr(utms) {
    var target = landingUrl(utms);
    if (target === GET_URL) return;
    if (typeof qrcode === "function") {
      drawQr(target);
      return;
    }
    var script = document.createElement("script");
    script.src = "/assets/js/qrcode-generator.js";
    script.onload = function () { drawQr(target); };
    document.head.appendChild(script);
  }

  function bindSticky() {
    var bar = document.getElementById("sticky-cta");
    var hero = document.getElementById("hero-stores");
    if (!bar || !hero || !("IntersectionObserver" in window)) return;
    var observer = new IntersectionObserver(function (entries) {
      var visible = entries[0] && entries[0].isIntersecting;
      bar.hidden = !!visible;
      document.body.classList.toggle("has-sticky", !visible);
    }, { threshold: 0.15 });
    observer.observe(hero);
  }

  function init() {
    var utms = readUtms();
    var platform = detectPlatform();
    applyPlatform(platform);
    applyStoreLinks(utms);
    maybeRefreshQr(utms);
    bindSticky();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
