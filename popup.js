document.addEventListener('DOMContentLoaded', () => {
  const fontSelect = document.getElementById('fontSelect');
  const applyBtn = document.getElementById('applyBtn');

  // Load saved font from extension storage
  chrome.storage.sync.get(['selectedFont'], (result) => {
    if (result.selectedFont) {
      fontSelect.value = result.selectedFont;
    }
  });

  applyBtn.addEventListener('click', async () => {
    const selectedFont = fontSelect.value;
    
    // Save the selected font to storage
    chrome.storage.sync.set({ selectedFont: selectedFont });

    // Send a message to the active tab to update the font
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (tab) {
      chrome.tabs.sendMessage(tab.id, { action: "changeFont", font: selectedFont }, (response) => {
        if (chrome.runtime.lastError) {
          console.log("Could not send message, injecting script dynamically.");
          // Fallback if the content script hasn't been injected yet 
          // (e.g. extension was just installed and the page hasn't been refreshed)
          chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ['content.js']
          }).then(() => {
             chrome.tabs.sendMessage(tab.id, { action: "changeFont", font: selectedFont });
          }).catch(err => console.error("Script injection failed:", err));
        }
      });
      
      // Provide visual feedback
      applyBtn.textContent = "Applied!";
      setTimeout(() => {
        applyBtn.textContent = "Apply Font";
      }, 1500);
    }
  });
});
