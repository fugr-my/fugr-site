// FUGR / track.js — what visitors do on the page, reported to Google Analytics 4 and Google Ads.
//
// ┌──────────────────────────────────────────────────────────────────────────────────────────────┐
// │ TO SWITCH GA4 ON: paste the GA4 Measurement ID between the quotes on the line below.         │
// │ It looks like G-XXXXXXXXXX. While these quotes are empty, nothing is loaded or sent to GA4.  │
// └──────────────────────────────────────────────────────────────────────────────────────────────┘
var FUGR_GA4_ID = "";

// Google Ads (account 694-962-9001): the Google tag, and the conversion "WhatsApp or email click",
// counted when someone who came from an ad presses a WhatsApp or email button.
// Empty quotes on the first line switch Google Ads tracking off.
var FUGR_ADS_TAG_ID = "AW-18604266536";
var FUGR_ADS_CONVERSION = "AW-18604266536/Hxu-CLrjsMIdEKiomqdF";

// Events sent (GA4 > Reports > Engagement > Events):
//   whatsapp_click   a WhatsApp button or link was pressed. Mark this one as a key event in GA4.
//                    cta_location: hero, form, menu, top_button (wide screens), sticky_bar (phones),
//                                  footer, or the section's id
//                    cta_intent:   leaving_malaysia, entering_malaysia, or general
//                    cta_text:     the words on the button
//   email_click      the email address was pressed (same cta_location)
//   section_view     a section was on screen for the first time in this visit (section: its id),
//                    so the report shows how far down the page people get
(function () {
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  var load = function (src) {
    var s = document.createElement("script");
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  };
  var on = /^G-[A-Z0-9]{6,}$/.test(FUGR_GA4_ID);
  var ads = /^AW-\d+$/.test(FUGR_ADS_TAG_ID) && FUGR_ADS_CONVERSION.indexOf(FUGR_ADS_TAG_ID + "/") === 0;
  if (on || ads) {   // the Google tag is loaded once, then each account is switched on with its own config
    load("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(on ? FUGR_GA4_ID : FUGR_ADS_TAG_ID));
    window.gtag("js", new Date());
  }
  if (on) window.gtag("config", FUGR_GA4_ID);
  if (ads) window.gtag("config", FUGR_ADS_TAG_ID);

  // GA4 events go to GA4 only, so Google Ads receives nothing but the conversion
  var send = function (name, params) {
    if (!on) return;
    params = params || {};
    params.send_to = FUGR_GA4_ID;
    window.gtag("event", name, params);
  };
  var convert = function () {
    if (ads) window.gtag("event", "conversion", { send_to: FUGR_ADS_CONVERSION });
  };

  // Where on the page a link sits
  var where = function (el) {
    if (el.closest(".ask")) return "form";
    if (el.closest(".navpanel")) return "menu";
    if (el.closest("#top-cta")) return "top_button";
    if (el.closest("#sticky-cta")) return "sticky_bar";
    if (el.closest(".hero")) return "hero";
    if (el.closest("footer")) return "footer";
    var sec = el.closest("section[id]");
    return sec ? sec.id : "other";
  };
  var words = function (el) {
    var c = el.cloneNode(true), hidden = c.querySelectorAll(".sr-only, svg");
    for (var i = 0; i < hidden.length; i++) hidden[i].remove();
    return c.textContent.replace(/\s+/g, " ").trim().slice(0, 80);
  };

  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[href]") : null;
    if (!a || e.defaultPrevented) return;   // the form stops a press when the country is still empty
    var href = a.getAttribute("href") || "";
    if (href.indexOf("wa.me/") !== -1) {
      var intent = /bring%20a%20pet%20into%20Malaysia/i.test(href) ? "entering_malaysia" : /eligibility%20check/i.test(href) ? "leaving_malaysia" : "general";
      send("whatsapp_click", { cta_location: where(a), cta_intent: intent, cta_text: words(a) });
      convert();
    } else if (href.indexOf("mailto:") === 0) {
      send("email_click", { cta_location: where(a) });
      convert();
    }
  });

  // How far down the page people get: each section, the first time a good part of it is on screen
  if ("IntersectionObserver" in window) {
    var seen = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting || seen[en.target.id]) return;
        seen[en.target.id] = true;
        io.unobserve(en.target);
        send("section_view", { section: en.target.id });
      });
    }, { rootMargin: "-40% 0px -40% 0px" });   // counts once the section crosses the middle of the screen
    var secs = document.querySelectorAll("main section[id]");
    for (var i = 0; i < secs.length; i++) io.observe(secs[i]);
  }
})();
