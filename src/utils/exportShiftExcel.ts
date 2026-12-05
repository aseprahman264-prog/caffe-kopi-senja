import XLSX from 'xlsx-js-style';
import { Order } from '@/types/cafe';
import { CafeSettings } from '@/context/CafeContext';

export interface ShiftExportPayload {
  orders: Order[];
  settings: CafeSettings;
  cashierName: string;
  managerName: string;
  shiftNote?: string;
  todayDateLabel: string;
  todayRevenue: number;
  qrisRevenue: number;
  cashRevenue: number;
  qrisPercent: number;
  cashPercent: number;
}

type CellStyle = Record<string, unknown>;

const BORDER_LIGHT = {
  top: { style: 'thin', color: { rgb: 'CBD5E1' } },
  bottom: { style: 'thin', color: { rgb: 'CBD5E1' } },
  left: { style: 'thin', color: { rgb: 'CBD5E1' } },
  right: { style: 'thin', color: { rgb: 'CBD5E1' } },
};

const BORDER_DARK_HEADER = {
  top: { style: 'medium', color: { rgb: '0F172A' } },
  bottom: { style: 'medium', color: { rgb: '10B981' } },
  left: { style: 'thin', color: { rgb: '334155' } },
  right: { style: 'thin', color: { rgb: '334155' } },
};

const BORDER_GRAND_TOTAL = {
  top: { style: 'medium', color: { rgb: '059669' } },
  bottom: { style: 'double', color: { rgb: '047857' } },
  left: { style: 'thin', color: { rgb: '059669' } },
  right: { style: 'thin', color: { rgb: '059669' } },
};

function makeCell(
  value: string | number,
  style: CellStyle,
  numFmt?: string,
  formula?: string
) {
  const cell: Record<string, unknown> = {
    v: value,
    t: typeof value === 'number' ? 'n' : 's',
    s: style,
  };
  if (numFmt) cell.z = numFmt;
  if (formula) cell.f = formula;
  return cell;
}

export function downloadShiftExcel(payload: ShiftExportPayload): string {
  const {
    orders,
    settings,
    cashierName,
    managerName,
    shiftNote,
    todayDateLabel,
    todayRevenue,
    qrisRevenue,
    cashRevenue,
    qrisPercent,
    cashPercent,
  } = payload;

  const safeCafeTitle = (settings.cafeName || 'KAFE & ROASTERY').toUpperCase();
  const safeTagline = settings.tagline || 'Laporan Keuangan & Operasional Shift';
  const printTime = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const fallbackOrderDate = new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const completedCount = orders.filter((o) => o.status === 'completed').length;
  const avgOrderValue = orders.length > 0 ? Math.round(todayRevenue / orders.length) : 0;

  // =========================================================================
  // SHEET 1: LAPORAN TUTUP SHIFT (EXECUTIVE FINANCIAL REPORT)
  // =========================================================================
  const ws: XLSX.WorkSheet = {};
  const merges: XLSX.Range[] = [];

  const setMergedRange = (
    r1: number,
    r2: number,
    c1: number,
    c2: number,
    value: string | number,
    style: CellStyle,
    numFmt?: string,
    formula?: string
  ) => {
    merges.push({ s: { r: r1, c: c1 }, e: { r: r2, c: c2 } });
    for (let r = r1; r <= r2; r++) {
      for (let c = c1; c <= c2; c++) {
        const addr = XLSX.utils.encode_cell({ r, c });
        ws[addr] = makeCell(
          r === r1 && c === c1 ? value : '',
          style,
          numFmt,
          r === r1 && c === c1 ? formula : undefined
        );
      }
    }
  };

  // 1. KOP LAPORAN RESMI (BARIS 0 - 3, KOLOM 0 s/d 9)
  setMergedRange(0, 0, 0, 9, `LAPORAN TUTUP SHIFT  •  ${safeCafeTitle}`, {
    font: { name: 'Calibri', sz: 16, bold: true, color: { rgb: 'FFFFFF' } },
    fill: { fgColor: { rgb: '022C22' } }, // emerald-950
    alignment: { horizontal: 'left', vertical: 'center', indent: 1 },
  });

  setMergedRange(
    1,
    1,
    0,
    9,
    `${safeTagline}   |   Dicetak Otomatis: ${todayDateLabel} Pukul ${printTime} WIB`,
    {
      font: { name: 'Calibri', sz: 10, italic: true, color: { rgb: '6EE7B7' } },
      fill: { fgColor: { rgb: '064E3B' } }, // emerald-900
      border: { bottom: { style: 'medium', color: { rgb: '10B981' } } },
      alignment: { horizontal: 'left', vertical: 'center', indent: 1 },
    }
  );

  // Strip Metadata Shift
  setMergedRange(2, 2, 0, 3, `Periode Rekap: ${todayDateLabel}`, {
    font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: '0F172A' } },
    fill: { fgColor: { rgb: 'F1F5F9' } },
    border: BORDER_LIGHT,
    alignment: { horizontal: 'left', vertical: 'center', indent: 1 },
  });
  setMergedRange(2, 2, 4, 6, `Kasir Utama: ${cashierName}`, {
    font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: '065F46' } },
    fill: { fgColor: { rgb: 'ECFDF5' } },
    border: BORDER_LIGHT,
    alignment: { horizontal: 'center', vertical: 'center' },
  });
  setMergedRange(2, 2, 7, 9, `Manager Pemeriksa: ${managerName}`, {
    font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: '0369A1' } },
    fill: { fgColor: { rgb: 'F0F9FF' } },
    border: BORDER_LIGHT,
    alignment: { horizontal: 'center', vertical: 'center' },
  });

  // 2. 4 KARTU RINGKASAN KPI (BARIS 4 - 6)
  const kpiCards = [
    {
      c1: 0,
      c2: 2,
      title: 'TOTAL OMZET SHIFT',
      val: todayRevenue,
      sub: `${orders.length} Pesanan (${completedCount} Selesai)`,
      numFmt: '"Rp "#,##0',
      accent: '059669',
      bgBody: 'ECFDF5',
      txtMain: '064E3B',
    },
    {
      c1: 3,
      c2: 4,
      title: 'RATA-RATA TRANSAKSI',
      val: avgOrderValue,
      sub: 'Nilai Rata-rata / Order',
      numFmt: '"Rp "#,##0',
      accent: '7C3AED',
      bgBody: 'F5F3FF',
      txtMain: '4C1D95',
    },
    {
      c1: 5,
      c2: 7,
      title: `PEMBAYARAN QRIS (${qrisPercent}%)`,
      val: qrisRevenue,
      sub: 'Non-Tunai / Digital',
      numFmt: '"Rp "#,##0',
      accent: '0284C7',
      bgBody: 'F0F9FF',
      txtMain: '0C4A6E',
    },
    {
      c1: 8,
      c2: 9,
      title: `TUNAI / KASIR (${cashPercent}%)`,
      val: cashRevenue,
      sub: 'Uang Fisik Laci Kasir',
      numFmt: '"Rp "#,##0',
      accent: 'D97706',
      bgBody: 'FFFBEB',
      txtMain: '78350F',
    },
  ];

  kpiCards.forEach((kpi) => {
    setMergedRange(4, 4, kpi.c1, kpi.c2, kpi.title, {
      font: { name: 'Calibri', sz: 8.5, bold: true, color: { rgb: 'FFFFFF' } },
      fill: { fgColor: { rgb: kpi.accent } },
      border: BORDER_LIGHT,
      alignment: { horizontal: 'center', vertical: 'center' },
    });
    setMergedRange(
      5,
      5,
      kpi.c1,
      kpi.c2,
      kpi.val,
      {
        font: { name: 'Calibri', sz: 13.5, bold: true, color: { rgb: kpi.txtMain } },
        fill: { fgColor: { rgb: kpi.bgBody } },
        border: {
          left: { style: 'thin', color: { rgb: 'CBD5E1' } },
          right: { style: 'thin', color: { rgb: 'CBD5E1' } },
        },
        alignment: { horizontal: 'center', vertical: 'center' },
      },
      kpi.numFmt
    );
    setMergedRange(6, 6, kpi.c1, kpi.c2, kpi.sub, {
      font: { name: 'Calibri', sz: 8.5, italic: true, color: { rgb: '475569' } },
      fill: { fgColor: { rgb: kpi.bgBody } },
      border: {
        bottom: { style: 'thin', color: { rgb: 'CBD5E1' } },
        left: { style: 'thin', color: { rgb: 'CBD5E1' } },
        right: { style: 'thin', color: { rgb: 'CBD5E1' } },
      },
      alignment: { horizontal: 'center', vertical: 'center' },
    });
  });

  // 3. HEADER TABEL RINCIAN TRANSAKSI (BARIS 8)
  const HEADER_ROW = 8;
  const headers = [
    'No',
    'ID Order',
    'Meja',
    'Nama Pelanggan',
    'Rincian Pesanan',
    'Tanggal Order',
    'Waktu',
    'Metode Bayar',
    'Status',
    'Nominal (Rp)',
  ];

  headers.forEach((hText, colIdx) => {
    const addr = XLSX.utils.encode_cell({ r: HEADER_ROW, c: colIdx });
    ws[addr] = makeCell(hText, {
      font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: 'FFFFFF' } },
      fill: { fgColor: { rgb: '0F172A' } },
      border: BORDER_DARK_HEADER,
      alignment: {
        horizontal: colIdx === 9 ? 'right' : colIdx === 3 || colIdx === 4 ? 'left' : 'center',
        vertical: 'center',
      },
    });
  });

  // 4. ISI DATA TRANSAKSI (BARIS 9+)
  const FIRST_DATA_ROW = HEADER_ROW + 1;
  let currentRow = FIRST_DATA_ROW;

  if (orders.length === 0) {
    setMergedRange(
      currentRow,
      currentRow,
      0,
      9,
      'Belum ada transaksi yang tercatat pada shift ini.',
      {
        font: { name: 'Calibri', sz: 10, italic: true, color: { rgb: '64748B' } },
        fill: { fgColor: { rgb: 'F8FAFC' } },
        border: BORDER_LIGHT,
        alignment: { horizontal: 'center', vertical: 'center' },
      }
    );
    currentRow += 1;
  } else {
    orders.forEach((o, idx) => {
      const rowBg = idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC';
      const isQris = o.paymentMethod === 'QRIS';
      const isDone = o.status === 'completed';
      const itemsSummary = o.items
        .map((it) => `${it.qty}x ${it.menu.name}`)
        .join(', ');

      const rowValues: Array<{
        val: string | number;
        align: 'left' | 'center' | 'right';
        bold?: boolean;
        color?: string;
        bg?: string;
        numFmt?: string;
      }> = [
        { val: idx + 1, align: 'center', color: '64748B' },
        { val: o.id, align: 'center', bold: true, color: '0F172A' },
        { val: `Meja #${o.tableNumber}`, align: 'center', bold: true, color: '0369A1' },
        { val: o.customerName, align: 'left', bold: true, color: '0F172A' },
        { val: itemsSummary || '-', align: 'left', color: '334155' },
        { val: o.orderDate || fallbackOrderDate, align: 'center', bold: true, color: '1E293B' },
        { val: o.createdAt, align: 'center', color: '475569' },
        {
          val: o.paymentMethod,
          align: 'center',
          bold: true,
          color: isQris ? '065F46' : '92400E',
          bg: isQris ? 'ECFDF5' : 'FFFBEB',
        },
        {
          val: isDone ? 'Selesai' : 'Diproses',
          align: 'center',
          bold: true,
          color: isDone ? '0369A1' : 'B45309',
        },
        {
          val: o.totalPrice,
          align: 'right',
          bold: true,
          color: '0F172A',
          numFmt: '"Rp "#,##0',
        },
      ];

      rowValues.forEach((cellInfo, cIdx) => {
        const addr = XLSX.utils.encode_cell({ r: currentRow, c: cIdx });
        ws[addr] = makeCell(
          cellInfo.val,
          {
            font: {
              name: 'Calibri',
              sz: 10,
              bold: Boolean(cellInfo.bold),
              color: { rgb: cellInfo.color || '0F172A' },
            },
            fill: { fgColor: { rgb: cellInfo.bg || rowBg } },
            border: BORDER_LIGHT,
            alignment: {
              horizontal: cellInfo.align,
              vertical: 'center',
              wrapText: cIdx === 4,
            },
          },
          cellInfo.numFmt
        );
      });

      currentRow += 1;
    });
  }

  const LAST_DATA_ROW = Math.max(FIRST_DATA_ROW, currentRow - 1);

  // 5. BLOK RINGKASAN TOTAL DENGAN AUTO-FORMULA EXCEL
  currentRow += 1;
  const excelFirstRowNum = FIRST_DATA_ROW + 1;
  const excelLastRowNum = LAST_DATA_ROW + 1;

  const summaryRows = [
    {
      label: `Total Volume Pesanan (${completedCount} Selesai)`,
      val: orders.length,
      numFmt: '#,##0" Order"',
      formula: orders.length > 0 ? `COUNTA(B${excelFirstRowNum}:B${excelLastRowNum})` : undefined,
      highlight: false,
    },
    {
      label: `Sub-Total Pembayaran QRIS (${qrisPercent}%)`,
      val: qrisRevenue,
      numFmt: '"Rp "#,##0',
      formula:
        orders.length > 0
          ? `SUMIF(H${excelFirstRowNum}:H${excelLastRowNum},"QRIS",J${excelFirstRowNum}:J${excelLastRowNum})`
          : undefined,
      highlight: false,
    },
    {
      label: `Sub-Total Tunai / Kasir (${cashPercent}%)`,
      val: cashRevenue,
      numFmt: '"Rp "#,##0',
      formula:
        orders.length > 0
          ? `SUMIF(H${excelFirstRowNum}:H${excelLastRowNum},"Kasir",J${excelFirstRowNum}:J${excelLastRowNum})`
          : undefined,
      highlight: false,
    },
    {
      label: 'TOTAL PENDAPATAN BERSIH SHIFT',
      val: todayRevenue,
      numFmt: '"Rp "#,##0',
      formula: orders.length > 0 ? `SUM(J${excelFirstRowNum}:J${excelLastRowNum})` : undefined,
      highlight: true,
    },
  ];

  summaryRows.forEach((sRow) => {
    setMergedRange(currentRow, currentRow, 6, 8, sRow.label, {
      font: {
        name: 'Calibri',
        sz: sRow.highlight ? 11 : 10,
        bold: true,
        color: { rgb: sRow.highlight ? '022C22' : '334155' },
      },
      fill: { fgColor: { rgb: sRow.highlight ? 'A7F3D0' : 'F1F5F9' } },
      border: sRow.highlight ? BORDER_GRAND_TOTAL : BORDER_LIGHT,
      alignment: { horizontal: 'right', vertical: 'center' },
    });

    const valAddr = XLSX.utils.encode_cell({ r: currentRow, c: 9 });
    ws[valAddr] = makeCell(
      sRow.val,
      {
        font: {
          name: 'Calibri',
          sz: sRow.highlight ? 12 : 10,
          bold: true,
          color: { rgb: sRow.highlight ? '064E3B' : '0F172A' },
        },
        fill: { fgColor: { rgb: sRow.highlight ? 'D1FAE5' : 'F8FAFC' } },
        border: sRow.highlight ? BORDER_GRAND_TOTAL : BORDER_LIGHT,
        alignment: { horizontal: 'right', vertical: 'center' },
      },
      sRow.numFmt,
      sRow.formula
    );

    currentRow += 1;
  });

  if (shiftNote && shiftNote.trim()) {
    currentRow += 1;
    setMergedRange(currentRow, currentRow, 0, 9, `Catatan Shift: ${shiftNote.trim()}`, {
      font: { name: 'Calibri', sz: 10, italic: true, color: { rgb: '92400E' } },
      fill: { fgColor: { rgb: 'FFFBEB' } },
      border: BORDER_LIGHT,
      alignment: { horizontal: 'left', vertical: 'center', indent: 1 },
    });
    currentRow += 1;
  }

  // 6. BLOK PENGESAHAN & TANDA TANGAN PENANGGUNG JAWAB
  currentRow += 2;
  setMergedRange(currentRow, currentRow, 0, 3, 'Diserahkan Oleh (Penanggung Jawab Shift),', {
    font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: '475569' } },
    alignment: { horizontal: 'center', vertical: 'center' },
  });
  setMergedRange(currentRow, currentRow, 6, 9, 'Diperiksa & Disetujui Oleh (Manager Toko),', {
    font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: '475569' } },
    alignment: { horizontal: 'center', vertical: 'center' },
  });

  currentRow += 4;
  setMergedRange(currentRow, currentRow, 0, 3, `( ${cashierName} )`, {
    font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: '0F172A' } },
    border: { top: { style: 'thin', color: { rgb: '0F172A' } } },
    alignment: { horizontal: 'center', vertical: 'center' },
  });
  setMergedRange(currentRow, currentRow, 6, 9, `( ${managerName} )`, {
    font: { name: 'Calibri', sz: 11, bold: true, color: { rgb: '0F172A' } },
    border: { top: { style: 'thin', color: { rgb: '0F172A' } } },
    alignment: { horizontal: 'center', vertical: 'center' },
  });

  currentRow += 1;
  setMergedRange(currentRow, currentRow, 0, 3, 'Kasir Utama', {
    font: { name: 'Calibri', sz: 9, color: { rgb: '64748B' } },
    alignment: { horizontal: 'center', vertical: 'center' },
  });
  setMergedRange(currentRow, currentRow, 6, 9, 'Manager / Supervisor', {
    font: { name: 'Calibri', sz: 9, color: { rgb: '64748B' } },
    alignment: { horizontal: 'center', vertical: 'center' },
  });

  ws['!merges'] = merges;
  ws['!ref'] = XLSX.utils.encode_range({
    s: { r: 0, c: 0 },
    e: { r: currentRow, c: 9 },
  });

  ws['!cols'] = [
    { wch: 5 },  // No
    { wch: 13 }, // ID Order
    { wch: 11 }, // Meja
    { wch: 22 }, // Nama Pelanggan
    { wch: 34 }, // Rincian Pesanan
    { wch: 15 }, // Tanggal Order
    { wch: 10 }, // Waktu
    { wch: 14 }, // Metode Bayar
    { wch: 12 }, // Status
    { wch: 19 }, // Nominal (Rp)
  ];

  const rowHeights: XLSX.RowInfo[] = [];
  rowHeights[0] = { hpt: 30 };
  rowHeights[1] = { hpt: 20 };
  rowHeights[2] = { hpt: 22 };
  rowHeights[4] = { hpt: 19 };
  rowHeights[5] = { hpt: 26 };
  rowHeights[6] = { hpt: 17 };
  rowHeights[HEADER_ROW] = { hpt: 25 };
  ws['!rows'] = rowHeights;

  // =========================================================================
  // SHEET 2: REKAP ITEM MENU TERJUAL (UNTUK STOCK OPNAME DAPUR / BAR)
  // =========================================================================
  const itemStatsMap: Record<
    string,
    { name: string; category: string; qty: number; unitPrice: number; subtotal: number }
  > = {};

  orders.forEach((o) => {
    o.items.forEach((it) => {
      const unit = it.menu.price + (it.addonPrice || 0);
      const key = `${it.menu.name}__${unit}`;
      if (!itemStatsMap[key]) {
        itemStatsMap[key] = {
          name: it.menu.name,
          category: it.menu.category || 'Umum',
          qty: 0,
          unitPrice: unit,
          subtotal: 0,
        };
      }
      itemStatsMap[key].qty += it.qty;
      itemStatsMap[key].subtotal += unit * it.qty;
    });
  });

  const soldItems = Object.values(itemStatsMap).sort((a, b) => b.qty - a.qty);
  const wsItems: XLSX.WorkSheet = {};
  const itemMerges: XLSX.Range[] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }];

  for (let c = 0; c <= 5; c++) {
    const addr = XLSX.utils.encode_cell({ r: 0, c });
    wsItems[addr] = makeCell(
      c === 0 ? `REKAP ITEM TERJUAL — ${safeCafeTitle} (${todayDateLabel})` : '',
      {
        font: { name: 'Calibri', sz: 13, bold: true, color: { rgb: 'FFFFFF' } },
        fill: { fgColor: { rgb: '064E3B' } },
        alignment: { horizontal: 'left', vertical: 'center', indent: 1 },
      }
    );
  }

  const itemHeaders = ['No', 'Nama Menu', 'Kategori', 'Terjual (Porsi)', 'Harga Satuan', 'Total Omzet'];
  itemHeaders.forEach((h, cIdx) => {
    const addr = XLSX.utils.encode_cell({ r: 2, c: cIdx });
    wsItems[addr] = makeCell(h, {
      font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: 'FFFFFF' } },
      fill: { fgColor: { rgb: '0F172A' } },
      border: BORDER_DARK_HEADER,
      alignment: { horizontal: cIdx >= 4 ? 'right' : cIdx === 1 ? 'left' : 'center', vertical: 'center' },
    });
  });

  let itemRow = 3;
  soldItems.forEach((item, idx) => {
    const bg = idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC';
    const cells = [
      makeCell(idx + 1, { font: { name: 'Calibri', sz: 10 }, fill: { fgColor: { rgb: bg } }, border: BORDER_LIGHT, alignment: { horizontal: 'center' } }),
      makeCell(item.name, { font: { name: 'Calibri', sz: 10, bold: true }, fill: { fgColor: { rgb: bg } }, border: BORDER_LIGHT, alignment: { horizontal: 'left' } }),
      makeCell(item.category, { font: { name: 'Calibri', sz: 10, color: { rgb: '475569' } }, fill: { fgColor: { rgb: bg } }, border: BORDER_LIGHT, alignment: { horizontal: 'center' } }),
      makeCell(item.qty, { font: { name: 'Calibri', sz: 10, bold: true, color: { rgb: '047857' } }, fill: { fgColor: { rgb: bg } }, border: BORDER_LIGHT, alignment: { horizontal: 'center' } }, '#,##0'),
      makeCell(item.unitPrice, { font: { name: 'Calibri', sz: 10 }, fill: { fgColor: { rgb: bg } }, border: BORDER_LIGHT, alignment: { horizontal: 'right' } }, '"Rp "#,##0'),
      makeCell(item.subtotal, { font: { name: 'Calibri', sz: 10, bold: true }, fill: { fgColor: { rgb: bg } }, border: BORDER_LIGHT, alignment: { horizontal: 'right' } }, '"Rp "#,##0'),
    ];
    cells.forEach((cellObj, cIdx) => {
      wsItems[XLSX.utils.encode_cell({ r: itemRow, c: cIdx })] = cellObj;
    });
    itemRow += 1;
  });

  wsItems['!merges'] = itemMerges;
  wsItems['!ref'] = XLSX.utils.encode_range({
    s: { r: 0, c: 0 },
    e: { r: Math.max(3, itemRow - 1), c: 5 },
  });
  wsItems['!cols'] = [
    { wch: 6 },
    { wch: 32 },
    { wch: 16 },
    { wch: 16 },
    { wch: 18 },
    { wch: 20 },
  ];
  wsItems['!rows'] = [{ hpt: 26 }, { hpt: 10 }, { hpt: 22 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Laporan Shift');
  XLSX.utils.book_append_sheet(wb, wsItems, 'Rincian Item Terjual');

  const safeCafeFile = (settings.cafeName || 'Kafe')
    .replace(/[^a-zA-Z0-9]/g, '-')
    .replace(/-+/g, '-');
  const dateStamp = new Date().toISOString().slice(0, 10);
  const fileName = `Laporan-Shift-${safeCafeFile}-${dateStamp}.xlsx`;

  XLSX.writeFile(wb, fileName);
  return fileName;
}