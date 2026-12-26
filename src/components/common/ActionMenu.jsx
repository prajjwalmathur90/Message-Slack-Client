import { MoreVertical } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function ActionMenu({ label, items, className = "", onOpenChange }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  const setMenuOpen = (next) => {
    setOpen(next);
    if (typeof onOpenChange === "function") {
      onOpenChange(next);
    }
  };

  useEffect(() => {
    if (!open) return undefined;

    const handleClickOutside = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
        if (typeof onOpenChange === "function") onOpenChange(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        if (typeof onOpenChange === "function") onOpenChange(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, onOpenChange]);

  return (
    <div
      ref={rootRef}
      className={`action-menu-root${open ? " is-open" : ""} ${className}`.trim()}
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        className="action-menu-trigger"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        title={label}
        onClick={(event) => {
          event.stopPropagation();
          setMenuOpen(!open);
        }}
      >
        <MoreVertical size={14} aria-hidden="true" />
      </button>

      {open && (
        <div className="action-menu-popover" role="menu">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                className={`action-menu-item${item.danger ? " is-danger" : ""}`}
                onClick={(event) => {
                  event.stopPropagation();
                  setMenuOpen(false);
                  item.onSelect();
                }}
              >
                {Icon && <Icon size={13} aria-hidden="true" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
