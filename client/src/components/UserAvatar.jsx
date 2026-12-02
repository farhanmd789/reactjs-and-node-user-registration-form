import { useState } from 'react';
import { resolveAssetUrl } from '../api/usersApi';

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function UserAvatar({ src, name, size = 'md' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedSrc = src && !imgFailed ? resolveAssetUrl(src) : '';

  if (resolvedSrc) {
    return (
      <img
        src={resolvedSrc}
        alt={name || 'User avatar'}
        className={`user-avatar user-avatar--${size}`}
        onError={() => setImgFailed(true)}
      />
    );
  }

  return (
    <div className={`user-avatar user-avatar--${size} user-avatar--fallback`} aria-label={name}>
      {getInitials(name)}
    </div>
  );
}
