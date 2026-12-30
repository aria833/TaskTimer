// Fail closed if opened directly, embedded by another site, or given same-origin access.
window.addEventListener("message", function start(event) {
  if (window.top === window || window.origin !== "null" || event.source !== parent ||
      event.origin !== new URL(location.href).origin || event.data !== "start") return;
  window.removeEventListener("message", start);
  new ResizeObserver(() => {
    parent.postMessage({ partnerHeight: Math.ceil(document.body.getBoundingClientRect().height) }, event.origin);
  }).observe(document.body);
  function load(url) {
    const script = document.createElement("script");
    script.src = url;
    script.async = true;
    script.crossOrigin = "anonymous";
    document.head.append(script);
  }
  window.dataLayer = [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag("js", new Date());
  gtag("config", "G-SZD9X7XMWG", { page_location: new URL("./", location.href).href, page_title: "TaskTimer" });
  load("https://www.googletagmanager.com/gtag/js?id=G-SZD9X7XMWG");
  load("https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6247891157260770");
});
