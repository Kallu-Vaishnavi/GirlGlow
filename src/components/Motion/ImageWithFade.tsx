import React, { useState } from 'react';

interface ImageWithFadeProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackLabel?: string;
}

export const ImageWithFade: React.FC<ImageWithFadeProps> = ({
  fallbackLabel,
  className = '',
  onLoad,
  onError,
  ...props
}) => {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  if (errored) {
    return (
      <div
        className={className}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '16px',
          textAlign: 'center',
          color: 'var(--color-grey)',
          backgroundColor: 'var(--color-ivory)',
          fontSize: '0.82rem',
          width: '100%',
          height: '100%',
        }}
      >
        {fallbackLabel || props.alt || 'GirlGlow'}
      </div>
    );
  }

  return (
    <img
      {...props}
      className={`gg-fade-img ${loaded ? 'is-loaded' : ''} ${className}`.trim()}
      onLoad={(e) => {
        setLoaded(true);
        onLoad?.(e);
      }}
      onError={(e) => {
        setErrored(true);
        onError?.(e);
      }}
    />
  );
};
