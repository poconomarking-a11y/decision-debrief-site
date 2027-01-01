/**
 * Reusable Decision Debrief newsletter signup.
 *
 * Include on any page:
 *   <link rel="stylesheet" href="/assets/newsletter.css">
 *   <script src="/assets/js/newsletter.js" defer></script>
 *
 * Full form:    <div data-newsletter="full"></div>
 * Compact form: <div data-newsletter="compact"></div>
 *
 * If a page has no [data-newsletter] mount, a compact form is inserted
 * at the top of the footer. Pages with a full form skip the footer copy.
 * Future state and condition SEO templates only need the CSS, the script,
 * and an optional mount.
 *
 * POST JSON {email, first_name?, state?, source?, website?} to the
 * newsletter-signup function. `website` is a honeypot and stays empty
 * for people. Override the endpoint with window.DD_NEWSLETTER_ENDPOINT
 * for local tests.
 */
(function () {
  var ENDPOINT = "https://ebmuplqegvuuzgigqeqq.supabase.co/functions/v1/newsletter-signup";
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var STATES = [
    ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"],
    ["CA", "California"], ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"],
    ["DC", "District of Columbia"], ["FL", "Florida"], ["GA", "Georgia"], ["HI", "Hawaii"],
    ["ID", "Idaho"], ["IL", "Illinois"], ["IN", "Indiana"], ["IA", "Iowa"],
    ["KS", "Kansas"], ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"],
    ["MD", "Maryland"], ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"],
    ["MS", "Mississippi"], ["MO", "Missouri"], ["MT", "Montana"], ["NE", "Nebraska"],
    ["NV", "Nevada"], ["NH", "New Hampshire"], ["NJ", "New Jersey"], ["NM", "New Mexico"],
    ["NY", "New York"], ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"],
    ["OK", "Oklahoma"], ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"],
    ["SC", "South Carolina"], ["SD", "South Dakota"], ["TN", "Tennessee"], ["TX", "Texas"],
    ["UT", "Utah"], ["VT", "Vermont"], ["VA", "Virginia"], ["WA", "Washington"],
    ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"]
  ];
  var uid = 0;

  function endpoint() {
    return window.DD_NEWSLETTER_ENDPOINT || ENDPOINT;
  }

  function privacyHref() {
    return "/privacy.html";
  }

  function signupSource() {
    var path = String(location.pathname || "/");
    var params;
    try {
      params = new URLSearchParams(location.search);
    } catch (err) {
      return path;
    }
    var keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
    var parts = [];
    keys.forEach(function (key) {
      var value = params.get(key);
      if (value) parts.push(key + "=" + value);
    });
    return parts.length ? path + "?" + parts.join("&") : path;
  }

  function trackSignup() {
    try {
      if (typeof window.gtag === "function") {
        window.gtag("event", "newsletter_signup", {
          send_to: "G-T0DM4V2ENC",
          page_path: String(location.pathname || "/"),
          source: signupSource()
        });
      }
    } catch (err) {
      /* Analytics must never block signup. */
    }
  }

  function stateOptions() {
    var html = '<option value="">Select a state (optional)</option>';
    STATES.forEach(function (pair) {
      html += '<option value="' + pair[0] + '">' + pair[1] + "</option>";
    });
    return html;
  }

  function markup(compact, id) {
    var titleTag = compact ? "h3" : "h2";
    var extraFields = compact
      ? ""
      : (
        '<div class="dd-nl-field">' +
          '<label class="dd-nl-label" for="' + id + '-name">First name <span class="dd-nl-optional">(optional)</span></label>' +
          '<input id="' + id + '-name" name="first_name" type="text" autocomplete="given-name" maxlength="80">' +
        "</div>" +
        '<div class="dd-nl-field">' +
          '<label class="dd-nl-label" for="' + id + '-state">State <span class="dd-nl-optional">(optional)</span></label>' +
          '<select id="' + id + '-state" name="state">' + stateOptions() + "</select>" +
        "</div>"
      );
    return (
      '<div class="dd-nl-card">' +
        '<span class="dd-nl-kicker">Free cheat sheet</span>' +
        "<" + titleTag + ' class="dd-nl-title" id="' + id + '-title">' + (compact ? "Free 2027 Veteran Benefits Cheat Sheet" : "Get the free 2027 Veteran Benefits Cheat Sheet") + "</" + titleTag + ">" +
        '<p class="dd-nl-copy">' + (compact ? "VA changes, claim tips, and state benefits, about twice a month." : "VA changes that matter, claim tips, and state benefits, about twice a month. We send the PDF after you sign up.") + "</p>" +
        '<form class="dd-nl-form" novalidate>' +
          '<div class="dd-nl-grid">' +
            extraFields +
            '<div class="dd-nl-field dd-nl-field-email">' +
              '<label class="dd-nl-label" for="' + id + '-email">Email</label>' +
              '<input id="' + id + '-email" name="email" type="email" inputmode="email" autocomplete="email" required maxlength="254" placeholder="you@example.com">' +
            "</div>" +
            '<div class="dd-nl-hp" aria-hidden="true">' +
              '<label for="' + id + '-website">Website</label>' +
              '<input id="' + id + '-website" name="website" type="text" tabindex="-1" autocomplete="off">' +
            "</div>" +
            '<div class="dd-nl-actions">' +
              '<button class="dd-nl-submit" type="submit">Send me the cheat sheet</button>' +
            "</div>" +
          "</div>" +
          '<p class="dd-nl-privacy">No spam. Unsubscribe anytime. See our <a href="' + privacyHref() + '">privacy policy</a>.</p>' +
          '<p class="dd-nl-status" role="status" aria-live="polite" hidden></p>' +
        "</form>" +
        '<div class="dd-nl-success" hidden>' +
          '<span class="dd-nl-kicker">You are on the list</span>' +
          "<" + titleTag + ' class="dd-nl-title">Check your inbox</' + titleTag + ">" +
          '<p class="dd-nl-copy">We sent the 2027 Veteran Benefits Cheat Sheet. If you do not see it in a few minutes, look in spam or promotions.</p>' +
        "</div>" +
      "</div>"
    );
  }

  function setStatus(form, message, kind) {
    var status = form.querySelector(".dd-nl-status");
    if (!status) return;
    status.hidden = !message;
    status.textContent = message || "";
    status.classList.toggle("is-error", kind === "error");
    status.classList.toggle("is-success", kind === "success");
  }

  function showSuccess(root) {
    var form = root.querySelector(".dd-nl-form");
    var success = root.querySelector(".dd-nl-success");
    if (form) form.hidden = true;
    if (success) {
      success.hidden = false;
      var heading = success.querySelector(".dd-nl-title");
      if (heading) heading.setAttribute("tabindex", "-1");
      if (heading) heading.focus();
    }
  }

  function bind(root) {
    var form = root.querySelector(".dd-nl-form");
    if (!form || form.getAttribute("data-bound") === "1") return;
    form.setAttribute("data-bound", "1");
    var emailInput = form.querySelector('[name="email"]');
    var submit = form.querySelector(".dd-nl-submit");

    emailInput.addEventListener("blur", function () {
      var value = String(emailInput.value || "").trim();
      if (!value) return;
      var ok = EMAIL_RE.test(value);
      emailInput.setAttribute("aria-invalid", ok ? "false" : "true");
      if (!ok) setStatus(form, "Please enter a valid email address.", "error");
      else if (form.querySelector(".dd-nl-status").classList.contains("is-error")) setStatus(form, "", "");
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var email = String(emailInput.value || "").trim();
      var firstNameEl = form.querySelector('[name="first_name"]');
      var stateEl = form.querySelector('[name="state"]');
      var websiteEl = form.querySelector('[name="website"]');
      var firstName = firstNameEl ? String(firstNameEl.value || "").trim() : "";
      var state = stateEl ? String(stateEl.value || "").trim() : "";
      var website = websiteEl ? String(websiteEl.value || "") : "";

      emailInput.setAttribute("aria-invalid", "false");
      if (!email) {
        emailInput.setAttribute("aria-invalid", "true");
        setStatus(form, "Please enter your email address.", "error");
        emailInput.focus();
        return;
      }
      if (!EMAIL_RE.test(email)) {
        emailInput.setAttribute("aria-invalid", "true");
        setStatus(form, "Please enter a valid email address.", "error");
        emailInput.focus();
        return;
      }

      var payload = {
        email: email,
        source: signupSource(),
        website: website
      };
      if (firstName) payload.first_name = firstName;
      if (state) payload.state = state;

      submit.disabled = true;
      setStatus(form, "Sending…", "");

      fetch(endpoint(), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).then(function (res) {
        return res.json().then(function (data) {
          return { res: res, data: data };
        }).catch(function () {
          return { res: res, data: null };
        });
      }).then(function (result) {
        var data = result.data || {};
        if (result.res.ok && data.ok === true) {
          trackSignup();
          showSuccess(root);
          return;
        }
        var message = (data && data.error) ? String(data.error) : "We could not complete the signup. Please try again.";
        setStatus(form, message, "error");
        submit.disabled = false;
      }).catch(function () {
        setStatus(form, "We could not reach the signup service. Check your connection and try again.", "error");
        submit.disabled = false;
      });
    });
  }

  function render(mount) {
    if (!mount || mount.getAttribute("data-nl-ready") === "1") return;
    var compact = String(mount.getAttribute("data-newsletter") || "") === "compact";
    uid += 1;
    var id = "dd-nl-" + uid;
    mount.classList.add("dd-nl");
    if (compact) mount.classList.add("is-compact");
    mount.setAttribute("data-nl-ready", "1");
    mount.innerHTML = markup(compact, id);
    bind(mount);
  }

  function ensureFooterMount() {
    if (document.querySelector('[data-newsletter="full"]')) return;
    if (document.body && document.body.hasAttribute("data-newsletter-skip")) return;
    if (document.querySelector('[data-newsletter="compact"]')) return;
    var footer = document.querySelector("footer .wrap") || document.querySelector("footer");
    if (!footer) return;
    var mount = document.createElement("div");
    mount.setAttribute("data-newsletter", "compact");
    footer.insertBefore(mount, footer.firstChild);
  }

  function init() {
    if (window.__ddNewsletterInit) return;
    window.__ddNewsletterInit = true;
    ensureFooterMount();
    document.querySelectorAll("[data-newsletter]").forEach(render);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
