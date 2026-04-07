document.getElementById('btn-open').addEventListener('click', () => {
  chrome.tabs.create({ url: 'https://app.kollegio.ai/colleges' });
});
