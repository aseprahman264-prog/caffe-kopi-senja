'use client';

import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import QRCodeStyling from 'qr-code-styling';

export interface BrandedQrRef {
  downloadPng: (filename: string) => void;
}

interface BrandedQrCodeProps {
  url: string;
  logoUrl?: string;
  size?: number;
}

// Ikon kopi SVG bawaan (Data URL) jika admin belum mengunggah logo kafe
const DEFAULT_COFFEE_LOGO =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="28" fill="#059669"/>
      <g transform="translate(30, 30)" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M17 8h1a4 4 0 1 1 0 8h-1" transform="scale(2.3)"/>
        <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" transform="scale(2.3)"/>
        <line x1="6" x2="6" y1="2" y2="4" transform="scale(2.3)"/>
        <line x1="10" x2="10" y1="2" y2="4" transform="scale(2.3)"/>
        <line x1="14" x2="14" y1="2" y2="4" transform="scale(2.3)"/>
      </g>
    </svg>
  `);

const BrandedQrCode = forwardRef<BrandedQrRef, BrandedQrCodeProps>(
  ({ url, logoUrl, size = 164 }, ref) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const qrInstanceRef = useRef<QRCodeStyling | null>(null);

    const activeLogo = logoUrl && logoUrl.trim() !== '' ? logoUrl : DEFAULT_COFFEE_LOGO;

    useEffect(() => {
      const qr = new QRCodeStyling({
        width: size,
        height: size,
        type: 'canvas',
        data: url,
        image: activeLogo,
        margin: 4,
        qrOptions: {
          typeNumber: 0,
          mode: 'Byte',
          errorCorrectionLevel: 'H', // Koreksi error tertinggi agar QR tetap 100% terbaca meski ada logo di tengah
        },
        imageOptions: {
          hideBackgroundDots: true,
          imageSize: 0.36,
          margin: 5,
          crossOrigin: 'anonymous',
        },
        dotsOptions: {
          color: '#0f172a',
          type: 'rounded',
        },
        backgroundOptions: {
          color: '#ffffff',
        },
        cornersSquareOptions: {
          color: '#059669',
          type: 'extra-rounded',
        },
        cornersDotOptions: {
          color: '#0f172a',
          type: 'dot',
        },
      });

      qrInstanceRef.current = qr;
      if (containerRef.current) {
        containerRef.current.innerHTML = '';
        qr.append(containerRef.current);
      }
    }, [url, activeLogo, size]);

    useImperativeHandle(ref, () => ({
      downloadPng: (filename: string) => {
        if (!qrInstanceRef.current) return;
        qrInstanceRef.current.update({ width: 600, height: 600 });
        qrInstanceRef.current.download({
          name: filename,
          extension: 'png',
        });
        setTimeout(() => {
          qrInstanceRef.current?.update({ width: size, height: size });
        }, 200);
      },
    }));

    return (
      <div
        ref={containerRef}
        className="flex items-center justify-center [&>canvas]:rounded-xl [&>canvas]:max-w-full [&>canvas]:h-auto"
      />
    );
  }
);

BrandedQrCode.displayName = 'BrandedQrCode';

export default BrandedQrCode;