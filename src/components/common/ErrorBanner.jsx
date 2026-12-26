import { AlertCircle, AlertTriangle, Info } from "lucide-react";

const ICONS = {
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

export function ErrorBanner({
  tone = "error",
  message,
  action = null,
  className = "",
}) {
  if (!message) return null;
  const Icon = ICONS[tone] || AlertCircle;

  return (
    <div
      className={`banner banner-${tone} ${className}`.trim()}
      role={tone === "error" ? "alert" : "status"}
    >
      <Icon size={15} className="banner-icon" aria-hidden="true" />
      <div className="banner-body">{message}</div>
      {action}
    </div>
  );
}
