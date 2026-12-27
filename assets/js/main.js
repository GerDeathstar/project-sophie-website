const nav = document.getElementById('nav');
const toggle = document.getElementById('menu');
function menu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
toggle.addEventListener('click', () => menu(!nav.classList.contains('open')));
document.addEventListener('click', e => { if (!toggle.contains(e.target)) menu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', e => { if (!e.target.closest('header')) menu(false); });
matchMedia('(max-width:800px)').addEventListener('change', () => menu(false));
document.documentElement.classList.add('has-menu');
document.getElementById('year').textContent = new Date().getFullYear();
// Old bookmarks pointed to the setup accordion on the homepage.
if (document.getElementById('collections') && ['#setup','#pz'].includes(location.hash)) {
  if (location.hash === '#pz') location.replace(nav.querySelector('a[href*="zomboid"]:not([href*="atlas"])').href + '#setup');
  else document.getElementById('collections').scrollIntoView();
}
// Open directly linked troubleshooting and cleanup sections.
function revealSection() {
  const section = document.getElementById(location.hash.slice(1));
  if (section?.matches('details')) section.open = true;
}
addEventListener('hashchange', revealSection);
revealSection();

// The message stays in this tab until the visitor copies it.
const report = document.getElementById('reportText');
if (report) {
  const button = document.getElementById('copyReport');
  const status = document.getElementById('copyStatus');
  button.hidden = false;
  report.addEventListener('input', () => { status.textContent = ''; });
  button.addEventListener('click', async () => {
    if (!report.value.trim()) {
      status.textContent = 'Enter a message to copy.';
      report.focus();
      return;
    }
    try {
      await navigator.clipboard.writeText(report.value);
      status.textContent = 'Copied. Paste your report into Discord and attach your log.';
    } catch {
      report.focus();
      report.select();
      status.textContent = 'Message selected. Use Copy, then paste it into Discord.';
    }
  });
}
