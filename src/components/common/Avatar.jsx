import { useState } from "react";

import { getAvatarColors, getInitials } from "../../utils/avatar";

export function Avatar({
  name,
  src,
  size = 34,
  square = false,
  seed,
  title,
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const showImage = Boolean(src) && failedSrc !== src;
  const { bg, fg } = getAvatarColors(seed || name);
  const fontSize = Math.max(10, Math.round(size * 0.37));

  return (
    <span
      className={`avatar${square ? " avatar-square" : ""}`}
      style={{
        width: size,
        height: size,
        fontSize,
        backgroundColor: showImage ? "#e6e9e6" : bg,
        color: fg,
      }}
      title={title || name}
      aria-hidden={!title}
    >
      {showImage ? (
        <img
          src={src}
          alt={name || "User avatar"}
          loading="lazy"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        getInitials(name)
      )}
    </span>
  );
}
