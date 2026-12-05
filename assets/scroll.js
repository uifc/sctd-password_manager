document.addEventListener('click', function (event) {
  if (event.defaultPrevented || event.button !== 0) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  var link = event.target.closest('a[href^="#"]');
  if (!link) return;
  var id = decodeURIComponent(link.getAttribute('href').slice(1));
  var target = id ? document.getElementById(id) : document.documentElement;
  if (!target) return;
  event.preventDefault();
  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
