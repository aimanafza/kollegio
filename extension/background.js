// Kollegio Fit — Background Service Worker
// Minimal: handles icon badge updates and message routing

chrome.runtime.onInstalled.addListener(() => {
  console.log('Kollegio Fit installed.');
});

// Relay messages between content script and sidebar iframe
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'SET_BADGE') {
    chrome.action.setBadgeText({
      text: message.score ? `${message.score}%` : '',
      tabId: sender.tab.id
    });
    chrome.action.setBadgeBackgroundColor({ color: '#2d6a42' });
  }
  sendResponse({ ok: true });
  return true;
});
