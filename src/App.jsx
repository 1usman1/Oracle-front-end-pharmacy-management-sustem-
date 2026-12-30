import { useEffect, useState } from 'react';
import {
  LayoutDashboard, Pill, Package, ShoppingCart, Users, BarChart3,
  Settings, Search, TrendingUp, AlertTriangle, CalendarDays,
  ArrowUpRight, Truck, UserRound
} from 'lucide-react';
import './App.css';
import Medicines from './Medicines.jsx';
import DataPage from './DataPage.jsx';
import TransactionPage from './TransactionPage.jsx';
import Reports from './Reports.jsx';
import { apiRequest } from './api.js';

const navigation = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Medicines', icon: Pill },
  { name: 'Inventory', icon: Package },
  { name: 'Sales', icon: ShoppingCart },
  { name: 'Purchases', icon: Truck },
  { name: 'Suppliers', icon: Users },
  { name: 'Customers', icon: UserRound },
  { name: 'Reports', icon: BarChart3 }
];
const money = value => `AFN ${Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function Dashboard({ navigate }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    apiRequest('/api/dashboard').then(result => { if (active) setData(result.data); }).catch(err => { if (active) setError(err.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const stats = [
    { title: 'Total Medicines', value: data?.totalMedicines ?? '—', icon: Pill, change: 'Database total' },
    { title: 'Total Sales', value: data?.totalSales ?? '—', icon: ShoppingCart, change: 'Recorded invoices' },
    { title: 'Total Revenue', value: data ? money(data.totalRevenue) : '—', icon: TrendingUp, change: 'All recorded sales' },
    { title: 'Low Stock Items', value: data?.lowStockItems ?? '—', icon: AlertTriangle, change: 'At or below reorder level' }
  ];
  return <>
    <section className="welcome-banner"><div><h2>Good day, Administrator! 👋</h2><p>Your pharmacy overview, calculated from your Oracle database.</p></div><button className="primary-button" onClick={() => navigate('Sales')}><ShoppingCart size={17}/> New Sale</button></section>
    {error && <div className="module-alert error"><AlertTriangle size={17}/>{error}</div>}
    <section className="stats-grid">{stats.map(stat => { const Icon = stat.icon; return <div className="stat-card" key={stat.title}><div className="stat-top"><div className="stat-icon"><Icon size={21}/></div><span className="stat-note">{stat.change}</span></div><p>{stat.title}</p><h2>{loading ? '...' : stat.value}</h2></div>; })}</section>
    <section className="content-grid"><div className="panel sales-panel"><div className="panel-heading"><div><h3>Recent Sales</h3><p>Latest transactions from Oracle</p></div><button className="text-button" onClick={() => navigate('Sales')}>View all <ArrowUpRight size={16}/></button></div><div className="table-wrapper"><table><thead><tr><th>Invoice</th><th>Customer</th><th>Date</th><th>Amount</th></tr></thead><tbody>{loading ? <tr><td colSpan="4">Loading...</td></tr> : data?.recentSales?.length ? data.recentSales.map(s => <tr key={s.SALE_ID}><td>#{s.SALE_ID}</td><td>{s.CUSTOMER_NAME || 'Walk-in'}</td><td>{s.SALE_DATE || '—'}</td><td>{money(s.TOTAL_AMOUNT)}</td></tr>) : <tr><td colSpan="4">No sales recorded yet.</td></tr>}</tbody></table></div></div>
      <div className="panel alerts-panel"><div className="panel-heading"><div><h3>Inventory Alerts</h3><p>Items requiring attention</p></div><AlertTriangle size={21} color="#e59a32"/></div><div className="alert-item"><div><strong>Low stock items</strong><small>Medicines at or below reorder level</small></div><span className="alert-tag">{data?.lowStockItems ?? '—'}</span></div><div className="alert-item"><div><strong>Expiring soon</strong><small>Expiry within the next 90 days</small></div><span className="alert-tag">{data?.expiringSoon ?? '—'}</span></div><button className="view-alerts" onClick={() => navigate('Inventory')}>Open inventory <ArrowUpRight size={16}/></button></div>
    </section>
  </>;
}

function App() {
  const [activePage, setActivePage] = useState('Dashboard');
  const today = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  function renderPage() {
    if (activePage === 'Dashboard') return <Dashboard navigate={setActivePage}/>;
    if (activePage === 'Medicines' || activePage === 'Inventory') return <Medicines/>;
    if (activePage === 'Suppliers' || activePage === 'Customers') return <DataPage title={activePage}/>;
    if (activePage === 'Sales' || activePage === 'Purchases') return <TransactionPage type={activePage}/>;
    if (activePage === 'Reports') return <Reports/>;
    return <section className="panel placeholder-panel"><h2>{activePage}</h2><p>This section is not configured yet.</p></section>;
  }
  return <div className="app-container">
    <aside className="sidebar"><div className="brand"><div className="brand-icon"><Pill size={25}/></div><div><h2>Med<span>Care</span></h2><small>PHARMACY SYSTEM</small></div></div><p className="menu-label">MAIN MENU</p><nav>{navigation.map(item => { const Icon = item.icon; return <button key={item.name} className={`nav-item ${activePage === item.name ? 'active' : ''}`} onClick={() => setActivePage(item.name)}><Icon size={19}/><span>{item.name}</span></button>; })}</nav><div className="sidebar-bottom"><button className="nav-item" onClick={() => setActivePage('Settings')}><Settings size={19}/><span>Settings</span></button><div className="profile"><div className="avatar">AD</div><div><strong>Administrator</strong><small>System Admin</small></div></div></div></aside>
    <main className="main-content"><header className="topbar"><div><h1>{activePage}</h1><p>Welcome back! Here's what's happening today.</p></div><div className="topbar-actions"><div className="search-box"><Search size={18}/><input placeholder="Search anything..." disabled title="Search is not enabled yet"/></div><div className="date-display"><CalendarDays size={17}/>{today}</div></div></header>{renderPage()}</main>
  </div>;
}

export default App;
