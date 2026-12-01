/* SEO Test Lab: an intentionally render-blocking script (loaded in <head>
   without defer/async). It busy-waits ~300 ms to delay first paint. */
(function () {
  var end = Date.now() + 300;
  while (Date.now() < end) { /* block the main thread on purpose */ }
})();
