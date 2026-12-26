// Sends the search box text to the directory in the URL fragment (never sent to a server).
const form = document.querySelector<HTMLFormElement>('.search-form');
if (form) form.hidden = false; // without JavaScript the page offers browsing instead
form?.addEventListener('submit', (event) => {
  event.preventDefault();
  const q = form.querySelector<HTMLInputElement>('input[type="search"]')!.value.trim();
  location.assign(`${form.dataset.target}${q ? `#q=${encodeURIComponent(q)}` : ''}`);
});
