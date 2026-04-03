// Overlay DOM injection and removal.
// Has no knowledge of cost calculation or DOM parsing.

/**
 * Inject (or update) the cost overlay into the event detail dialog.
 */
function injectOverlay(dialogEl, result, settings) {
  removeOverlay();

  const { totalCost, isEstimate, internalCount, externalCount, breakdown, isAllDay } = result;
  const currency = settings.currency || DEFAULT_CURRENCY;

  const container = document.createElement('div');
  container.id = OVERLAY_ID;

  if (isAllDay) {
    container.innerHTML = `
      <div class="mc-header">
        <span class="mc-title">Meeting Cost</span>
        <button class="mc-settings-btn" title="Configure salaries">&#9881;</button>
      </div>
      <div class="mc-cost mc-allday">All day &mdash; cost varies</div>
    `;
  } else {
    const formatted = formatCurrency(totalCost, currency, false);
    const costLabel = isEstimate ? `~${formatted} <span class="mc-est">est.</span>` : formatted;
    const durationMin = result.durationMinutes;
    const durationLabel = durationMin >= 60
      ? `${Math.floor(durationMin / 60)}h${durationMin % 60 ? ` ${durationMin % 60}m` : ''}`
      : `${durationMin}min`;

    const externalNote = externalCount > 0
      ? `<span class="mc-external">${externalCount} external guest${externalCount > 1 ? 's' : ''} excluded</span>`
      : '';

    const breakdownRows = breakdown.map((row) => `
      <tr>
        <td>${escapeHtml(row.name || row.email)}</td>
        <td>${formatCurrency(row.salary, currency, false)}/yr</td>
        <td class="${row.usedDefault ? 'mc-default' : ''}">${formatCurrency(row.cost, currency, false)}</td>
      </tr>
    `).join('');

    const breakdownOpen = settings.showBreakdown ? 'open' : '';

    container.innerHTML = `
      <div class="mc-header">
        <span class="mc-title">Meeting Cost</span>
        <button class="mc-settings-btn" title="Configure salaries">&#9881;</button>
      </div>
      <div class="mc-cost ${isEstimate ? 'mc-estimate' : ''}">${costLabel}</div>
      <div class="mc-meta">${internalCount} attendee${internalCount !== 1 ? 's' : ''} &middot; ${durationLabel} ${externalNote}</div>
      <details class="mc-breakdown" ${breakdownOpen}>
        <summary>Breakdown</summary>
        <table>
          <thead><tr><th>Person</th><th>Salary</th><th>Cost</th></tr></thead>
          <tbody>${breakdownRows}</tbody>
        </table>
      </details>
    `;
  }

  // Wire settings button to open options page
  container.querySelector('.mc-settings-btn').addEventListener('click', (e) => {
    e.stopPropagation();
    chrome.runtime.sendMessage({ type: 'openOptions' });
  });

  // Insert at the top of the dialog's scrollable content area
  const insertTarget = findDialogContentRoot(dialogEl);
  if (insertTarget) {
    insertTarget.insertBefore(container, insertTarget.firstChild);
  } else {
    dialogEl.insertBefore(container, dialogEl.firstChild);
  }
}

function removeOverlay() {
  const existing = document.getElementById(OVERLAY_ID);
  if (existing) existing.remove();
}

/**
 * Find the best insertion point inside the dialog —
 * usually the first scrollable/content div, not the dialog root itself.
 */
function findDialogContentRoot(dialogEl) {
  // Try to find a direct content container that isn't the outermost dialog wrapper
  const candidates = dialogEl.querySelectorAll('div[jsname], div[class]');
  for (const el of candidates) {
    if (el.children.length >= 2) return el;
  }
  return dialogEl;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
