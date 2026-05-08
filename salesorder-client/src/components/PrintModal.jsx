import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import html2pdf from 'html2pdf.js';

const fmt = (v) =>
  (v || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });

export default function PrintModal({ order, onClose }) {
  const { list: items } = useSelector((s) => s.items);
  const printRef = useRef(null);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  if (!order) return null;

  const handlePrint = () => {
    const content = printRef.current?.innerHTML;
    if (!content) return;

    const printWindow = window.open('', '_blank', 'width=900,height=700');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <title>Sales Order – ${order.invoiceNo || `ORD-${order.orderId}`}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: 'Segoe UI', Arial, sans-serif;
              font-size: 13px;
              color: #1a1a2e;
              background: #fff;
              padding: 32px 40px;
            }
            .invoice-header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              border-bottom: 2px solid #4f46e5;
              padding-bottom: 20px;
              margin-bottom: 24px;
            }
            .company-name {
              font-size: 26px;
              font-weight: 800;
              color: #4f46e5;
              letter-spacing: -0.5px;
            }
            .company-tagline { font-size: 11px; color: #6b7280; margin-top: 2px; }
            .invoice-label { text-align: right; }
            .invoice-title {
              font-size: 22px;
              font-weight: 700;
              color: #1f2937;
              letter-spacing: 1px;
              text-transform: uppercase;
            }
            .invoice-no { font-size: 14px; color: #4f46e5; font-weight: 600; margin-top: 4px; }
            .meta-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 24px;
              margin-bottom: 24px;
            }
            .meta-box { }
            .meta-box h3 {
              font-size: 10px;
              text-transform: uppercase;
              letter-spacing: 1px;
              color: #9ca3af;
              font-weight: 600;
              margin-bottom: 6px;
            }
            .meta-box p { font-size: 13px; color: #374151; line-height: 1.6; }
            .meta-box .client-name { font-size: 15px; font-weight: 700; color: #1f2937; }
            .meta-right { text-align: right; }
            .meta-right p { font-size: 13px; color: #374151; line-height: 1.8; }
            .meta-right span { color: #9ca3af; font-size: 11px; }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 24px;
            }
            thead tr { background: #4f46e5; color: #fff; }
            thead th {
              padding: 10px 12px;
              text-align: left;
              font-size: 11px;
              font-weight: 600;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            thead th:last-child, thead th:nth-child(5),
            thead th:nth-child(6), thead th:nth-child(7),
            thead th:nth-child(8), thead th:nth-child(9) {
              text-align: right;
            }
            tbody tr { border-bottom: 1px solid #f3f4f6; }
            tbody tr:nth-child(even) { background: #f9fafb; }
            tbody td {
              padding: 9px 12px;
              font-size: 12px;
              color: #374151;
            }
            tbody td:nth-child(5), tbody td:nth-child(6),
            tbody td:nth-child(7), tbody td:nth-child(8),
            tbody td:nth-child(9) {
              text-align: right;
              font-variant-numeric: tabular-nums;
            }
            .totals-section {
              display: flex;
              justify-content: flex-end;
              margin-bottom: 24px;
            }
            .totals-box { width: 280px; }
            .totals-row {
              display: flex;
              justify-content: space-between;
              padding: 6px 0;
              font-size: 13px;
              border-bottom: 1px solid #f3f4f6;
            }
            .totals-row .label { color: #6b7280; }
            .totals-row .value {
              font-weight: 600;
              color: #374151;
              font-variant-numeric: tabular-nums;
            }
            .totals-row.total-incl {
              background: #4f46e5;
              color: #fff;
              padding: 10px 12px;
              border-radius: 8px;
              margin-top: 6px;
              border: none;
            }
            .totals-row.total-incl .label { color: #e0e7ff; font-weight: 700; font-size: 14px; }
            .totals-row.total-incl .value { color: #fff; font-size: 18px; font-weight: 800; }
            .note-section {
              border-top: 1px dashed #e5e7eb;
              padding-top: 16px;
              margin-top: 8px;
            }
            .note-section h3 {
              font-size: 10px;
              text-transform: uppercase;
              letter-spacing: 1px;
              color: #9ca3af;
              font-weight: 600;
              margin-bottom: 4px;
            }
            .note-section p { font-size: 12px; color: #6b7280; font-style: italic; }
            .footer {
              margin-top: 40px;
              text-align: center;
              font-size: 11px;
              color: #9ca3af;
              border-top: 1px solid #f3f4f6;
              padding-top: 16px;
            }
            @media print {
              body { padding: 20px 28px; }
              @page { margin: 10mm; }
            }
          </style>
        </head>
        <body>${content}</body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); printWindow.close(); }, 400);
  };

  const handleDownloadPdf = () => {
    const element = printRef.current;
    if (!element) return;

    const opt = {
      margin: 10,
      filename: `${order.invoiceNo || `ORD-${order.orderId}`}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    };

    html2pdf().set(opt).from(element).save();
  };

  const getItemCode = (itemId) => {
    if (!itemId) return '—';
    const item = items.find((i) => i.itemId === Number(itemId));
    return item ? (item.itemCode || '—') : '—';
  };

  const getItemDesc = (itemId) => {
    if (!itemId) return '—';
    const item = items.find((i) => i.itemId === Number(itemId));
    return item ? (item.description || '—') : '—';
  };

  const lines = order.lines || [];

  return (
    <>
      {/* Backdrop */}
      <div
        style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
          backdropFilter: 'blur(4px)', zIndex: 3000, display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          animation: 'fadeIn 0.2s ease-out',
        }}
        onClick={onClose}
      >
        {/* Modal Shell */}
        <div
          style={{
            background: '#fff', borderRadius: 16, boxShadow: '0 24px 80px rgba(0,0,0,0.25)',
            width: '90vw', maxWidth: 860, maxHeight: '90vh', display: 'flex',
            flexDirection: 'column', animation: 'slideInUp 0.25s ease-out',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '16px 24px', borderBottom: '1px solid #e5e7eb',
            flexShrink: 0,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 8, background: '#eef2ff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                  stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 6 2 18 2 18 9" />
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                  <rect x="6" y="14" width="12" height="8" />
                </svg>
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: '#111827' }}>Print Sales Order</div>
                <div style={{ fontSize: 12, color: '#9ca3af' }}>
                  {order.invoiceNo || `ORD-${order.orderId}`}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                id="btn-print-order"
                onClick={handlePrint}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '8px 18px', borderRadius: 8, border: 'none',
                  background: '#4f46e5', color: '#fff', fontWeight: 600,
                  fontSize: 13, cursor: 'pointer', transition: 'background 0.2s',
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = '#4338ca'}
                onMouseLeave={(e) => e.currentTarget.style.background = '#4f46e5'}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 6 2 18 2 18 9" />
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                  <rect x="6" y="14" width="12" height="8" />
                </svg>
                Print
              </button>
              <button
                onClick={onClose}
                style={{
                  width: 34, height: 34, border: '1px solid #e5e7eb',
                  borderRadius: 8, background: 'transparent', color: '#9ca3af',
                  cursor: 'pointer', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: 18, transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#f9fafb'; e.currentTarget.style.color = '#374151'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#9ca3af'; }}
              >
                ×
              </button>
            </div>
          </div>

          {/* Scrollable Preview */}
          <div style={{ overflowY: 'auto', flex: 1, padding: '24px 32px', background: '#f8fafc' }}>
            <div
              ref={printRef}
              style={{
                background: '#fff', borderRadius: 12, padding: '32px 36px',
                boxShadow: '0 2px 16px rgba(0,0,0,0.08)',
              }}
            >
              {/* Invoice Header */}
              <div className="invoice-header" style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                borderBottom: '2px solid #4f46e5', paddingBottom: 20, marginBottom: 24,
              }}>
                <div>
                  <div className="company-name" style={{ fontSize: 26, fontWeight: 800, color: '#4f46e5', letterSpacing: -0.5 }}>
                    Spill Labs
                  </div>
                  <div className="company-tagline" style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>
                    Sales Management System
                  </div>
                </div>
                <div className="invoice-label" style={{ textAlign: 'right' }}>
                  <div className="invoice-title" style={{ fontSize: 22, fontWeight: 700, color: '#1f2937', letterSpacing: 1, textTransform: 'uppercase' }}>
                    Invoice
                  </div>
                  <div className="invoice-no" style={{ fontSize: 14, color: '#4f46e5', fontWeight: 600, marginTop: 4 }}>
                    {order.invoiceNo || `ORD-${order.orderId}`}
                  </div>
                </div>
              </div>

              {/* Meta Grid */}
              <div className="meta-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
                {/* Bill To */}
                <div className="meta-box">
                  <h3 style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, color: '#9ca3af', fontWeight: 600, marginBottom: 6 }}>
                    Bill To
                  </h3>
                  <div className="client-name" style={{ fontSize: 15, fontWeight: 700, color: '#1f2937' }}>
                    {order.clientName}
                  </div>
                  {order.address1 && <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4, lineHeight: 1.6 }}>{order.address1}</div>}
                  {order.address2 && <div style={{ fontSize: 12, color: '#6b7280' }}>{order.address2}</div>}
                  {order.address3 && <div style={{ fontSize: 12, color: '#6b7280' }}>{order.address3}</div>}
                  {(order.suburb || order.stateName || order.postCode) && (
                    <div style={{ fontSize: 12, color: '#6b7280' }}>
                      {[order.suburb, order.stateName, order.postCode].filter(Boolean).join(', ')}
                    </div>
                  )}
                </div>

                {/* Invoice Details */}
                <div className="meta-right" style={{ textAlign: 'right' }}>
                  <h3 style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, color: '#9ca3af', fontWeight: 600, marginBottom: 8 }}>
                    Invoice Details
                  </h3>
                  {order.invoiceDate && (
                    <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.8 }}>
                      <span style={{ color: '#9ca3af', fontSize: 11 }}>Date: </span>
                      {new Date(order.invoiceDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </div>
                  )}
                  {order.referenceNo && (
                    <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.8 }}>
                      <span style={{ color: '#9ca3af', fontSize: 11 }}>Ref: </span>
                      {order.referenceNo}
                    </div>
                  )}
                  <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.8 }}>
                    <span style={{ color: '#9ca3af', fontSize: 11 }}>Order #: </span>
                    {order.orderId}
                  </div>
                </div>
              </div>

              {/* Line Items Table */}
              <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 24 }}>
                <thead>
                  <tr style={{ background: '#4f46e5', color: '#fff' }}>
                    {['#', 'Item Code', 'Description', 'Note', 'Qty', 'Price', 'Tax %', 'Excl Amt', 'Tax Amt', 'Incl Amt'].map((h, i) => (
                      <th key={h} style={{
                        padding: '10px 10px', fontSize: 11, fontWeight: 600,
                        textTransform: 'uppercase', letterSpacing: 0.5,
                        textAlign: i >= 4 ? 'right' : 'left',
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {lines.length === 0 ? (
                    <tr>
                      <td colSpan={10} style={{ padding: 16, textAlign: 'center', color: '#9ca3af', fontSize: 12 }}>
                        No line items
                      </td>
                    </tr>
                  ) : lines.map((line, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #f3f4f6', background: idx % 2 === 1 ? '#f9fafb' : '#fff' }}>
                      <td style={{ padding: '8px 10px', fontSize: 12, color: '#9ca3af', textAlign: 'left' }}>{idx + 1}</td>
                      <td style={{ padding: '8px 10px', fontSize: 12, color: '#374151', fontWeight: 600 }}>
                        {getItemCode(line.itemId)}
                      </td>
                      <td style={{ padding: '8px 10px', fontSize: 12, color: '#374151' }}>
                        {getItemDesc(line.itemId)}
                      </td>
                      <td style={{ padding: '8px 10px', fontSize: 12, color: '#6b7280' }}>{line.note || '—'}</td>
                      <td style={{ padding: '8px 10px', fontSize: 12, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                        {(line.quantity || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '8px 10px', fontSize: 12, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                        {fmt(line.price)}
                      </td>
                      <td style={{ padding: '8px 10px', fontSize: 12, textAlign: 'right' }}>
                        {(line.taxRate || 0).toFixed(1)}%
                      </td>
                      <td style={{ padding: '8px 10px', fontSize: 12, textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: '#374151' }}>
                        {fmt(line.exclAmount)}
                      </td>
                      <td style={{ padding: '8px 10px', fontSize: 12, textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: '#f59e0b' }}>
                        {fmt(line.taxAmount)}
                      </td>
                      <td style={{ padding: '8px 10px', fontSize: 12, textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 700, color: '#1f2937' }}>
                        {fmt(line.inclAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Totals */}
              <div className="totals-section" style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 24 }}>
                <div className="totals-box" style={{ width: 280 }}>
                  {[
                    { label: 'Total Excl.', value: `Rs. ${fmt(order.totalExcl)}`, style: {} },
                    { label: 'Total Tax', value: `Rs. ${fmt(order.totalTax)}`, style: { color: '#f59e0b' } },
                  ].map(({ label, value, style }) => (
                    <div key={label} style={{
                      display: 'flex', justifyContent: 'space-between',
                      padding: '6px 0', borderBottom: '1px solid #f3f4f6', fontSize: 13,
                    }}>
                      <span style={{ color: '#6b7280' }}>{label}</span>
                      <span style={{ fontWeight: 600, ...style, fontVariantNumeric: 'tabular-nums' }}>{value}</span>
                    </div>
                  ))}
                  <div className="totals-row total-incl" style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    background: '#4f46e5', color: '#fff', padding: '10px 14px',
                    borderRadius: 8, marginTop: 8,
                  }}>
                    <span style={{ color: '#e0e7ff', fontWeight: 700, fontSize: 14 }}>Total Incl.</span>
                    <span style={{ color: '#fff', fontSize: 18, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>
                      Rs. {fmt(order.totalIncl)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Note */}
              {order.note && (
                <div className="note-section" style={{
                  borderTop: '1px dashed #e5e7eb', paddingTop: 16, marginTop: 8,
                }}>
                  <h3 style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, color: '#9ca3af', fontWeight: 600, marginBottom: 4 }}>
                    Notes
                  </h3>
                  <p style={{ fontSize: 12, color: '#6b7280', fontStyle: 'italic' }}>{order.note}</p>
                </div>
              )}

              {/* Footer */}
              <div className="footer" style={{
                marginTop: 40, textAlign: 'center', fontSize: 11, color: '#9ca3af',
                borderTop: '1px solid #f3f4f6', paddingTop: 16,
              }}>
                Thank you for your business! — Spill Labs Sales Management System
                &nbsp;|&nbsp; Printed on {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
