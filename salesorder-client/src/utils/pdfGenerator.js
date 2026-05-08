import html2pdf from 'html2pdf.js';

const fmt = (v) =>
  (v || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });

export const generateInvoicePDF = (order, items = []) => {
  const lines = order.lines || [];

  const invoiceHtml = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; color: #1a1a2e; max-width: 900px;">
      <!-- Header -->
      <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #4f46e5; padding-bottom: 20px; margin-bottom: 24px;">
        <div>
          <div style="font-size: 26px; font-weight: 800; color: #4f46e5; letter-spacing: -0.5px;">Sales Order System</div>
          <div style="font-size: 11px; color: #6b7280; margin-top: 2px;">Professional Invoice Management</div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 22px; font-weight: 700; color: #1f2937; letter-spacing: 1px; text-transform: uppercase;">Invoice</div>
          <div style="font-size: 14px; color: #4f46e5; font-weight: 600; margin-top: 4px;">${order.invoiceNo || `ORD-${order.orderId}`}</div>
        </div>
      </div>

      <!-- Metadata Grid -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px;">
        <!-- Left: Client Info -->
        <div>
          <div style="font-size: 10px; text-transform: uppercase; letter-spacing: 1px; color: #9ca3af; font-weight: 600; margin-bottom: 6px;">Bill To</div>
          <div style="font-size: 15px; font-weight: 700; color: #1f2937;">${order.clientName || 'N/A'}</div>
          <div style="font-size: 13px; color: #374151; line-height: 1.6; margin-top: 8px;">
            ${order.clientEmail ? `<div>Email: ${order.clientEmail}</div>` : ''}
            ${order.clientPhone ? `<div>Phone: ${order.clientPhone}</div>` : ''}
            ${order.clientAddress ? `<div>Address: ${order.clientAddress}</div>` : ''}
          </div>
        </div>

        <!-- Right: Invoice Details -->
        <div style="text-align: right;">
          <div style="font-size: 13px; color: #374151; line-height: 1.8;">
            <div style="display: flex; justify-content: flex-end; gap: 12px;">
              <span style="color: #9ca3af; font-size: 11px;">Invoice Date:</span>
              <span style="font-weight: 600;">${order.invoiceDate ? new Date(order.invoiceDate).toLocaleDateString() : 'N/A'}</span>
            </div>
            <div style="display: flex; justify-content: flex-end; gap: 12px;">
              <span style="color: #9ca3af; font-size: 11px;">Order ID:</span>
              <span style="font-weight: 600;">${order.orderId}</span>
            </div>
            ${order.referenceNo ? `<div style="display: flex; justify-content: flex-end; gap: 12px;">
              <span style="color: #9ca3af; font-size: 11px;">Reference:</span>
              <span style="font-weight: 600;">${order.referenceNo}</span>
            </div>` : ''}
          </div>
        </div>
      </div>

      <!-- Items Table -->
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
        <thead>
          <tr style="background: #4f46e5; color: #fff;">
            <th style="padding: 10px 12px; text-align: left; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Item Code</th>
            <th style="padding: 10px 12px; text-align: left; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Description</th>
            <th style="padding: 10px 12px; text-align: right; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Qty</th>
            <th style="padding: 10px 12px; text-align: right; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Unit Price</th>
            <th style="padding: 10px 12px; text-align: right; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${lines && lines.length > 0 ? lines.map((line) => `
            <tr style="border-bottom: 1px solid #f3f4f6;">
              <td style="padding: 9px 12px; font-size: 12px; color: #374151;">${line.itemCode || '—'}</td>
              <td style="padding: 9px 12px; font-size: 12px; color: #374151;">${line.itemDescription || line.note || '—'}</td>
              <td style="padding: 9px 12px; font-size: 12px; color: #374151; text-align: right; font-variant-numeric: tabular-nums;">${fmt(line.quantity)}</td>
              <td style="padding: 9px 12px; font-size: 12px; color: #374151; text-align: right; font-variant-numeric: tabular-nums;">Rs. ${fmt(line.price)}</td>
              <td style="padding: 9px 12px; font-size: 12px; color: #374151; text-align: right; font-weight: 600; font-variant-numeric: tabular-nums;">Rs. ${fmt(line.exclAmount)}</td>
            </tr>
          `).join('') : '<tr><td colspan="5" style="padding: 20px; text-align: center; color: #9ca3af; font-size: 12px;">No items in this order</td></tr>'}
        </tbody>
      </table>

      <!-- Totals -->
      <div style="display: flex; justify-content: flex-end; margin-bottom: 24px;">
        <div style="width: 280px;">
          <div style="display: flex; justify-content: space-between; padding: 6px 0; font-size: 13px; border-bottom: 1px solid #f3f4f6;">
            <div style="color: #6b7280;">Subtotal</div>
            <div style="font-weight: 600; color: #374151; font-variant-numeric: tabular-nums;">Rs. ${fmt(order.totalExcl)}</div>
          </div>
          <div style="display: flex; justify-content: space-between; padding: 6px 0; font-size: 13px; border-bottom: 1px solid #f3f4f6;">
            <div style="color: #6b7280;">Tax</div>
            <div style="font-weight: 600; color: #374151; font-variant-numeric: tabular-nums;">Rs. ${fmt(order.totalTax)}</div>
          </div>
          <div style="display: flex; justify-content: space-between; padding: 10px 12px; font-size: 14px; background: #4f46e5; color: #fff; border-radius: 8px; margin-top: 6px;">
            <div style="font-weight: 700;">Total</div>
            <div style="font-size: 18px; font-weight: 800; font-variant-numeric: tabular-nums;">Rs. ${fmt(order.totalIncl)}</div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div style="margin-top: 40px; text-align: center; font-size: 11px; color: #9ca3af; border-top: 1px solid #f3f4f6; padding-top: 16px;">
        Thank you for your business! If you have any questions about this invoice, please contact us.
      </div>
    </div>
  `;

  const opt = {
    margin: 10,
    filename: `${order.invoiceNo || `ORD-${order.orderId}`}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
  };

  html2pdf().set(opt).from(invoiceHtml, 'string').save();
};
