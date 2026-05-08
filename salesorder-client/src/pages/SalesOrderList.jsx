import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  fetchSalesOrders,
  deleteSalesOrder,
  clearMessages,
} from '../redux/salesOrderSlice';
import './SalesOrderList.css';

export default function SalesOrderList() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { list: orders, loading, successMessage, error } = useSelector(
    (state) => state.salesOrders
  );

  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    dispatch(fetchSalesOrders());
  }, [dispatch]);

  useEffect(() => {
    if (successMessage || error) {
      const timer = setTimeout(() => dispatch(clearMessages()), 4000);
      return () => clearTimeout(timer);
    }
  }, [successMessage, error, dispatch]);

  const filteredOrders = orders.filter((order) => {
    const term = search.toLowerCase();
    return (
      (order.invoiceNo || '').toLowerCase().includes(term) ||
      (order.clientName || '').toLowerCase().includes(term) ||
      (order.referenceNo || '').toLowerCase().includes(term) ||
      String(order.orderId).includes(term)
    );
  });

  const handleDelete = async (id) => {
    await dispatch(deleteSalesOrder(id));
    setDeleteId(null);
  };

  return (
    <div className="list-page animate-fade-in">
      {/* Toast Messages */}
      {successMessage && (
        <div className="toast toast--success animate-slide-up">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          {successMessage}
        </div>
      )}
      {error && (
        <div className="toast toast--error animate-slide-up">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
          {typeof error === 'string' ? error : 'An error occurred'}
        </div>
      )}

      <div className="page-header">
        <div>
          <h1 id="orders-list-title">Sales Orders</h1>
          <p className="page-subtitle">
            Manage and review all your sales orders
          </p>
        </div>
        <button
          id="btn-new-order-list"
          className="btn btn-primary"
          onClick={() => navigate('/sales-orders/new')}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New Order
        </button>
      </div>

      {/* Search */}
      <div className="search-bar">
        <svg className="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          id="search-orders"
          type="text"
          placeholder="Search by invoice, client, or reference…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        {search && (
          <button
            className="search-clear"
            onClick={() => setSearch('')}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>

      {/* Table */}
      <div className="table-card">
        {loading ? (
          <div className="table-loading">
            <div className="spinner"></div>
            <span>Loading orders…</span>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="table-empty">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <p>
              {search
                ? 'No orders match your search'
                : 'No orders found. Create your first order!'}
            </p>
          </div>
        ) : (
          <table className="data-table" id="orders-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Invoice No</th>
                <th>Client</th>
                <th>Date</th>
                <th>Reference</th>
                <th>Excl.</th>
                <th>Tax</th>
                <th>Total (Incl.)</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order, idx) => (
                <tr key={order.orderId} className="table-row-hover">
                  <td className="cell-muted">{idx + 1}</td>
                  <td className="cell-invoice">
                    {order.invoiceNo || `ORD-${order.orderId}`}
                  </td>
                  <td>{order.clientName}</td>
                  <td className="cell-date">
                    {order.invoiceDate
                      ? new Date(order.invoiceDate).toLocaleDateString()
                      : '—'}
                  </td>
                  <td className="cell-muted">{order.referenceNo || '—'}</td>
                  <td className="cell-amount">
                    {(order.totalExcl || 0).toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                  <td className="cell-amount">
                    {(order.totalTax || 0).toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                  <td className="cell-amount cell-total">
                    Rs.{' '}
                    {(order.totalIncl || 0).toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                  <td className="cell-actions">
                    <button
                      className="action-btn action-btn--edit"
                      title="Edit"
                      onClick={() =>
                        navigate(`/sales-orders/${order.orderId}/edit`)
                      }
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                      </svg>
                    </button>
                    <button
                      className="action-btn action-btn--delete"
                      title="Delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteId(order.orderId);
                      }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon modal-icon--danger">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <h3>Delete Sales Order</h3>
            <p>
              Are you sure you want to delete order{' '}
              <strong>#{deleteId}</strong>? This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setDeleteId(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={() => handleDelete(deleteId)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
