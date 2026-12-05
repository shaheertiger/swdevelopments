(function () {
  var C = window.SW || {};
  function gtagSafe() { if (typeof window.gtag === "function") window.gtag.apply(null, arguments); }

  // Click-to-call conversion (fires once per page view to avoid double counting).
  var callFired = false;
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"]');
    if (!a) return;
    gtagSafe("event", "phone_call_click", { link_location: a.getAttribute("data-loc") || "page" });
    if (C.adsId && C.callClickLabel && !callFired) {
      callFired = true;
      gtagSafe("event", "conversion", { send_to: C.adsId + "/" + C.callClickLabel, value: C.callValue, currency: C.currency, transport_type: "beacon" });
    }
  });

  // Keep gclid / UTM so leads can be matched to the ad that drove them.
  try {
    var qs = new URLSearchParams(location.search);
    ["gclid", "gbraid", "wbraid", "utm_source", "utm_medium", "utm_campaign", "utm_term"].forEach(function (k) {
      if (qs.get(k)) sessionStorage.setItem("sw_" + k, qs.get(k));
    });
  } catch (_) {}

  // Quote form
  document.querySelectorAll("form[data-lead]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = form.querySelector(".form-status");
      var btn = form.querySelector('button[type="submit"]');
      var data = Object.fromEntries(new FormData(form).entries());
      try {
        ["gclid", "gbraid", "wbraid", "utm_source", "utm_medium", "utm_campaign", "utm_term"].forEach(function (k) {
          var v = sessionStorage.getItem("sw_" + k); if (v) data[k] = v;
        });
      } catch (_) {}
      data.page = location.pathname;
      if (!data.name || !data.phone) {
        status.textContent = "Please add your name and phone number.";
        status.className = "form-status err"; return;
      }
      btn.disabled = true; btn.textContent = "Sending…"; status.textContent = "";
      fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data)
      }).then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error(j.error || "Error"); }); })
        .then(function () { location.href = "/thank-you"; })
        .catch(function () {
          btn.disabled = false; btn.textContent = "Get My Free Quote";
          status.innerHTML = 'Sorry, that didn’t go through. Please call us at <a href="tel:' + C.phoneTel + '">' + C.phone + "</a>.";
          status.className = "form-status err";
        });
    });
  });

  // Lightbox
  var dlg = document.getElementById("lightbox");
  if (dlg && dlg.showModal) {
    var img = dlg.querySelector("img"), cap = dlg.querySelector("p");
    document.querySelectorAll("[data-zoom]").forEach(function (b) {
      b.addEventListener("click", function () {
        var i = b.querySelector("img");
        img.src = i.currentSrc || i.src; img.alt = i.alt; cap.textContent = i.alt;
        dlg.showModal();
      });
    });
    dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.classList.contains("close")) dlg.close(); });
  }
})();
