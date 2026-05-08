import { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  fetchSalesOrders,
  deleteSalesOrder,
  clearMessages,
} from '../redux/salesOrderSlice';
import Button from '../components/ui/Button';
import PrintModal from '../components/PrintModal';
import salesOrderApi from '../api/salesOrderApi';
import { generateInvoicePDF } from '../utils/pdfGenerator';

export default function Home() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { list: orders, loading, successMessage, error } = useSelector(
    (state) => state.salesOrders
  );

  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [printOrder, setPrintOrder] = useState(null);
  const [printLoadingId, setPrintLoadingId] = useState(null);
  const [downloadLoadingId, setDownloadLoadingId] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  const handlePrintClick = async (e, order) => {
    e.stopPropagation();
    // If lines already loaded (e.g. created in this session), use directly
    if (order.lines && order.lines.length > 0) {
      setPrintOrder(order);
      return;
    }
    // Otherwise fetch full detail (with lines) from API
    try {
      setPrintLoadingId(order.orderId);
      const res = await salesOrderApi.getById(order.orderId);
      setPrintOrder(res.data);
    } catch {
      alert('Failed to load order details for printing.');
    } finally {
      setPrintLoadingId(null);
    }
  };

  const handleDownloadClick = async (e, order) => {
    e.stopPropagation();
    try {
      setDownloadLoadingId(order.orderId);
      // If lines already loaded, use directly
      let orderToDownload = order;
      if (!order.lines || order.lines.length === 0) {
        const res = await salesOrderApi.getById(order.orderId);
        orderToDownload = res.data;
      }
      generateInvoicePDF(orderToDownload);
    } catch {
      alert('Failed to download invoice PDF.');
    } finally {
      setDownloadLoadingId(null);
    }
  };

  useEffect(() => {
    dispatch(fetchSalesOrders());
  }, [dispatch]);

  useEffect(() => {
    if (successMessage || error) {
      const timer = setTimeout(() => dispatch(clearMessages()), 4000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, error, dispatch]);

  /* ── Filter ── */
  const filteredOrders = orders.filter((order) => {
    const term = search.toLowerCase();
    return (
      (order.invoiceNo || '').toLowerCase().includes(term) ||
      (order.clientName || '').toLowerCase().includes(term) ||
      (order.referenceNo || '').toLowerCase().includes(term) ||
      String(order.orderId).includes(term)
    );
  });

  /* ── Sort ── */
  const sortedOrders = useMemo(() => {
    if (!sortConfig.key) return filteredOrders;
    const sorted = [...filteredOrders].sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];
      if (sortConfig.key === 'invoiceDate') {
        aVal = aVal ? new Date(aVal).getTime() : 0;
        bVal = bVal ? new Date(bVal).getTime() : 0;
      }
      if (typeof aVal === 'string') aVal = aVal.toLowerCase();
      if (typeof bVal === 'string') bVal = bVal.toLowerCase();
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [filteredOrders, sortConfig]);

  const handleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const handleDelete = async (id) => {
    await dispatch(deleteSalesOrder(id));
    setDeleteId(null);
  };

  const handleRowDoubleClick = (orderId) => {
    navigate(`/sales-orders/${orderId}/edit`);
  };

  const columns = [
    { key: 'orderId', label: '#', sortable: true },
    { key: 'invoiceNo', label: 'Invoice No', sortable: true },
    { key: 'clientName', label: 'Client', sortable: true },
    { key: 'invoiceDate', label: 'Date', sortable: true },
    { key: 'referenceNo', label: 'Reference', sortable: true },
    { key: 'totalExcl', label: 'Excl.', sortable: true },
    { key: 'totalTax', label: 'Tax', sortable: true },
    { key: 'totalIncl', label: 'Total (Incl.)', sortable: true },
  ];

  const SortIcon = ({ columnKey }) => {
    const isActive = sortConfig.key === columnKey;
    return (
      <span
        className={`inline-block ml-1.5 text-[10px] transition-all duration-200
          ${isActive ? 'text-primary-600 opacity-100' : 'text-gray-400 opacity-40'}`}
      >
        {isActive && sortConfig.direction === 'desc' ? '▲' : '▼'}
      </span>
    );
  };

  return (
    <div className="p-8 animate-fade-in">
      {/* ── Toast Messages ── */}
      {successMessage && (
        <div className="fixed top-6 right-6 z-[2000] flex items-center gap-2.5 px-5 py-3.5 bg-green-700 text-green-100 rounded-lg text-sm font-medium shadow-lg animate-slide-up">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          {successMessage}
        </div>
      )}
      {error && (
        <div className="fixed top-6 right-6 z-[2000] flex items-center gap-2.5 px-5 py-3.5 bg-red-800 text-red-100 rounded-lg text-sm font-medium shadow-lg animate-slide-up">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
          {typeof error === 'string' ? error : 'An error occurred'}
        </div>
      )}

      {/* ── Page Header ── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 id="home-title" className="text-2xl font-bold text-gray-800 tracking-tight">
            Home
          </h1>
          <p className="text-sm text-gray-400 mt-1">Manage your sales orders</p>
        </div>
        <div className="flex gap-2.5">
          <Button
            id="btn-add-new"
            variant="primary"
            onClick={() => navigate('/sales-orders/new')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add New
          </Button>
        </div>
      </div>

      {/* ── Search ── */}
      <div className="relative mb-5 max-w-[480px]">
        <svg
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          id="search-orders"
          type="text"
          placeholder="Search by invoice, client, or reference…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full py-2.5 pl-10 pr-10 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 placeholder-gray-400 outline-none transition-all duration-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
        />
        {search && (
          <button
            className="absolute right-2.5 top-1/2 -translate-y-1/2 bg-transparent border-none text-gray-400 text-xl cursor-pointer px-1.5 leading-none hover:text-gray-700"
            onClick={() => setSearch('')}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>

      {/* ── Orders Table / Grid ── */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-4 text-gray-400">
            <div className="w-8 h-8 border-3 border-gray-200 border-t-primary-500 rounded-full animate-spin"></div>
            <span className="text-sm">Loading orders…</span>
          </div>
        ) : sortedOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-4 text-gray-400">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            <p className="text-sm">
              {search
                ? 'No orders match your search'
                : 'No orders found. Click "Add New" to create your first order!'}
            </p>
            {!search && (
              <Button variant="primary" onClick={() => navigate('/sales-orders/new')}>
                Create Order
              </Button>
            )}
          </div>
        ) : (
          <table className="w-full border-collapse" id="orders-table">
            <thead className="bg-gray-100">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    onClick={() => col.sortable && handleSort(col.key)}
                    className={`px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200 select-none
                      ${col.sortable ? 'cursor-pointer hover:text-gray-700 hover:bg-gray-200/50 transition-colors duration-200' : ''}`}
                  >
                    {col.label}
                    {col.sortable && <SortIcon columnKey={col.key} />}
                  </th>
                ))}
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-200">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedOrders.map((order, idx) => (
                <tr
                  key={order.orderId}
                  className="cursor-pointer transition-colors duration-200 hover:bg-primary-50/50"
                  onDoubleClick={() => handleRowDoubleClick(order.orderId)}
                  title="Double-click to edit"
                >
                  <td className="px-4 py-3.5 text-sm text-gray-400 border-b border-gray-100">{idx + 1}</td>
                  <td className="px-4 py-3.5 text-sm font-semibold text-primary-600 border-b border-gray-100">
                    {order.invoiceNo || `ORD-${order.orderId}`}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-gray-700 border-b border-gray-100">{order.clientName}</td>
                  <td className="px-4 py-3.5 text-sm text-gray-500 border-b border-gray-100">
                    {order.invoiceDate ? new Date(order.invoiceDate).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-gray-400 border-b border-gray-100">{order.referenceNo || '—'}</td>
                  <td className="px-4 py-3.5 text-sm font-semibold text-gray-700 tabular-nums border-b border-gray-100">
                    {(order.totalExcl || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-4 py-3.5 text-sm font-semibold text-gray-700 tabular-nums border-b border-gray-100">
                    {(order.totalTax || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-4 py-3.5 text-sm font-bold text-gray-800 tabular-nums border-b border-gray-100">
                    Rs. {(order.totalIncl || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-4 py-3.5 border-b border-gray-100">
                    <div className="flex gap-1.5">
                      {/* Edit */}
                      <button
                        className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded-md bg-transparent text-gray-500 cursor-pointer transition-all duration-200 hover:bg-primary-50 hover:border-primary-200 hover:text-primary-600"
                        title="Edit"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/sales-orders/${order.orderId}/edit`);
                        }}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      {/* Print */}
                      <button
                        id={`btn-print-${order.orderId}`}
                        className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded-md bg-transparent text-gray-500 cursor-pointer transition-all duration-200 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600"
                        title="Print"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPrintOrder(order);
                        }}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="6 9 6 2 18 2 18 9" />
                          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                          <rect x="6" y="14" width="12" height="8" />
                        </svg>
                      </button>
                      {/* Download */}
                      <button
                        id={`btn-download-${order.orderId}`}
                        className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded-md bg-transparent text-gray-500 cursor-pointer transition-all duration-200 hover:bg-green-50 hover:border-green-200 hover:text-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Download PDF"
                        disabled={downloadLoadingId === order.orderId}
                        onClick={(e) => handleDownloadClick(e, order)}
                      >
                        {downloadLoadingId === order.orderId ? (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin">
                            <circle cx="12" cy="12" r="1" />
                            <path d="M12 2v6m0 8v6" />
                          </svg>
                        ) : (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                          </svg>
                        )}
                      </button>
                      {/* Delete */}
                      <button
                        className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded-md bg-transparent text-gray-500 cursor-pointer transition-all duration-200 hover:bg-red-50 hover:border-red-200 hover:text-red-600"
                        title="Delete"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteId(order.orderId);
                        }}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Order Count ── */}
      {!loading && sortedOrders.length > 0 && (
        <div className="flex justify-end mt-3">
          <span className="text-xs text-gray-400">
            Showing {sortedOrders.length} of {orders.length} order{orders.length !== 1 ? 's' : ''}
          </span>
        </div>
      )}

      {/* ── Delete Confirmation Modal ── */}
      {deleteId && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[1000] animate-fade-in"
          onClick={() => setDeleteId(null)}
        >
          <div
            className="bg-white border border-gray-200 rounded-2xl p-8 w-[420px] max-w-[90vw] text-center shadow-2xl animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-14 h-14 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-4">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Delete Sales Order</h3>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed">
              Are you sure you want to delete order{' '}
              <strong className="text-gray-700">#{deleteId}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-center">
              <Button variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Button>
              <Button variant="danger" onClick={() => handleDelete(deleteId)}>Delete</Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Print Modal ── */}
      {printOrder && (
        <PrintModal order={printOrder} onClose={() => setPrintOrder(null)} />
      )}
    </div>
  );
}
