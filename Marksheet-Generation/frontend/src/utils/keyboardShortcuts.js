/**
 * Keyboard Shortcuts Utility
 * Handles keyboard shortcuts for better UX
 */

export const useKeyboardShortcuts = (shortcuts) => {
  const handleKeyDown = (e) => {
    // Don't trigger shortcuts when typing in inputs
    if (
      e.target.tagName === "INPUT" ||
      e.target.tagName === "TEXTAREA" ||
      e.target.isContentEditable
    ) {
      return;
    }

    const key = e.key.toLowerCase();
    const ctrl = e.ctrlKey || e.metaKey;
    const shift = e.shiftKey;
    const alt = e.altKey;

    // Check each shortcut
    Object.entries(shortcuts).forEach(([shortcut, handler]) => {
      const parts = shortcut.toLowerCase().split("+");
      const hasCtrl = parts.includes("ctrl") || parts.includes("cmd");
      const hasShift = parts.includes("shift");
      const hasAlt = parts.includes("alt");
      const keyPart = parts.find((p) => !["ctrl", "cmd", "shift", "alt"].includes(p));

      if (
        keyPart === key &&
        hasCtrl === ctrl &&
        hasShift === shift &&
        hasAlt === alt
      ) {
        e.preventDefault();
        handler();
      }
    });
  };

  return handleKeyDown;
};

// Common shortcuts
export const commonShortcuts = {
  "ctrl+k": () => {
    // Focus search (can be customized per page)
    const searchInput = document.querySelector('input[type="text"], input[type="search"]');
    if (searchInput) {
      searchInput.focus();
    }
  },
  "escape": () => {
    // Close modals/dialogs
    const closeButtons = document.querySelectorAll('[aria-label="Close"], .modal-close');
    if (closeButtons.length > 0) {
      closeButtons[closeButtons.length - 1].click();
    }
  },
};

