(function () {
  "use strict";

  var KEYWORDS = /^(def|return|if|elif|else|for|while|in|not|and|or|import|from|as|pass|break|continue|lambda|global|nonlocal|with|try|except|finally|raise|yield|class|is|None|True|False|del|assert)$/;

  var BUILTINS = /^(print|range|len|max|min|sum|sorted|reversed|list|dict|set|tuple|str|int|float|abs|bin|oct|hex|chr|ord|enumerate|zip|any|all|map|filter|open|input|format|count|index|join|split|replace|startswith|endswith|sort|append|remove|pop|keys|values|items|get|gcd|combinations|permutations|product|factorial|lcm)$/;

  var TOKENS = /(#[^\n]*)|('''[\s\S]*?'''|"""[\s\S]*?"""|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|([A-Za-z_][A-Za-z0-9_]*)|(\d+(?:\.\d+)?)/g;

  function esc(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function highlight(src) {
    var out = "";
    var last = 0;
    var m;
    TOKENS.lastIndex = 0;
    while ((m = TOKENS.exec(src)) !== null) {
      out += esc(src.slice(last, m.index));
      if (m[1] !== undefined) {
        out += '<span class="c">' + esc(m[1]) + "</span>";
      } else if (m[2] !== undefined) {
        out += '<span class="s">' + esc(m[2]) + "</span>";
      } else if (m[3] !== undefined) {
        var word = m[3];
        var cls = KEYWORDS.test(word) ? "k" : BUILTINS.test(word) ? "f" : "";
        if (!cls && /^\s*\(/.test(src.slice(TOKENS.lastIndex))) cls = "f";
        out += cls ? '<span class="' + cls + '">' + esc(word) + "</span>" : esc(word);
      } else {
        out += '<span class="n">' + esc(m[4]) + "</span>";
      }
      last = TOKENS.lastIndex;
    }
    out += esc(src.slice(last));
    return out;
  }

  function colorCode() {
    var blocks = document.querySelectorAll("pre.code code");
    for (var i = 0; i < blocks.length; i++) {
      blocks[i].innerHTML = highlight(blocks[i].textContent);
    }
  }

  function wireSolutions() {
    var buttons = document.querySelectorAll(".toggle");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function () {
        var panel = document.getElementById(this.getAttribute("data-target"));
        if (!panel) return;
        var open = panel.hasAttribute("hidden");
        if (open) panel.removeAttribute("hidden");
        else panel.setAttribute("hidden", "");
        this.setAttribute("aria-expanded", open ? "true" : "false");
        this.textContent = open ? "Скрыть решение" : "Показать решение";
      });
    }
  }

  function wireFilter() {
    var input = document.getElementById("filter");
    if (!input) return;
    var counter = document.getElementById("count");
    var items = document.querySelectorAll("#tasks > li");
    var total = items.length;

    function apply() {
      var q = input.value.trim().toLowerCase();
      var shown = 0;
      for (var i = 0; i < items.length; i++) {
        var hay = (items[i].getAttribute("data-search") || "") + " " + items[i].textContent.toLowerCase();
        var hit = !q || hay.indexOf(q) !== -1;
        items[i].style.display = hit ? "" : "none";
        if (hit) shown++;
      }
      if (counter) {
        counter.textContent = q
          ? "Подходит " + shown + " из " + total
          : "Готово " + document.querySelectorAll("#tasks a.card:not([aria-disabled])").length + " из " + total + " — остальные в работе";
      }
    }

    input.addEventListener("input", apply);
    apply();
  }

  function wireDisabled() {
    var cards = document.querySelectorAll('a[aria-disabled="true"]');
    for (var i = 0; i < cards.length; i++) {
      cards[i].addEventListener("click", function (e) {
        e.preventDefault();
      });
      cards[i].title = "Страница ещё не готова";
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    colorCode();
    wireSolutions();
    wireFilter();
    wireDisabled();
  });
})();
