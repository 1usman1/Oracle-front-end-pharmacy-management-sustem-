import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search, Edit, Trash2, Pill, AlertTriangle, X, Save, RefreshCw, LoaderCircle } from 'lucide-react';
import { apiRequest } from './api';
import './Medicines.css';

const blank = { supplierId: '', medicineName: '', category: '', unitPrice: '', stockQty: '', reorderLevel: '', expiryDate: '' };
const dateToday = () => new Date().toISOString().slice(0, 10);

export default function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const [medicineResult, supplierResult] = await Promise.all([
        apiRequest('/api/medicines'), apiRequest('/api/suppliers')
      ]);
      setMedicines(medicineResult.data || []);
      setSuppliers(supplierResult.data || []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const categories = useMemo(() => [...new Set(medicines.map(m => m.CATEGORY).filter(Boolean))], [medicines]);
  const filtered = medicines.filter(m =>
    String(m.MEDICINE_NAME).toLowerCase().includes(search.toLowerCase()) &&
    (categoryFilter === 'All' || m.CATEGORY === categoryFilter)
  );
  const lowStock = medicines.filter(m => Number(m.STOCK_QTY) <= Number(m.REORDER_LEVEL)).length;
  const expired = medicines.filter(m => m.EXPIRY_DATE && m.EXPIRY_DATE < dateToday()).length;

  function openAdd() { setForm(blank); setEditingId(null); setError(''); setShowForm(true); }
  function openEdit(m) {
    setForm({ supplierId: m.SUPPLIER_ID ?? '', medicineName: m.MEDICINE_NAME ?? '', category: m.CATEGORY ?? '', unitPrice: m.UNIT_PRICE ?? '', stockQty: m.STOCK_QTY ?? '', reorderLevel: m.REORDER_LEVEL ?? '', expiryDate: m.EXPIRY_DATE?.slice(0, 10) ?? '' });
    setEditingId(m.MEDICINE_ID); setError(''); setShowForm(true);
  }
  function change(event) { setForm(old => ({ ...old, [event.target.name]: event.target.value })); }

  async function submit(event) {
    event.preventDefault(); setError(''); setSuccess('');
    if (!form.supplierId || !form.medicineName.trim() || !form.category.trim() || form.unitPrice === '' || form.stockQty === '' || form.reorderLevel === '' || !form.expiryDate) {
      setError('Please complete every field.'); return;
    }
    if (!Number.isInteger(Number(form.stockQty)) || Number(form.stockQty) < 0 || !Number.isInteger(Number(form.reorderLevel)) || Number(form.reorderLevel) < 0 || !Number.isFinite(Number(form.unitPrice)) || Number(form.unitPrice) < 0) {
      setError('Enter a valid price and non-negative whole-number stock values.'); return;
    }
    const payload = { ...form, supplierId: Number(form.supplierId), unitPrice: Number(form.unitPrice), stockQty: Number(form.stockQty), reorderLevel: Number(form.reorderLevel) };
    setSaving(true);
    try {
      if (editingId) await apiRequest(`/api/medicines/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
      else await apiRequest('/api/medicines', { method: 'POST', body: JSON.stringify(payload) });
      setShowForm(false); setSuccess(editingId ? 'Medicine updated.' : 'Medicine added to Oracle.'); await loadData();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function removeMedicine(medicine) {
    if (!window.confirm(`Delete ${medicine.MEDICINE_NAME}?`)) return;
    setError(''); setSuccess('');
    try { await apiRequest(`/api/medicines/${medicine.MEDICINE_ID}`, { method: 'DELETE' }); setSuccess('Medicine deleted.'); await loadData(); }
    catch (err) { setError(err.message); }
  }

  function stockStatus(m) { return Number(m.STOCK_QTY) === 0 ? 'Out of Stock' : Number(m.STOCK_QTY) <= Number(m.REORDER_LEVEL) ? 'Low Stock' : 'In Stock'; }
  function expiryStatus(date) {
    if (!date) return 'Unknown';
    if (date < dateToday()) return 'Expired';
    const days = Math.ceil((new Date(`${date}T00:00:00`) - new Date(`${dateToday()}T00:00:00`)) / 86400000);
    return days <= 90 ? 'Expiring Soon' : 'Valid';
  }

  return <div className="medicines-page">
    <div className="medicine-heading"><div><h2>Medicine Management</h2><p>Medicine records, supplier links, stock and expiry dates.</p></div><button className="medicine-add-btn" onClick={openAdd}><Plus size={18}/> Add Medicine</button></div>
    {error && <div className="medicine-message error-message"><AlertTriangle size={18}/>{error}<button onClick={() => setError('')} aria-label="Dismiss"><X size={17}/></button></div>}
    {success && <div className="medicine-message success-message">{success}<button onClick={() => setSuccess('')} aria-label="Dismiss"><X size={17}/></button></div>}
    <div className="medicine-summary">
      <div className="medicine-summary-card"><Pill size={22}/><div><p>Total Medicines</p><h3>{medicines.length}</h3></div></div>
      <div className="medicine-summary-card warning"><AlertTriangle size={22}/><div><p>Low / Out of Stock</p><h3>{lowStock}</h3></div></div>
      <div className="medicine-summary-card danger"><RefreshCw size={22}/><div><p>Expired Medicines</p><h3>{expired}</h3></div></div>
    </div>
    <div className="medicine-table-panel">
      <div className="medicine-toolbar"><div className="medicine-search"><Search size={18}/><input placeholder="Search medicine..." value={search} onChange={e => setSearch(e.target.value)}/></div><select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}><option value="All">All Categories</option>{categories.map(c => <option key={c}>{c}</option>)}</select><button className="refresh-button" onClick={loadData} title="Refresh"><RefreshCw size={16}/></button></div>
      <div className="medicine-table-wrapper"><table className="medicine-table"><thead><tr><th>ID</th><th>Medicine</th><th>Supplier</th><th>Category</th><th>Price (AFN)</th><th>Stock</th><th>Expiry</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{loading ? <tr><td colSpan="9" className="medicine-empty"><LoaderCircle className="spin"/> Loading records from Oracle...</td></tr> : filtered.length ? filtered.map(m => {
          const stock = stockStatus(m), expiry = expiryStatus(m.EXPIRY_DATE);
          return <tr key={m.MEDICINE_ID}><td>{m.MEDICINE_ID}</td><td className="medicine-name">{m.MEDICINE_NAME}</td><td>{m.SUPPLIER_NAME || '—'}</td><td>{m.CATEGORY}</td><td>{Number(m.UNIT_PRICE).toFixed(2)}</td><td>{m.STOCK_QTY}</td><td>{m.EXPIRY_DATE || '—'}</td><td><div className="medicine-statuses"><span className={`medicine-status ${stock === 'In Stock' ? 'status-good' : stock === 'Low Stock' ? 'status-warning' : 'status-danger'}`}>{stock}</span><span className={`medicine-status ${expiry === 'Valid' ? 'status-good' : expiry === 'Expiring Soon' ? 'status-warning' : 'status-danger'}`}>{expiry}</span></div></td><td><div className="medicine-actions"><button className="edit-action" onClick={() => openEdit(m)} title="Edit"><Edit size={16}/></button><button className="delete-action" onClick={() => removeMedicine(m)} title="Delete"><Trash2 size={16}/></button></div></td></tr>;
        }) : <tr><td colSpan="9" className="medicine-empty">{error ? 'Database records could not be loaded.' : 'No medicines found in the database.'}</td></tr>}</tbody></table></div>
      <div className="medicine-table-footer">Showing {filtered.length} of {medicines.length} database records</div>
    </div>
    {showForm && <div className="medicine-modal-overlay"><div className="medicine-modal"><div className="medicine-modal-heading"><div><h3>{editingId ? 'Edit Medicine' : 'Add New Medicine'}</h3><p>Changes are saved directly to Oracle.</p></div><button className="modal-close" onClick={() => setShowForm(false)}><X size={20}/></button></div>
      <form onSubmit={submit}><div className="medicine-form-grid">
        <label>Medicine Name *<input name="medicineName" value={form.medicineName} onChange={change} maxLength="120" required/></label>
        <label>Supplier *<select name="supplierId" value={form.supplierId} onChange={change} required><option value="">Select supplier</option>{suppliers.map(s => <option key={s.SUPPLIER_ID} value={s.SUPPLIER_ID}>{s.SUPPLIER_NAME} (#{s.SUPPLIER_ID})</option>)}</select></label>
        <label>Category *<input name="category" value={form.category} onChange={change} maxLength="60" required/></label>
        <label>Unit Price (AFN) *<input type="number" name="unitPrice" value={form.unitPrice} onChange={change} min="0" max="99999999.99" step="0.01" required/></label>
        <label>Stock Quantity *<input type="number" name="stockQty" value={form.stockQty} onChange={change} min="0" step="1" required/></label>
        <label>Reorder Level *<input type="number" name="reorderLevel" value={form.reorderLevel} onChange={change} min="0" step="1" required/></label>
        <label className="full-width">Expiry Date *<input type="date" name="expiryDate" value={form.expiryDate} onChange={change} required/></label>
      </div>
      {suppliers.length === 0 && <p className="medicine-form-error">Add a supplier before adding medicines.</p>}
      <div className="medicine-form-actions"><button type="button" className="cancel-btn" onClick={() => setShowForm(false)}>Cancel</button><button className="save-btn" disabled={saving || suppliers.length === 0}><Save size={16}/>{saving ? 'Saving...' : 'Save Medicine'}</button></div></form>
    </div></div>}
  </div>;
}
