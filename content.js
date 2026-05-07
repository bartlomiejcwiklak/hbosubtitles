function applyFont(fontFamily) {
  let styleEl = document.getElementById('hbo-sub-font-override');
  
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'hbo-sub-font-override';
    document.head.appendChild(styleEl);
  }

  // Max uses various approaches for rendering subtitles:
  // 1. Native HTML5 `<track>` uses `::cue`
  // 2. Custom DOM overlays often use class names with "subtitle", "caption", etc.
  // We apply the !important flag to ensure our styles override the inline styles or default CSS.
  
  const css = `
    /* Native HTML5 track subtitles */
    video::cue {
      font-family: ${fontFamily} !important;
    }
    
    /* Custom DOM-based subtitles */
    /* We avoid generic "subtitle" classes because they often match UI elements like episode titles. */
    /* Instead we target specific caption containers or elements that are explicitly captions. */
    [data-testid*="caption" i] *,
    [class*="caption" i] *,
    [class*="CaptionWindow"] *,
    [class*="subtitle-container" i] *,
    [class*="subtitle-renderer" i] *,
    /* Often subtitle overlays use inline positioning */
    div[style*="position: absolute"] > span[style*="font-family"] {
      font-family: ${fontFamily} !important;
    }
  `;
  
  styleEl.textContent = css;
}

// Listen for messages from the popup script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'changeFont') {
    applyFont(request.font);
    sendResponse({ status: "success" });
  }
});

// Load and apply the saved font as soon as the content script is injected
chrome.storage.sync.get(['selectedFont'], (result) => {
  if (result.selectedFont) {
    applyFont(result.selectedFont);
  }
});
