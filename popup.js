document.addEventListener('DOMContentLoaded', () => {
  const fontSelect = document.getElementById('fontSelect');
  const applyBtn = document.getElementById('applyBtn');

  chrome.storage.sync.get(['selectedFont'], (result) => {
    if (result.selectedFont) {
      fontSelect.value = result.selectedFont;
    }
  });

  applyBtn.addEventListener('click', async () => {
    const selectedFont = fontSelect.value;

    chrome.storage.sync.set({ selectedFont: selectedFont });

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    if (tab) {
      chrome.tabs.sendMessage(tab.id, { action: "changeFont", font: selectedFont }, (response) => {
        if (chrome.runtime.lastError) {
          console.log("Could not send message, injecting script dynamically.");
          chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ['content.js']
          }).then(() => {
            chrome.tabs.sendMessage(tab.id, { action: "changeFont", font: selectedFont });
          }).catch(err => console.error("Script injection failed:", err));
        }
      });

      applyBtn.textContent = "Applied!";
      setTimeout(() => {
        applyBtn.textContent = "Apply Font";
      }, 1500);
    }
  });
});
