import { useState } from 'react';
import { getCoinImageUrl } from '../api/cryptoApi';

interface CoinImageProps {
  coinId: string;
  src?: string;
  alt: string;
  className?: string;
  size?: 'small' | 'large' | 'standard' | 'thumb';
  fallbackSize?: 'small' | 'large' | 'standard' | 'thumb';
}

/**
 * CoinImage component with automatic fallback to public CDN when CoinGecko images fail
 * Handles quota errors and image loading failures gracefully
 */
export const CoinImage = ({
  coinId,
  src,
  alt,
  className = '',
  fallbackSize = 'standard'
}: CoinImageProps) => {
  const [imgSrc, setImgSrc] = useState<string>(src || '');
  const [hasError, setHasError] = useState(false);

  const handleError = () => {
    if (!hasError) {
      // First error: try fallback to public CDN
      setHasError(true);
      const fallbackUrl = getCoinImageUrl(coinId, fallbackSize);
      setImgSrc(fallbackUrl);
    } else {
      // Second error: show placeholder or empty
      setImgSrc('data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40"%3E%3Crect width="40" height="40" fill="%23e5e7eb"/%3E%3C/svg%3E');
    }
  };

  // If no src provided, use fallback CDN directly
  const imageSrc = imgSrc || getCoinImageUrl(coinId, fallbackSize);

  return (
    <img
      src={imageSrc}
      alt={alt}
      className={className}
      onError={handleError}
      loading="lazy"
    />
  );
};
