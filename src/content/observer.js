// MutationObserver management for Google Calendar's SPA.

let _dialogObserver = null;
let _debounceTimer = null;

/**
 * Start watching document.body for event detail dialogs opening and closing.
 * @param {Function} onOpen  - called with the dialog element when it appears
 * @param {Function} onClose - called when the dialog is removed
 */
function initDialogObserver(onOpen, onClose) {
  if (_dialogObserver) _dialogObserver.disconnect();

  _dialogObserver = new MutationObserver((mutations) => {
    clearTimeout(_debounceTimer);
    _debounceTimer = setTimeout(() => {
      handleMutations(mutations, onOpen, onClose);
    }, 50);
  });

  _dialogObserver.observe(document.body, { childList: true, subtree: true });
}

function handleMutations(mutations, onOpen, onClose) {
  for (const mutation of mutations) {
    // Check for added nodes that are or contain a dialog
    for (const node of mutation.addedNodes) {
      if (node.nodeType !== Node.ELEMENT_NODE) continue;
      const dialog = node.matches(SELECTORS.DIALOG) ? node : node.querySelector(SELECTORS.DIALOG);
      if (dialog) {
        onOpen(dialog);
        return;
      }
    }

    // Check for removed nodes that contained a dialog
    for (const node of mutation.removedNodes) {
      if (node.nodeType !== Node.ELEMENT_NODE) continue;
      const hadDialog = node.matches(SELECTORS.DIALOG) || node.querySelector(SELECTORS.DIALOG);
      if (hadDialog) {
        onClose();
        return;
      }
    }
  }

  // Also handle the case where the dialog updates in-place (navigating between events)
  const currentDialog = document.querySelector(SELECTORS.DIALOG);
  if (currentDialog && !document.getElementById(OVERLAY_ID)) {
    onOpen(currentDialog);
  }
}

function disconnectAll() {
  if (_dialogObserver) {
    _dialogObserver.disconnect();
    _dialogObserver = null;
  }
  clearTimeout(_debounceTimer);
}
