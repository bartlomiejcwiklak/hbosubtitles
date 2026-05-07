function applyFont(fontFamily) {
  let styleEl = document.getElementById('hbo-sub-font-override');

  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'hbo-sub-font-override';
    document.head.appendChild(styleEl);
  }
  const css = `
    video::cue {
      font-family: ${fontFamily} !important;
    }
    [data-testid*="caption" i] *,
    [class*="caption" i] *,
    [class*="CaptionWindow"] *,
    [class*="subtitle-container" i] *,
    [class*="subtitle-renderer" i] *,
    div[style*="position: absolute"] > span[style*="font-family"] {
      font-family: ${fontFamily} !important;
    }
  `;

  styleEl.textContent = css;
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'changeFont') {
    applyFont(request.font);
    sendResponse({ status: "success" });
  }
});

chrome.storage.sync.get(['selectedFont'], (result) => {
  if (result.selectedFont) {
    applyFont(result.selectedFont);
  }
});
