import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchSalesOrders } from '../redux/salesOrderSlice';
import { fetchClients } from '../redux/clientSlice';
import { fetchItems } from '../redux/itemSlice';
import './Dashboard.css';

export default function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { list: orders, loading } = useSelector((state) => state.salesOrders);
  const { list: clients } = useSelector((state) => state.clients);
  const { list: items } = useSelector((state) => state.items);

  useEffect(() => {
    dispatch(fetchSalesOrders());
    dispatch(fetchClients());
    dispatch(fetchItems());
  }, [dispatch]);

  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalIncl || 0), 0);
  const totalTax = orders.reduce((sum, o) => sum + (o.totalTax || 0), 0);

  const stats = [
    {
      label: 'Total Orders',
      value: orders.length,
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      ),
      color: 'accent',
    },
    {
      label: 'Clients',
      value: clients.length,
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
      color: 'info',
    },
    {
      label: 'Items',
      value: items.length,
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 12 20 22 4 22 4 12" />
          <rect x="2" y="7" width="20" height="5" />
          <line x1="12" y1="22" x2="12" y2="7" />
          <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
          <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
        </svg>
      ),
      color: 'success',
    },
    {
      label: 'Revenue (Incl.)',
      value: `Rs. ${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
      color: 'warning',
    },
  ];

  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <div className="dashboard-page animate-fade-in">
      <div className="page-header">
        <div>
          <h1 id="dashboard-title">Dashboard</h1>
          <p className="page-subtitle">Overview of your sales order system</p>
        </div>
        <button
          id="btn-new-order-dashboard"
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

      {/* Stats Grid */}
      <div className="stats-grid">
        {stats.map((stat, idx) => (
          <div
            key={stat.label}
            className={`stat-card stat-card--${stat.color}`}
            style={{ animationDelay: `${idx * 0.08}s` }}
          >
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-info">
              <span className="stat-value">{loading ? '…' : stat.value}</span>
              <span className="stat-label">{stat.label}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="dashboard-section">
        <div className="section-header">
          <h2>Recent Orders</h2>
          <button
            className="btn btn-ghost"
            onClick={() => navigate('/sales-orders')}
          >
            View All →
          </button>
        </div>
        <div className="table-card">
          {loading ? (
            <div className="table-loading">
              <div className="spinner"></div>
              <span>Loading orders…</span>
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="table-empty">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
              <p>No orders yet. Create your first sales order!</p>
              <button
                className="btn btn-primary"
                onClick={() => navigate('/sales-orders/new')}
              >
                Create Order
              </button>
            </div>
          ) : (
            <table className="data-table" id="recent-orders-table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Client</th>
                  <th>Date</th>
                  <th>Total (Incl.)</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr
                    key={order.orderId}
                    className="table-row-hover"
                    onClick={() => navigate(`/sales-orders/${order.orderId}/edit`)}
                  >
                    <td className="cell-invoice">
                      {order.invoiceNo || `ORD-${order.orderId}`}
                    </td>
                    <td>{order.clientName}</td>
                    <td className="cell-date">
                      {order.invoiceDate
                        ? new Date(order.invoiceDate).toLocaleDateString()
                        : '—'}
                    </td>
                    <td className="cell-amount">
                      Rs.{' '}
                      {(order.totalIncl || 0).toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                      })}
                    </td>
                    <td>
                      <span className="badge badge--success">Completed</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
