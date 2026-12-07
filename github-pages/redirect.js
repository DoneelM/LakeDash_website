// The showcase moved from doneelm.github.io/LakeDash_website/ to lakedash.dev.
// Keep old links working: same page, query and anchor on the new domain.
(function () {
  var path = location.pathname.replace(/^\/LakeDash_website(?=\/|$)/i, '') || '/';
  location.replace('https://lakedash.dev' + path + location.search + location.hash);
})();
