import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export function QrCodeImage({
  value,
  size = 56,
  darkColor = '#0f172a',
  lightColor = '#ffffff00',
}: {
  value: string;
  size?: number;
  darkColor?: string;
  lightColor?: string;
}) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    const text = value?.trim() || 'CARDFORGE';
    QRCode.toDataURL(text, {
      width: Math.max(160, size * 3),
      margin: 1,
      color: {
        dark: darkColor,
        light: lightColor,
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        // Fallback handled silently
      });
    return () => {
      active = false;
    };
  }, [value, size, darkColor, lightColor]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="bg-slate-200/50 rounded-sm shrink-0"
      />
    );
  }

  return (
    <img
      src={dataUrl}
      alt="QR Code"
      referrerPolicy="no-referrer"
      style={{ width: size, height: size }}
      className="block shrink-0 select-none pointer-events-none"
    />
  );
}
