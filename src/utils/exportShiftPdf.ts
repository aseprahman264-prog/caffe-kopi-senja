import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ShiftExportPayload } from './exportShiftExcel';

export interface PdfShiftExportPayload extends ShiftExportPayload {
  averageOrderValue: number;
  completedOrdersCount: number;
  activeOrdersCount: number;
  completionRate: number;
}

export function downloadShiftPdf(payload: PdfShiftExportPayload): string {
  const {
    orders,
    settings,
    cashierName,
    managerName,
    shiftNote,
    todayDateLabel,
    todayRevenue,
    averageOrderValue,
    completedOrdersCount,
    activeOrdersCount,
    completionRate,
    qrisRevenue,
    cashRevenue,
    qrisPercent,
    cashPercent,
  } = payload;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  const safeCafe = settings.cafeName || 'Kafe & Roastery';
  const safeTagline = settings.tagline || 'Laporan Keuangan & Operasional Shift';
  const printTimeLabel = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const fallbackOrderDate = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  // =========================================================================
  // 1. HEADER STATEMENT RESMI
  // =========================================================================
  doc.setFillColor(15, 23, 42); // slate-900
  doc.roundedRect(margin, margin, contentWidth, 30, 3, 3, 'F');

  // Strip vertikal emerald di sisi kiri
  doc.setFillColor(16, 185, 129);
  doc.rect(margin, margin, 3.2, 30, 'F');

  let textStartX = margin + 7.5;

  // Frame Logo Kafe jika tersedia
  if (settings.logoUrl && settings.logoUrl.startsWith('data:image/')) {
    try {
      const imgType = settings.logoUrl.includes('image/png') ? 'PNG' : 'JPEG';
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(margin + 6, margin + 4.5, 21, 21, 2.5, 2.5, 'F');
      doc.addImage(settings.logoUrl, imgType, margin + 6.8, margin + 5.3, 19.4, 19.4);
      textStartX = margin + 30.5;
    } catch {
      // Abaikan jika format gambar tidak didukung
    }
  }

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(safeCafe.toUpperCase(), textStartX, margin + 11);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.3);
  doc.setTextColor(203, 213, 225);
  doc.text(safeTagline, textStartX, margin + 16.5);

  doc.setFontSize(7.8);
  doc.setTextColor(110, 231, 183);
  doc.text(
    `Rekap: ${todayDateLabel}  •  ${printTimeLabel} WIB`,
    textStartX,
    margin + 22.8
  );

  // Panel Kanan Atas: Badge Dokumen & Petugas Shift
  doc.setFillColor(30, 41, 59);
  doc.roundedRect(pageWidth - margin - 58, margin + 4, 54, 22, 2, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(52, 211, 153);
  doc.text('LAPORAN TUTUP SHIFT', pageWidth - margin - 31, margin + 9.5, {
    align: 'center',
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(241, 245, 249);
  doc.text(`Kasir: ${cashierName}`, pageWidth - margin - 31, margin + 15.2, {
    align: 'center',
  });
  doc.text(`Manager: ${managerName}`, pageWidth - margin - 31, margin + 20.5, {
    align: 'center',
  });

  // =========================================================================
  // 2. 4 KARTU STATISTIK KPI
  // =========================================================================
  let cursorY = margin + 35;
  const cardGap = 3;
  const cardW = (contentWidth - cardGap * 3) / 4;
  const cardH = 19.5;

  const statCards = [
    {
      label: 'TOTAL OMZET SHIFT',
      value: `Rp ${todayRevenue.toLocaleString('id-ID')}`,
      sub: `${orders.length} Total Order`,
      accent: [16, 185, 129] as [number, number, number],
    },
    {
      label: 'RATA-RATA ORDER',
      value: `Rp ${averageOrderValue.toLocaleString('id-ID')}`,
      sub: 'Per Transaksi',
      accent: [124, 58, 237] as [number, number, number],
    },
    {
      label: 'PESANAN SELESAI',
      value: `${completedOrdersCount} Order`,
      sub: `Rasio ${completionRate}% Selesai`,
      accent: [2, 132, 199] as [number, number, number],
    },
    {
      label: 'MASIH DIPROSES',
      value: `${activeOrdersCount} Antrean`,
      sub: activeOrdersCount > 0 ? 'Dalam Proses' : 'Semua Selesai',
      accent: [217, 119, 6] as [number, number, number],
    },
  ];

  statCards.forEach((card, idx) => {
    const x = margin + idx * (cardW + cardGap);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, cursorY, cardW, cardH, 2, 2, 'FD');

    doc.setFillColor(...card.accent);
    doc.rect(x, cursorY, cardW, 1.6, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.6);
    doc.setTextColor(100, 116, 139);
    doc.text(card.label, x + 3, cursorY + 6.2);

    doc.setFontSize(9.8);
    doc.setTextColor(15, 23, 42);
    doc.text(card.value, x + 3, cursorY + 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.9);
    doc.setTextColor(71, 85, 105);
    doc.text(card.sub, x + 3, cursorY + 16.6);
  });

  // =========================================================================
  // 3. PANEL RINCIAN METODE PEMBAYARAN + VISUAL PROPORTION BAR
  // =========================================================================
  cursorY += cardH + 4.5;
  const panelH = 22;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, cursorY, contentWidth, panelH, 2.5, 2.5, 'FD');

  const colW = contentWidth / 3;

  // Kolom 1: QRIS
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(5, 150, 105);
  doc.text(`PEMBAYARAN QRIS (${qrisPercent}%)`, margin + 4, cursorY + 5.8);
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`Rp ${qrisRevenue.toLocaleString('id-ID')}`, margin + 4, cursorY + 11.8);

  // Garis pemisah vertikal 1
  doc.setDrawColor(226, 232, 240);
  doc.line(margin + colW, cursorY + 3, margin + colW, cursorY + 14.5);

  // Kolom 2: Tunai
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(217, 119, 6);
  doc.text(`TUNAI / KASIR (${cashPercent}%)`, margin + colW + 4, cursorY + 5.8);
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`Rp ${cashRevenue.toLocaleString('id-ID')}`, margin + colW + 4, cursorY + 11.8);

  // Garis pemisah vertikal 2
  doc.line(margin + colW * 2, cursorY + 3, margin + colW * 2, cursorY + 14.5);

  // Kolom 3: Total Bersih (Highlighted Emerald)
  doc.setFillColor(236, 253, 245);
  doc.roundedRect(margin + colW * 2 + 1.5, cursorY + 2, colW - 3.5, 12.5, 1.8, 1.8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.setTextColor(6, 95, 70);
  doc.text('TOTAL PENDAPATAN BERSIH', margin + colW * 2 + 4.5, cursorY + 6.2);
  doc.setFontSize(11);
  doc.setTextColor(4, 120, 87);
  doc.text(`Rp ${todayRevenue.toLocaleString('id-ID')}`, margin + colW * 2 + 4.5, cursorY + 12);

  // Visual Progress Bar QRIS vs Tunai di bagian bawah panel
  const barX = margin + 4;
  const barY = cursorY + 16.5;
  const barW = contentWidth - 8;
  const barH = 2.4;

  doc.setFillColor(241, 245, 249);
  doc.roundedRect(barX, barY, barW, barH, 1, 1, 'F');

  if (todayRevenue > 0) {
    const qrisW = (barW * qrisPercent) / 100;
    const cashW = barW - qrisW;
    if (qrisW > 0) {
      doc.setFillColor(16, 185, 129);
      doc.rect(barX, barY, qrisW, barH, 'F');
    }
    if (cashW > 0) {
      doc.setFillColor(245, 158, 11);
      doc.rect(barX + qrisW, barY, cashW, barH, 'F');
    }
  }

  // =========================================================================
  // 4. TABEL RINCIAN TRANSAKSI (DENGAN TANGGAL ORDER TIAP CUSTOMER)
  // =========================================================================
  cursorY += panelH + 7;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`RINCIAN TRANSAKSI PELANGGAN (${orders.length} PESANAN)`, margin, cursorY);

  const tableBody =
    orders.length === 0
      ? [['-', '-', '-', 'Belum ada transaksi tercatat pada shift ini.', '-', '-', '-', '-']]
      : orders.map((o, idx) => [
          String(idx + 1),
          o.id,
          `Meja #${o.tableNumber}`,
          o.customerName,
          o.orderDate || fallbackOrderDate,
          o.createdAt,
          o.paymentMethod,
          `Rp ${o.totalPrice.toLocaleString('id-ID')}`,
        ]);

  autoTable(doc, {
    startY: cursorY + 2.5,
    margin: { left: margin, right: margin, bottom: 16 },
    head: [['No', 'ID Order', 'Meja', 'Pelanggan', 'Tanggal', 'Jam', 'Metode', 'Nominal']],
    body: tableBody,
    foot:
      orders.length > 0
        ? [
            [
              '',
              '',
              '',
              '',
              '',
              '',
              'TOTAL',
              `Rp ${todayRevenue.toLocaleString('id-ID')}`,
            ],
          ]
        : undefined,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 7.9,
      cellPadding: 2.5,
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 7.8,
    },
    footStyles: {
      fillColor: [209, 250, 229],
      textColor: [6, 78, 59],
      fontStyle: 'bold',
      fontSize: 8.5,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 9 },
      1: { fontStyle: 'bold', cellWidth: 23 },
      2: { halign: 'center', cellWidth: 18 },
      3: { cellWidth: 'auto', fontStyle: 'bold' },
      4: { halign: 'center', cellWidth: 23 },
      5: { halign: 'center', cellWidth: 14 },
      6: { halign: 'center', fontStyle: 'bold', cellWidth: 18 },
      7: { halign: 'right', fontStyle: 'bold', cellWidth: 29 },
    },
    didParseCell(data) {
      if (data.section === 'body' && data.column.index === 6) {
        const val = String(data.cell.raw || '');
        if (val === 'QRIS') {
          data.cell.styles.textColor = [5, 150, 105];
        } else if (val === 'Kasir') {
          data.cell.styles.textColor = [217, 119, 6];
        }
      }
      if (data.section === 'foot' && data.column.index === 7) {
        data.cell.styles.halign = 'right';
      }
    },
  });

  const finalTableY =
    (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ||
    cursorY + 30;
  let footerY = finalTableY + 6;

  // Catatan Shift (jika ada)
  if (shiftNote && shiftNote.trim()) {
    doc.setFillColor(255, 251, 235);
    doc.setDrawColor(253, 230, 138);
    doc.roundedRect(margin, footerY, contentWidth, 11, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(146, 64, 14);
    doc.text('Catatan Shift: ', margin + 3, footerY + 6.8);
    doc.setFont('helvetica', 'normal');
    doc.text(shiftNote.trim(), margin + 24, footerY + 6.8);
    footerY += 16;
  }

  // Tambah halaman baru jika ruang tanda tangan tidak cukup
  if (footerY + 38 > pageHeight - 16) {
    doc.addPage();
    footerY = margin + 6;
  }

  // =========================================================================
  // 5. BLOK PENGESAHAN & TANDA TANGAN RESMI
  // =========================================================================
  const colCenterLeft = margin + contentWidth * 0.25;
  const colCenterRight = margin + contentWidth * 0.75;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.3);
  doc.setTextColor(71, 85, 105);
  doc.text('Diserahkan Oleh (Penanggung Jawab Shift),', colCenterLeft, footerY + 4, {
    align: 'center',
  });
  doc.text('Diperiksa & Disetujui Oleh (Manager Toko),', colCenterRight, footerY + 4, {
    align: 'center',
  });

  const lineY = footerY + 25;
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.4);
  doc.line(colCenterLeft - 28, lineY, colCenterLeft + 28, lineY);
  doc.line(colCenterRight - 28, lineY, colCenterRight + 28, lineY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text(cashierName, colCenterLeft, lineY + 4.5, { align: 'center' });
  doc.text(managerName, colCenterRight, lineY + 4.5, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(100, 116, 139);
  doc.text('Kasir Utama', colCenterLeft, lineY + 8.8, { align: 'center' });
  doc.text('Manager / Supervisor', colCenterRight, lineY + 8.8, { align: 'center' });

  // =========================================================================
  // 6. FOOTER NOMOR HALAMAN OTOMATIS DI SETIAP HALAMAN
  // =========================================================================
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.2);
    doc.line(margin, pageHeight - 11, pageWidth - margin, pageHeight - 11);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.3);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Dokumen Resmi ${safeCafe} • Dicetak via ${settings.posTitle || 'POS System'}`,
      margin,
      pageHeight - 7
    );
    doc.text(`Halaman ${i} dari ${totalPages}`, pageWidth - margin, pageHeight - 7, {
      align: 'right',
    });
  }

  const safeCafeName = safeCafe.replace(/[^a-zA-Z0-9]/g, '-').replace(/-+/g, '-');
  const dateStamp = new Date().toISOString().slice(0, 10);
  const fileName = `Laporan-Shift-${safeCafeName}-${dateStamp}.pdf`;

  doc.save(fileName);
  return fileName;
}