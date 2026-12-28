(function () {
  var input = document.getElementById("qvl-search");
  var clearBtn = document.getElementById("qvl-clear");
  var countEl = document.getElementById("qvl-count");
  var emptyEl = document.getElementById("qvl-empty");
  if (!input) return;

  var cards = Array.prototype.slice.call(document.querySelectorAll(".qvl-card"));
  var cats = Array.prototype.slice.call(document.querySelectorAll(".qvl-cat"));

  function norm(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }

  function apply() {
    var q = norm(input.value);
    var shown = 0;
    cards.forEach(function (card) {
      var hay = norm(
        (card.getAttribute("data-search") || "") + " " +
        (card.querySelector("h3") ? card.querySelector("h3").textContent : "") + " " +
        Array.prototype.map.call(card.querySelectorAll(".qvl-btn"), function (btn) { return btn.textContent; }).join(" ")
      );
      var match = !q || hay.indexOf(q) !== -1;
      card.hidden = !match;
      if (match) shown += 1;
    });
    cats.forEach(function (cat) {
      var any = cat.querySelector(".qvl-card:not([hidden])");
      cat.hidden = !any;
    });
    if (countEl) {
      countEl.textContent = q
        ? shown + (shown === 1 ? " link matches" : " links match")
        : cards.length + " official links";
    }
    if (emptyEl) emptyEl.classList.toggle("show", shown === 0);
    if (clearBtn) clearBtn.hidden = !q;
  }

  input.addEventListener("input", apply);
  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      input.value = "";
      input.focus();
      apply();
    });
  }
  apply();
})();
