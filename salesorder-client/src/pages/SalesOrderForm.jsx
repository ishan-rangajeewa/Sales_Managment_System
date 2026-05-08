import { useEffect, useState, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchClients } from '../redux/clientSlice';
import { fetchItems } from '../redux/itemSlice';
import {
  createSalesOrder, updateSalesOrder, fetchSalesOrderById,
  clearCurrent, clearMessages,
} from '../redux/salesOrderSlice';
import Button from '../components/ui/Button';
import FormInput from '../components/ui/FormInput';
import FormSelect from '../components/ui/FormSelect';
import FormTextarea from '../components/ui/FormTextarea';

const TAX_RATE = 15;
const emptyLine = () => ({
  tempId: Date.now() + Math.random(), itemId: '', note: '',
  quantity: 1, price: 0, taxRate: TAX_RATE,
  exclAmount: 0, taxAmount: 0, inclAmount: 0, lineOrder: 0,
});

function calcLine(l) {
  const qty = parseFloat(l.quantity) || 0;
  const pr = parseFloat(l.price) || 0;
  const tr = parseFloat(l.taxRate) || 0;
  const excl = qty * pr;
  const tax = excl * (tr / 100);
  return {
    ...l,
    exclAmount: Math.round(excl * 1e4) / 1e4,
    taxAmount: Math.round(tax * 1e4) / 1e4,
    inclAmount: Math.round((excl + tax) * 1e4) / 1e4,
  };
}

export default function SalesOrderForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { list: clients } = useSelector((s) => s.clients);
  const { list: items } = useSelector((s) => s.items);
  const { current, saving, error, successMessage } = useSelector((s) => s.salesOrders);

  const [clientId, setClientId] = useState('');
  const [address1, setAddress1] = useState('');
  const [address2, setAddress2] = useState('');
  const [address3, setAddress3] = useState('');
  const [suburb, setSuburb] = useState('');
  const [stateName, setStateName] = useState('');
  const [postCode, setPostCode] = useState('');
  const [invoiceNo, setInvoiceNo] = useState('');
  const [invoiceDate, setInvoiceDate] = useState('');
  const [referenceNo, setReferenceNo] = useState('');
  const [note, setNote] = useState('');
  const [lines, setLines] = useState([calcLine(emptyLine())]);

  /* ── Auto-fill address when customer selected ── */
  useEffect(() => {
    if (clientId) {
      const selected = clients.find((c) => c.clientId === Number(clientId));
      if (selected) {
        setAddress1(selected.address1 || '');
        setAddress2(selected.address2 || '');
        setAddress3(selected.address3 || '');
        setSuburb(selected.suburb || '');
        setStateName(selected.state || '');
        setPostCode(selected.postCode || '');
      }
    } else {
      setAddress1(''); setAddress2(''); setAddress3('');
      setSuburb(''); setStateName(''); setPostCode('');
    }
  }, [clientId, clients]);

  useEffect(() => {
    dispatch(fetchClients());
    dispatch(fetchItems());
    if (isEdit) dispatch(fetchSalesOrderById(Number(id)));
    return () => { dispatch(clearCurrent()); dispatch(clearMessages()); };
  }, [dispatch, id, isEdit]);

  useEffect(() => {
    if (isEdit && current) {
      setClientId(String(current.clientId || ''));
      setInvoiceNo(current.invoiceNo || '');
      setInvoiceDate(current.invoiceDate ? new Date(current.invoiceDate).toISOString().split('T')[0] : '');
      setReferenceNo(current.referenceNo || '');
      setNote(current.note || '');
      if (current.lines?.length > 0) {
        setLines(current.lines.map((l) => calcLine({
          tempId: l.lineId || Date.now() + Math.random(), lineId: l.lineId,
          itemId: l.itemId ? String(l.itemId) : '', note: l.note || '',
          quantity: l.quantity, price: l.price, taxRate: l.taxRate,
          exclAmount: l.exclAmount, taxAmount: l.taxAmount, inclAmount: l.inclAmount, lineOrder: l.lineOrder,
        })));
      }
    }
  }, [isEdit, current]);

  useEffect(() => {
    if (successMessage) {
      const t = setTimeout(() => { dispatch(clearMessages()); navigate('/'); }, 1500);
      return () => clearTimeout(t);
    }
  }, [successMessage, dispatch, navigate]);

  const handleLineChange = useCallback((idx, field, value) => {
    setLines((prev) => {
      const u = [...prev];
      u[idx] = { ...u[idx], [field]: value };
      if (field === 'itemId' && value) {
        const item = items.find((i) => i.itemId === Number(value));
        if (item) { u[idx].price = item.price; u[idx].note = item.description || ''; }
      }
      if (field === 'description' && value) {
        const item = items.find((i) => i.description === value);
        if (item) {
          u[idx].itemId = String(item.itemId);
          u[idx].price = item.price;
          u[idx].note = item.description || '';
        }
      }
      u[idx] = calcLine(u[idx]);
      return u;
    });
  }, [items]);

  const addLine = () => setLines((p) => [...p, calcLine({ ...emptyLine(), lineOrder: p.length })]);
  const removeLine = (idx) => setLines((p) => (p.length <= 1 ? p : p.filter((_, i) => i !== idx)));

  const totals = useMemo(() => ({
    totalExcl: lines.reduce((s, l) => s + (l.exclAmount || 0), 0),
    totalTax: lines.reduce((s, l) => s + (l.taxAmount || 0), 0),
    totalIncl: lines.reduce((s, l) => s + (l.inclAmount || 0), 0),
  }), [lines]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!clientId) { alert('Please select a customer.'); return; }
    const payload = {
      clientId: Number(clientId), invoiceNo: invoiceNo || null,
      invoiceDate: invoiceDate || null, referenceNo: referenceNo || null,
      note: note || null,
      lines: lines.map((l, idx) => ({
        ...(isEdit && l.lineId ? { lineId: l.lineId } : {}),
        itemId: l.itemId ? Number(l.itemId) : null, note: l.note || null,
        quantity: parseFloat(l.quantity) || 0, price: parseFloat(l.price) || 0,
        taxRate: parseFloat(l.taxRate) || 0, lineOrder: idx,
      })),
    };
    if (isEdit) dispatch(updateSalesOrder({ id: Number(id), data: payload }));
    else dispatch(createSalesOrder(payload));
  };

  const handleClear = () => {
    setClientId(''); setAddress1(''); setAddress2(''); setAddress3('');
    setSuburb(''); setStateName(''); setPostCode('');
    setInvoiceNo(''); setInvoiceDate(''); setReferenceNo(''); setNote('');
    setLines([calcLine(emptyLine())]);
  };

  const fmt = (v) => (v || 0).toLocaleString('en-US', { minimumFractionDigits: 2 });

  const getItemDescription = (itemId) => {
    if (!itemId) return '';
    const item = items.find((i) => i.itemId === Number(itemId));
    return item ? (item.description || '') : '';
  };

  /* ── Dropdown options ── */
  const clientOptions = clients.map((c) => ({ value: c.clientId, label: c.clientName }));
  const itemCodeOptions = items.map((it) => ({ value: it.itemId, label: it.itemCode }));
  const itemDescOptions = items.map((it) => ({ value: it.description, label: it.description }));

  return (
    <div className="p-8 animate-fade-in">
      {/* ── Toast Messages ── */}
      {successMessage && (
        <div className="fixed top-6 right-6 z-[2000] flex items-center gap-2.5 px-5 py-3.5 bg-green-700 text-green-100 rounded-lg text-sm font-medium shadow-lg animate-slide-up">
          {successMessage}
        </div>
      )}
      {error && (
        <div className="fixed top-6 right-6 z-[2000] flex items-center gap-2.5 px-5 py-3.5 bg-red-800 text-red-100 rounded-lg text-sm font-medium shadow-lg animate-slide-up">
          {typeof error === 'string' ? error : 'Failed to save order'}
        </div>
      )}

      {/* ── Title Bar ── */}
      <div className="flex items-center justify-between mb-5">
        <h1 id="form-title" className="text-2xl font-bold text-gray-800 tracking-tight">
          Sales Order
        </h1>
        <Button variant="secondary" onClick={() => navigate('/')}>
          ← Back to Home
        </Button>
      </div>

      <form onSubmit={handleSubmit} id="sales-order-form">
        {/* ── Save Bar ── */}
        <div className="flex gap-3 mb-6">
          <Button type="submit" variant="primary" disabled={saving} id="btn-save-order">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            {saving ? 'Saving…' : 'Save Order'}
          </Button>
          <Button variant="secondary" onClick={handleClear}>
            Clear
          </Button>
        </div>

        {/* ── Customer & Invoice Info - Two Column Layout ── */}
        <div className="bg-white border border-gray-200 rounded-xl mb-6 overflow-hidden shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6">
            {/* Left Column — Customer Info */}
            <div className="flex flex-col gap-2.5">
              <FormSelect
                id="customer-select"
                label="Customer Name"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                options={clientOptions}
                placeholder="— Select Customer —"
                required
                inline
              />
              <FormInput id="address1" label="Address 1" value={address1} onChange={(e) => setAddress1(e.target.value)} inline />
              <FormInput id="address2" label="Address 2" value={address2} onChange={(e) => setAddress2(e.target.value)} inline />
              <FormInput id="address3" label="Address 3" value={address3} onChange={(e) => setAddress3(e.target.value)} inline />
              <FormInput id="suburb" label="Suburb" value={suburb} onChange={(e) => setSuburb(e.target.value)} inline short />
              <FormInput id="state" label="State" value={stateName} onChange={(e) => setStateName(e.target.value)} inline short />
              <FormInput id="postcode" label="Post Code" value={postCode} onChange={(e) => setPostCode(e.target.value)} inline short />
            </div>

            {/* Right Column — Invoice Info */}
            <div className="flex flex-col gap-2.5">
              <FormInput id="invoice-no" label="Invoice No." value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} placeholder="INV-0001" inline />
              <FormInput id="invoice-date" label="Invoice Date" type="date" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)} inline />
              <FormInput id="reference-no" label="Reference No" value={referenceNo} onChange={(e) => setReferenceNo(e.target.value)} placeholder="REF-001" inline />
              <FormTextarea id="order-note" label="Note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Order notes…" rows={5} inline />
            </div>
          </div>
        </div>

        {/* ── Line Items Table ── */}
        <div className="bg-white border border-gray-200 rounded-xl mb-6 overflow-hidden shadow-sm">
          {/* Header */}
          <div className="flex items-center gap-2.5 px-6 py-4 bg-gray-100 border-b border-gray-200">
            <h2 className="text-sm font-semibold text-gray-800">Line Items</h2>
            <Button variant="primary" size="sm" onClick={addLine} className="ml-auto">
              + Add Line
            </Button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse min-w-[1050px]" id="line-items-table">
              <thead className="bg-gray-50">
                <tr>
                  <th className="w-10 px-3 py-2.5 text-center text-[11px] font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">#</th>
                  <th className="w-[130px] px-3 py-2.5 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">Item Code</th>
                  <th className="min-w-[160px] px-3 py-2.5 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">Description</th>
                  <th className="min-w-[120px] px-3 py-2.5 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">Note</th>
                  <th className="w-[100px] px-3 py-2.5 text-right text-[11px] font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">Quantity</th>
                  <th className="w-[100px] px-3 py-2.5 text-right text-[11px] font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">Price</th>
                  <th className="w-[80px] px-3 py-2.5 text-right text-[11px] font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">Tax %</th>
                  <th className="w-[100px] px-3 py-2.5 text-right text-[11px] font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">Excl Amount</th>
                  <th className="w-[100px] px-3 py-2.5 text-right text-[11px] font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">Tax Amount</th>
                  <th className="w-[100px] px-3 py-2.5 text-right text-[11px] font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">Incl Amount</th>
                  <th className="w-10 px-3 py-2.5 border-b border-gray-200"></th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line, idx) => (
                  <tr key={line.tempId} className="transition-colors duration-200 hover:bg-gray-50/50">
                    {/* Row Number */}
                    <td className="px-3 py-2 text-center text-xs font-semibold text-gray-400 border-b border-gray-100">
                      {idx + 1}
                    </td>
                    {/* Item Code Dropdown */}
                    <td className="px-2 py-2 border-b border-gray-100">
                      <select
                        id={`line-item-${idx}`}
                        value={line.itemId}
                        onChange={(e) => handleLineChange(idx, 'itemId', e.target.value)}
                        className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded text-sm text-gray-700 outline-none transition-all duration-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-100 appearance-none cursor-pointer bg-no-repeat bg-[right_6px_center] bg-[length:10px_6px] bg-[url('data:image/svg+xml,%3Csvg width=%2710%27 height=%276%27 viewBox=%270 0 10 6%27 fill=%27none%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cpath d=%271 1L5 5L9 1%27 stroke=%27%239ca3af%27 stroke-width=%271.5%27 stroke-linecap=%27round%27/%3E%3C/svg%3E')] pr-6"
                      >
                        <option value="">— Select —</option>
                        {items.map((it) => (
                          <option key={it.itemId} value={it.itemId}>{it.itemCode}</option>
                        ))}
                      </select>
                    </td>
                    {/* Description Dropdown */}
                    <td className="px-2 py-2 border-b border-gray-100">
                      <select
                        id={`line-desc-${idx}`}
                        value={getItemDescription(line.itemId)}
                        onChange={(e) => handleLineChange(idx, 'description', e.target.value)}
                        className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded text-sm text-gray-700 outline-none transition-all duration-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-100 appearance-none cursor-pointer bg-no-repeat bg-[right_6px_center] bg-[length:10px_6px] bg-[url('data:image/svg+xml,%3Csvg width=%2710%27 height=%276%27 viewBox=%270 0 10 6%27 fill=%27none%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cpath d=%271 1L5 5L9 1%27 stroke=%27%239ca3af%27 stroke-width=%271.5%27 stroke-linecap=%27round%27/%3E%3C/svg%3E')] pr-6"
                      >
                        <option value="">— Select —</option>
                        {items.map((it) => (
                          <option key={it.itemId} value={it.description}>{it.description}</option>
                        ))}
                      </select>
                    </td>
                    {/* Note */}
                    <td className="px-2 py-2 border-b border-gray-100">
                      <input
                        id={`line-note-${idx}`}
                        type="text"
                        value={line.note}
                        onChange={(e) => handleLineChange(idx, 'note', e.target.value)}
                        placeholder="Note"
                        className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded text-sm text-gray-700 outline-none transition-all duration-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-100 placeholder-gray-400"
                      />
                    </td>
                    {/* Quantity */}
                    <td className="px-2 py-2 border-b border-gray-100">
                      <input
                        id={`line-qty-${idx}`}
                        type="number" min="0" step="0.01"
                        value={line.quantity}
                        onChange={(e) => handleLineChange(idx, 'quantity', e.target.value)}
                        className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded text-sm text-gray-700 text-right tabular-nums outline-none transition-all duration-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-100"
                      />
                    </td>
                    {/* Price */}
                    <td className="px-2 py-2 border-b border-gray-100">
                      <input
                        id={`line-price-${idx}`}
                        type="number" min="0" step="0.01"
                        value={line.price}
                        onChange={(e) => handleLineChange(idx, 'price', e.target.value)}
                        className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded text-sm text-gray-700 text-right tabular-nums outline-none transition-all duration-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-100"
                      />
                    </td>
                    {/* Tax Rate */}
                    <td className="px-2 py-2 border-b border-gray-100">
                      <input
                        id={`line-tax-${idx}`}
                        type="number" min="0" max="100" step="0.01"
                        value={line.taxRate}
                        onChange={(e) => handleLineChange(idx, 'taxRate', e.target.value)}
                        className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded text-sm text-gray-700 text-right tabular-nums outline-none transition-all duration-200 focus:border-primary-500 focus:ring-1 focus:ring-primary-100"
                      />
                    </td>
                    {/* Computed: Excl Amount */}
                    <td className="px-3 py-2 text-right text-sm text-gray-500 tabular-nums border-b border-gray-100">
                      {fmt(line.exclAmount)}
                    </td>
                    {/* Computed: Tax Amount */}
                    <td className="px-3 py-2 text-right text-sm text-gray-500 tabular-nums border-b border-gray-100">
                      {fmt(line.taxAmount)}
                    </td>
                    {/* Computed: Incl Amount */}
                    <td className="px-3 py-2 text-right text-sm font-semibold text-gray-800 tabular-nums border-b border-gray-100">
                      {fmt(line.inclAmount)}
                    </td>
                    {/* Remove */}
                    <td className="px-2 py-2 border-b border-gray-100">
                      <button
                        type="button"
                        onClick={() => removeLine(idx)}
                        disabled={lines.length <= 1}
                        title="Remove"
                        className="w-7 h-7 flex items-center justify-center border border-transparent rounded bg-transparent text-gray-400 cursor-pointer text-sm transition-all duration-200 hover:bg-red-50 hover:border-red-200 hover:text-red-500 disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ── Totals ── */}
          <div className="flex justify-end px-6 py-5 border-t border-gray-200">
            <div className="w-[300px] flex flex-col gap-2.5">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Total Excl</span>
                <span className="text-sm font-semibold text-gray-700 tabular-nums">Rs. {fmt(totals.totalExcl)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Total Tax</span>
                <span className="text-sm font-semibold text-amber-500 tabular-nums">Rs. {fmt(totals.totalTax)}</span>
              </div>
              <div className="h-px bg-gray-200 my-1"></div>
              <div className="flex justify-between items-center pt-1">
                <span className="text-base font-semibold text-gray-800">Total Incl</span>
                <span className="text-xl font-bold text-primary-600 tabular-nums">Rs. {fmt(totals.totalIncl)}</span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
