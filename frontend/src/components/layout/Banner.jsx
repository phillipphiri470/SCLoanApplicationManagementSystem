import { useEffect } from 'react';

// A message strip. `tone` is success, info or error. Success and info messages
// dismiss themselves after a few seconds when `onDismiss` is given.
export default function Banner({ tone = 'info', children, onDismiss, action }) {
  const autoDismiss = tone !== 'error' && onDismiss;

  useEffect(() => {
    if (!autoDismiss) return undefined;
    const timer = setTimeout(onDismiss, 6000);
    return () => clearTimeout(timer);
  }, [autoDismiss, onDismiss, children]);

  return (
    <div className={`banner banner-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <span className="banner-text">{children}</span>
      {action}
      {onDismiss && (
        <button type="button" className="banner-close" aria-label="Dismiss message" onClick={onDismiss}>
          ×
        </button>
      )}
    </div>
  );
}
