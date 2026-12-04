'use client';

import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import QRCodeStyling from 'qr-code-styling';

export interface BrandedQrCardPayload {
  filename: string;
  cafeName: string;
  tableNum: string;
  wifiPassword: string;
  logoUrl?: string;
}

export interface BrandedQrRef {
  downloadCardPng: (payload: BrandedQrCardPayload) => Promise<void>;
}

interface BrandedQrCodeProps {
  url: string;
  logoUrl?: string;
  size?: number;
}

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

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

const BrandedQrCode = forwardRef<BrandedQrRef, BrandedQrCodeProps>(
  ({ url, logoUrl, size = 160 }, ref) => {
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
          errorCorrectionLevel: 'H',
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
      downloadCardPng: async ({ filename, cafeName, tableNum, wifiPassword }) => {
        // 1. Render QR Code beresolusi tinggi (360x360)
        const hdQr = new QRCodeStyling({
          width: 360,
          height: 360,
          type: 'canvas',
          data: url,
          image: activeLogo,
          margin: 6,
          qrOptions: {
            typeNumber: 0,
            mode: 'Byte',
            errorCorrectionLevel: 'H',
          },
          imageOptions: {
            hideBackgroundDots: true,
            imageSize: 0.36,
            margin: 8,
            crossOrigin: 'anonymous',
          },
          dotsOptions: { color: '#0f172a', type: 'rounded' },
          backgroundOptions: { color: '#ffffff' },
          cornersSquareOptions: { color: '#059669', type: 'extra-rounded' },
          cornersDotOptions: { color: '#0f172a', type: 'dot' },
        });

        const rawQrBlob = await hdQr.getRawData('png');
        if (!rawQrBlob) return;

        const qrBlobUrl = URL.createObjectURL(rawQrBlob as Blob);
        const qrImg = await loadImage(qrBlobUrl);
        const logoImg = await loadImage(activeLogo);

        // 2. Siapkan Canvas Kartu Meja HD (640 x 880 px)
        const W = 640;
        const H = 880;
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Background putih penuh + border luar kartu
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);

        drawRoundedRect(ctx, 12, 12, W - 24, H - 24, 44);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#e2e8f0';
        ctx.stroke();

        // Clip isi kartu agar sudut atas mengikuti rounded card
        ctx.save();
        drawRoundedRect(ctx, 14, 14, W - 28, H - 28, 42);
        ctx.clip();

        // Header Gelap Premium (Slate 900)
        const HEADER_H = 225;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, W, HEADER_H);

        // Lingkaran dekorasi halus di header
        ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
        ctx.beginPath();
        ctx.arc(W - 40, 35, 95, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(251, 191, 36, 0.12)';
        ctx.beginPath();
        ctx.arc(45, HEADER_H - 15, 75, 0, Math.PI * 2);
        ctx.fill();

        // Logo & Nama Kafe di Header
        ctx.font = '800 28px system-ui, -apple-system, sans-serif';
        const titleText = cafeName.slice(0, 26);
        const titleWidth = ctx.measureText(titleText).width;
        const logoSize = 46;
        const totalHeaderRowW = logoSize + 14 + titleWidth;
        const startX = (W - totalHeaderRowW) / 2;

        if (logoImg) {
          ctx.save();
          drawRoundedRect(ctx, startX, 46, logoSize, logoSize, 12);
          ctx.clip();
          ctx.drawImage(logoImg, startX, 46, logoSize, logoSize);
          ctx.restore();
        }

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(titleText, startX + logoSize + 14, 69);

        // Pill Badge "MEJA XX"
        const badgeW = 240;
        const badgeH = 54;
        const badgeX = (W - badgeW) / 2;
        const badgeY = 126;
        drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 27);
        ctx.fillStyle = '#10b981';
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = '900 24px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`MEJA ${tableNum}`, W / 2, badgeY + badgeH / 2 + 1);

        // Bingkai Kotak QR Code di Tengah
        const frameSize = 420;
        const frameX = (W - frameSize) / 2;
        const frameY = 272;
        drawRoundedRect(ctx, frameX, frameY, frameSize, frameSize, 34);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#cbd5e1';
        ctx.stroke();

        // Aksen Sudut Viewfinder Emerald
        const cornerLen = 34;
        const cornerPad = 14;
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';

        // Kiri Atas
        ctx.beginPath();
        ctx.moveTo(frameX + cornerPad, frameY + cornerPad + cornerLen);
        ctx.lineTo(frameX + cornerPad, frameY + cornerPad);
        ctx.lineTo(frameX + cornerPad + cornerLen, frameY + cornerPad);
        ctx.stroke();

        // Kanan Atas
        ctx.beginPath();
        ctx.moveTo(frameX + frameSize - cornerPad - cornerLen, frameY + cornerPad);
        ctx.lineTo(frameX + frameSize - cornerPad, frameY + cornerPad);
        ctx.lineTo(frameX + frameSize - cornerPad, frameY + cornerPad + cornerLen);
        ctx.stroke();

        // Kiri Bawah
        ctx.beginPath();
        ctx.moveTo(frameX + cornerPad, frameY + frameSize - cornerPad - cornerLen);
        ctx.lineTo(frameX + cornerPad, frameY + frameSize - cornerPad);
        ctx.lineTo(frameX + cornerPad + cornerLen, frameY + frameSize - cornerPad);
        ctx.stroke();

        // Kanan Bawah
        ctx.beginPath();
        ctx.moveTo(frameX + frameSize - cornerPad - cornerLen, frameY + frameSize - cornerPad);
        ctx.lineTo(frameX + frameSize - cornerPad, frameY + frameSize - cornerPad);
        ctx.lineTo(frameX + frameSize - cornerPad, frameY + frameSize - cornerPad - cornerLen);
        ctx.stroke();

        // Gambar QR HD di dalam Frame
        if (qrImg) {
          ctx.drawImage(qrImg, frameX + 30, frameY + 30, 360, 360);
        }

        // Teks Ajakan Scan
        ctx.fillStyle = '#0f172a';
        ctx.font = '800 26px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Scan untuk Pesan & Bayar', W / 2, 742);

        // Pill Info WiFi di Bagian Bawah
        const wifiText = `WiFi: ${wifiPassword || 'Free Guest WiFi'}`;
        ctx.font = '700 21px ui-monospace, SFMono-Regular, Menlo, monospace';
        const wifiW = Math.max(290, ctx.measureText(wifiText).width + 64);
        const wifiH = 48;
        const wifiX = (W - wifiW) / 2;
        const wifiY = 776;

        drawRoundedRect(ctx, wifiX, wifiY, wifiW, wifiH, 16);
        ctx.fillStyle = '#f0f9ff';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#bae6fd';
        ctx.stroke();

        ctx.fillStyle = '#0369a1';
        ctx.fillText(wifiText, W / 2, wifiY + wifiH / 2 + 1);

        ctx.restore();
        URL.revokeObjectURL(qrBlobUrl);

        // 3. Download Kartu PNG Lengkap
        const dataUrl = canvas.toDataURL('image/png', 1.0);
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `${filename}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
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