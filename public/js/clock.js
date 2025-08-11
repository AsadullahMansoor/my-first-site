/**
 * Live Lahore (PKT) clock formatted in 24-hour tabular monospace.
 */
export function startClock(targetEl, timeZone = 'Asia/Karachi') {
  if (!targetEl) return () => {};

  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });

  const render = () => {
    targetEl.textContent = `LHE · ${formatter.format(new Date())} PKT`;
  };

  render();
  const timerId = window.setInterval(render, 1000);
  return () => window.clearInterval(timerId);
}
