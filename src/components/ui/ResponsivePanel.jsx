import { useEffect, useRef } from "react";
import { FiArrowLeft, FiX } from "react-icons/fi";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";

/**
 * One panel, two layouts (pure CSS, no JS breakpoint, so no re-render on resize):
 *  - below 992px: bottom sheet with a grabber (drag it down to close)
 *  - 992px and up: right-hand drawer
 *
 * Mount it only while it should be visible (`{open && <Panel .../>}`) so its content starts fresh.
 */
export default function ResponsivePanel({
  title,
  subtitle,
  onClose,
  onBack,
  children,
  footer,
  wide,
}) {
  useBodyScrollLock(true);

  const panelRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const onKey = e => e.key === "Escape" && closeRef.current?.();
    window.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // drag the grabber down to dismiss the sheet
  const drag = useRef({ y: 0, dy: 0, on: false });
  const onGrabDown = e => {
    drag.current = { y: e.clientY, dy: 0, on: true };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    if (panelRef.current) panelRef.current.style.transition = "none";
  };
  const onGrabMove = e => {
    if (!drag.current.on) return;
    const dy = Math.max(0, e.clientY - drag.current.y);
    drag.current.dy = dy;
    if (panelRef.current) panelRef.current.style.transform = `translateY(${dy}px)`;
  };
  const onGrabUp = () => {
    if (!drag.current.on) return;
    drag.current.on = false;
    const el = panelRef.current;
    // snap back first: onClose may refuse (for example while a payment is sending)
    if (el) {
      el.style.transition = "transform 0.18s ease";
      el.style.transform = "";
    }
    if (drag.current.dy > 110) onClose?.();
  };

  return (
    <div
      className="ui-panel-backdrop"
      onMouseDown={e => e.target === e.currentTarget && onClose?.()}>
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`ui-panel ${wide ? "ui-panel-wide" : ""}`}>
        <div
          className="ui-panel-grab"
          onPointerDown={onGrabDown}
          onPointerMove={onGrabMove}
          onPointerUp={onGrabUp}
          onPointerCancel={onGrabUp}>
          <span />
        </div>
        <div className="ui-panel-header">
          {onBack && (
            <button
              type="button"
              className="ui-icon-btn"
              onClick={onBack}
              aria-label="Back">
              <FiArrowLeft />
            </button>
          )}
          <div className="ui-panel-heading">
            <h5 className="ui-panel-title">{title}</h5>
            {subtitle && <p className="ui-panel-sub">{subtitle}</p>}
          </div>
          <button
            type="button"
            className="ui-icon-btn ms-auto"
            onClick={onClose}
            aria-label="Close">
            <FiX />
          </button>
        </div>
        <div className="ui-panel-body">{children}</div>
        {footer && <div className="ui-panel-footer">{footer}</div>}
      </div>
    </div>
  );
}
