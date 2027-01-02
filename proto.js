/* Hill View prototype polish: booking + cabin-list confirmations, phone pill fix. Nothing is sent anywhere. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var txt = function (id) { var e = $(id); return e ? e.textContent.trim() : ""; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  /* ---------- Booking request ---------- */
  var form = $("bookForm"), msg = $("formMsg");
  if (form && msg) {
    var panel = document.createElement("div");
    panel.className = "hv-done card";
    panel.hidden = true;
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-label", "Your booking request");
    form.parentNode.insertBefore(panel, form);
    var grid = form.parentNode, aside = grid.querySelector("aside.summary");

    var icsHref = null;
    var makeIcs = function (a, d) {
      if (!a || !d) return null;
      var f = function (s) { return s.replace(/-/g, ""); };
      var stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
      var ics = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Hill View Mountains//Preview//EN",
        "BEGIN:VEVENT", "UID:" + stamp + "@hillview-preview", "DTSTAMP:" + stamp,
        "DTSTART;VALUE=DATE:" + f(a), "DTEND;VALUE=DATE:" + f(d),
        "SUMMARY:Hill View Mountains stay (preview\\, not booked)",
        "LOCATION:Hill View Mountains\\, near Stanthorpe QLD 4380",
        "DESCRIPTION:A booking request preview. Bookings are not open yet\\, so nothing was booked.",
        "END:VEVENT", "END:VCALENDAR"
      ].join("\r\n");
      if (icsHref) URL.revokeObjectURL(icsHref);
      icsHref = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
      return icsHref;
    };

    var show = function () {
      var first = (($("name") || {}).value || "").trim().split(/\s+/)[0] || "";
      var adults = +(($("adults") || {}).value || 0), kids = +(($("kids") || {}).value || 0);
      var guests = adults + " adult" + (adults === 1 ? "" : "s") + (kids ? ", " + kids + " child" + (kids === 1 ? "" : "ren") : "");
      var wood = txt("sWoodL"), woodN = parseInt(wood.replace(/\D/g, ""), 10) || 0;
      var href = makeIcs(($("arrive") || {}).value, ($("depart") || {}).value);
      var row = function (k, v) { return '<div class="hv-row"><span>' + esc(k) + "</span><span>" + esc(v) + "</span></div>"; };
      panel.innerHTML =
        '<p class="eyebrow">Request preview</p>' +
        '<h3 tabindex="-1">Thanks' + (first ? ", " + esc(first) : "") + ". Here's your request.</h3>" +
        '<p class="demo-note">Preview only: bookings aren\'t open yet, so nothing was sent and no booking was made.</p>' +
        '<div class="hv-sum">' +
          row("Dates", txt("sDates")) + row("Nights", txt("sNights")) + row("Guests", guests) +
          row("Site", txt("sPick")) + (woodN ? row(wood, txt("sWood")) : "") +
          '<div class="hv-row hv-total"><span>Total</span><span>' + esc(txt("sTotal")) + "</span></div>" +
        "</div>" +
        '<p class="hv-h">What happens next, once bookings open</p>' +
        '<ol class="hv-steps"><li>We check your site is free and reply within a day.</li>' +
        "<li>You pay to lock it in.</li>" +
        "<li>Directions and the gate code arrive before your stay.</li></ol>" +
        '<div class="hv-btns">' +
          (href ? '<a class="btn dark" href="' + href + '" download="hill-view-stay.ics">Add to my calendar</a>' : "") +
          '<button type="button" class="btn line" id="hvAgain">Make another request</button>' +
        "</div>";
      form.hidden = true;
      panel.hidden = false;
      if (aside) aside.hidden = true;
      if (grid) grid.classList.add("hv-sent");
      $("hvAgain").addEventListener("click", function () {
        panel.hidden = true; form.hidden = false; msg.textContent = ""; msg.className = "";
        if (aside) aside.hidden = false;
        if (grid) grid.classList.remove("hv-sent");
        form.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      panel.scrollIntoView({ behavior: "smooth", block: "start" });
      panel.querySelector("h3").focus({ preventScroll: true });
    };

    new MutationObserver(function () {
      if (/^Thanks/.test(msg.textContent.trim()) && panel.hidden) show();
    }).observe(msg, { childList: true, characterData: true, subtree: true });
  }

  /* ---------- Cabin list ---------- */
  var wmsg = $("waitMsg"), wform = $("waitForm");
  if (wmsg && wform) {
    var busy = false;
    new MutationObserver(function () {
      if (busy || !/^Thanks/.test(wmsg.textContent.trim())) return;
      busy = true;
      wmsg.innerHTML = "<strong>You're on the cabin list (preview).</strong> Nothing was sent. Once cabins open, this is where you'd hear first. " +
        '<a href="#walks">See the planned walks</a>';
      wmsg.className = "hv-wait-ok";
      wform.hidden = true;
      busy = false;
    }).observe(wmsg, { childList: true, characterData: true, subtree: true });
  }

  /* ---------- Feedback/Share pills: floating, they covered words and calendar dates, so they now sit at the end of the footer ---------- */
  var pv = $("pv"), col = document.querySelector("footer .wrap > div:last-child");
  if (pv && col) { col.appendChild(pv); pv.classList.add("hv-docked"); }
})();
