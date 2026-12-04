'use client';

import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import QRCodeStyling from 'qr-code-styling';

export interface BrandedQrCardPayload {
  filename: string;
  cafeName: string;
  tagline?: string;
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

const FONT_SANS = '"Plus Jakarta Sans", "Inter", "Segoe UI", system-ui, -apple-system, sans-serif';
const FONT_MONO = '"JetBrains Mono", "Cascadia Code", ui-monospace, SFMono-Regular, Menlo, monospace';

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

function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  y: number,
  spacing: number
) {
  const chars = text.split('');
  const totalWidth =
    chars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0) +
    spacing * Math.max(0, chars.length - 1);

  let currentX = centerX - totalWidth / 2;
  ctx.textAlign = 'left';
  chars.forEach((ch) => {
    ctx.fillText(ch, currentX, y);
    currentX += ctx.measureText(ch).width + spacing;
  });
  ctx.textAlign = 'center';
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
      downloadCardPng: async ({ filename, cafeName, tagline, tableNum, wifiPassword }) => {
        if (typeof document !== 'undefined' && 'fonts' in document) {
          await document.fonts.ready;
        }

        // 1. Render QR Code beresolusi tinggi (340x340)
        const hdQr = new QRCodeStyling({
          width: 340,
          height: 340,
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

        // 2. Canvas Kartu Meja Premium (700 x 1080 px)
        const W = 700;
        const H = 1080;
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Background luar putih
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, W, H);

        // Bingkai Kartu Utama
        drawRoundedRect(ctx, 16, 16, W - 32, H - 32, 48);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#e2e8f0';
        ctx.stroke();

        // Clip seluruh isi kartu
        ctx.save();
        drawRoundedRect(ctx, 18, 18, W - 36, H - 36, 46);
        ctx.clip();

        // --- HEADER GRADASI GELAP ---
        const HEADER_H = 190;
        const headerGrad = ctx.createLinearGradient(0, 0, W, HEADER_H);
        headerGrad.addColorStop(0, '#0f172a');
        headerGrad.addColorStop(0.55, '#1e293b');
        headerGrad.addColorStop(1, '#064e3b');
        ctx.fillStyle = headerGrad;
        ctx.fillRect(0, 0, W, HEADER_H);

        // Dekorasi lingkaran halus di dalam header
        ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
        ctx.beginPath();
        ctx.arc(W - 55, 45, 110, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(245, 158, 11, 0.12)';
        ctx.beginPath();
        ctx.arc(65, 30, 90, 0, Math.PI * 2);
        ctx.fill();

        // Sub-header uppercase dengan letter-spacing rapi
        ctx.fillStyle = '#6ee7b7';
        ctx.font = `800 14px ${FONT_SANS}`;
        ctx.textBaseline = 'middle';
        drawSpacedText(ctx, 'SELF-ORDER DIGITAL MENU', W / 2, 56, 3.2);

        ctx.fillStyle = 'rgba(110, 231, 183, 0.35)';
        drawRoundedRect(ctx, W / 2 - 48, 76, 96, 3, 2);
        ctx.fill();

        // --- MEDALI LOGO KAFE DI TENGAH ---
        const logoBoxSize = 118;
        const logoBoxX = (W - logoBoxSize) / 2;
        const logoBoxY = HEADER_H - logoBoxSize / 2;

        ctx.save();
        ctx.shadowColor = 'rgba(15, 23, 42, 0.16)';
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 8;
        drawRoundedRect(ctx, logoBoxX, logoBoxY, logoBoxSize, logoBoxSize, 32);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.restore();

        drawRoundedRect(ctx, logoBoxX, logoBoxY, logoBoxSize, logoBoxSize, 32);
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#e2e8f0';
        ctx.stroke();

        if (logoImg) {
          const innerPad = 10;
          const innerSize = logoBoxSize - innerPad * 2;
          ctx.save();
          drawRoundedRect(ctx, logoBoxX + innerPad, logoBoxY + innerPad, innerSize, innerSize, 24);
          ctx.clip();
          ctx.drawImage(logoImg, logoBoxX + innerPad, logoBoxY + innerPad, innerSize, innerSize);
          ctx.restore();
        }

        // --- NAMA KAFE & TAGLINE ---
        ctx.fillStyle = '#0f172a';
        ctx.font = `800 34px ${FONT_SANS}`;
        ctx.textAlign = 'center';
        ctx.fillText(cafeName.slice(0, 28), W / 2, 290);

        if (tagline) {
          ctx.fillStyle = '#64748b';
          ctx.font = `600 17px ${FONT_SANS}`;
          ctx.fillText(tagline.slice(0, 46), W / 2, 324);
        }

        // --- BADGE PILL "MEJA XX" ---
        const badgeW = 244;
        const badgeH = 50;
        const badgeX = (W - badgeW) / 2;
        const badgeY = tagline ? 350 : 332;

        const badgeGrad = ctx.createLinearGradient(badgeX, badgeY, badgeX + badgeW, badgeY);
        badgeGrad.addColorStop(0, '#059669');
        badgeGrad.addColorStop(1, '#10b981');
        drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 25);
        ctx.fillStyle = badgeGrad;
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = `800 21px ${FONT_SANS}`;
        drawSpacedText(ctx, `MEJA ${tableNum}`, W / 2, badgeY + badgeH / 2 + 1, 2.5);

        // --- BINGKAI QR CODE + VIEWFINDER ---
        const frameSize = 392;
        const frameX = (W - frameSize) / 2;
        const frameY = badgeY + 68;

        ctx.save();
        ctx.shadowColor = 'rgba(15, 23, 42, 0.07)';
        ctx.shadowBlur = 20;
        ctx.shadowOffsetY = 6;
        drawRoundedRect(ctx, frameX, frameY, frameSize, frameSize, 36);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.restore();

        drawRoundedRect(ctx, frameX, frameY, frameSize, frameSize, 36);
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#e2e8f0';
        ctx.stroke();

        const cLen = 36;
        const cPad = 14;
        ctx.strokeStyle = '#059669';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';

        // Sudut Viewfinder
        ctx.beginPath();
        ctx.moveTo(frameX + cPad, frameY + cPad + cLen);
        ctx.lineTo(frameX + cPad, frameY + cPad);
        ctx.lineTo(frameX + cPad + cLen, frameY + cPad);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(frameX + frameSize - cPad - cLen, frameY + cPad);
        ctx.lineTo(frameX + frameSize - cPad, frameY + cPad);
        ctx.lineTo(frameX + frameSize - cPad, frameY + cPad + cLen);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(frameX + cPad, frameY + frameSize - cPad - cLen);
        ctx.lineTo(frameX + cPad, frameY + frameSize - cPad);
        ctx.lineTo(frameX + cPad + cLen, frameY + frameSize - cPad);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(frameX + frameSize - cPad - cLen, frameY + frameSize - cPad);
        ctx.lineTo(frameX + frameSize - cPad, frameY + frameSize - cPad);
        ctx.lineTo(frameX + frameSize - cPad, frameY + frameSize - cPad - cLen);
        ctx.stroke();

        if (qrImg) {
          ctx.drawImage(qrImg, frameX + 26, frameY + 26, 340, 340);
        }

        // --- KOTAK ATURAN / CARA PEMESANAN (DI ATAS WIFI) ---
        const rulesX = 56;
        const rulesY = frameY + frameSize + 24;
        const rulesW = W - rulesX * 2;
        const rulesH = 122;

        drawRoundedRect(ctx, rulesX, rulesY, rulesW, rulesH, 24);
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#e2e8f0';
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.font = `800 14px ${FONT_SANS}`;
        drawSpacedText(ctx, 'CARA & ATURAN PEMESANAN', W / 2, rulesY + 24, 1.5);

        const steps = [
          { num: '1', label: 'Scan QR & Isi Nama', sub: 'Sesuai nomor meja' },
          { num: '2', label: 'Pilih Menu & Bayar', sub: 'Via QRIS atau Kasir' },
          { num: '3', label: 'Duduk Santai', sub: 'Pesanan diantar kru' },
        ];

        const colW = rulesW / 3;
        steps.forEach((st, idx) => {
          const cx = rulesX + colW * idx + colW / 2;

          // Lingkaran nomor langkah
          ctx.fillStyle = idx === 0 ? '#059669' : idx === 1 ? '#0284c7' : '#d97706';
          ctx.beginPath();
          ctx.arc(cx, rulesY + 56, 13, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.font = `800 13px ${FONT_SANS}`;
          ctx.textAlign = 'center';
          ctx.fillText(st.num, cx, rulesY + 57);

          // Judul langkah
          ctx.fillStyle = '#1e293b';
          ctx.font = `700 13px ${FONT_SANS}`;
          ctx.fillText(st.label, cx, rulesY + 83);

          // Subjudul langkah
          ctx.fillStyle = '#64748b';
          ctx.font = `500 11px ${FONT_SANS}`;
          ctx.fillText(st.sub, cx, rulesY + 101);
        });

        // --- PILL INFO WIFI DI BAGIAN PALING BAWAH ---
        const wifiText = `WiFi: ${wifiPassword || 'Free Guest WiFi'}`;
        ctx.font = `700 19px ${FONT_MONO}`;
        const wifiW = Math.max(320, ctx.measureText(wifiText).width + 68);
        const wifiH = 46;
        const wifiX = (W - wifiW) / 2;
        const wifiY = rulesY + rulesH + 18;

        drawRoundedRect(ctx, wifiX, wifiY, wifiW, wifiH, 16);
        ctx.fillStyle = '#f0fdf4';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#bbf7d0';
        ctx.stroke();

        ctx.fillStyle = '#047857';
        ctx.textAlign = 'center';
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