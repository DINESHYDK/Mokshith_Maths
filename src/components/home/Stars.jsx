import { Star } from 'lucide-react';

export function Stars({ count, size = 18 }) {
  return (
    <span className="home-stars" role="img" aria-label={`${count} of 3 stars`}>
      {[1, 2, 3].map((n) => (
        <Star key={n} size={size} strokeWidth={2.5} fill={n <= count ? 'currentColor' : 'none'} className={n <= count ? 'is-star' : 'is-empty'} aria-hidden="true" />
      ))}
    </span>
  );
}
