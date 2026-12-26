export function BrandMark({ size = 28, variant = "color" }) {
  const bg = variant === "inverse" ? "#176B4A" : "#176B4A";
  const stroke = variant === "mono" ? "#FFFFFF" : "#FFFFFF";
  const accent = variant === "mono" ? "#B9DCCD" : "#B9DCCD";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="32" height="32" rx="7" fill={bg} />
      <path
        d="M9.5 7.5H17.2C20.5 7.5 22.7 9.4 22.7 12.6C22.7 15.1 21.3 16.8 18.9 17.4L23 24.5H18.3L14.7 18H13.6V24.5H9.5V7.5ZM13.6 11.1V14.7H16.8C18.1 14.7 18.8 14 18.8 12.9C18.8 11.7 18.1 11.1 16.8 11.1H13.6Z"
        fill={stroke}
      />
      <path d="M9.5 14.7H12.2V18H9.5V14.7Z" fill={accent} />
    </svg>
  );
}

export function BrandLockup({ size = 26, showText = true }) {
  return (
    <span className="brand-lockup">
      <BrandMark size={size} />
      {showText && <span className="brand-wordmark">relay</span>}
    </span>
  );
}
