import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, RefreshCw, X, Save, AlertTriangle } from 'lucide-react';
import { apiRequest } from './api';

const definitions = {
  Suppliers: { endpoint: 'suppliers', id: 'SUPPLIER_ID', fields: [{ key: 'SUPPLIER_NAME', label: 'Supplier name', required: true, max: 20 }, { key: 'ADDRESS', label: 'Address', max: 250 }, { key: 'EMAIL', label: 'Email', max: 100 }] },
  Customers: { endpoint: 'customers', id: 'CUSTOMER_ID', fields: [{ key: 'CUSTOMER_NAME', label: 'Customer name', required: true, max: 100 }, { key: 'PHONE', label: 'Phone', max: 20 }] }
};

export default function DataPage({ title }) {
  const config = definitions[title];
  const [rows, setRows] = useState([]), [form, setForm] = useState({}), [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true), [saving, setSaving] = useState(false), [error, setError] = useState(''), [success, setSuccess] = useState(''), [open, setOpen] = useState(false);
  const load = useCallback(async () => { setLoading(true); setError(''); try { const result = await apiRequest(`/api/${config.endpoint}`); setRows(result.data || []); } catch (e) { setError(e.message); } finally { setLoading(false); } }, [config.endpoint]);
  useEffect(() => { load(); }, [load]);
  function startEdit(row) { setEditing(row[config.id]); setForm(Object.fromEntries(config.fields.map(f => [f.key, row[f.key] ?? '']))); setOpen(true); setError(''); }
  function startAdd() { setEditing(null); setForm(Object.fromEntries(config.fields.map(f => [f.key, '']))); setOpen(true); setError(''); }
  async function submit(e) { e.preventDefault(); setSaving(true); setError(''); setSuccess(''); try { const method = editing ? 'PUT' : 'POST'; const url = editing ? `/api/${config.endpoint}/${editing}` : `/api/${config.endpoint}`; await apiRequest(url, { method, body: JSON.stringify(form) }); setOpen(false); setSuccess(`${title.slice(0, -1)} saved.`); await load(); } catch (err) { setError(err.message); } finally { setSaving(false); } }
  async function remove(row) { if (!window.confirm(`Delete this ${title.slice(0, -1).toLowerCase()}?`)) return; try { await apiRequest(`/api/${config.endpoint}/${row[config.id]}`, { method: 'DELETE' }); setSuccess('Record deleted.'); await load(); } catch (e) { setError(e.message); } }
  return <section className="data-page"><div className="module-heading"><div><h2>{title} Management</h2><p>Records are loaded from your Oracle database.</p></div><button className="module-primary" onClick={startAdd}><Plus size={17}/> Add {title.slice(0, -1)}</button></div>
    {error && <div className="module-alert error"><AlertTriangle size={17}/>{error}<button onClick={() => setError('')}><X size={16}/></button></div>}{success && <div className="module-alert success">{success}<button onClick={() => setSuccess('')}><X size={16}/></button></div>}
    <div className="module-panel"><div className="module-toolbar"><span>{rows.length} records</span><button className="refresh-button" onClick={load}><RefreshCw size={16}/> Refresh</button></div><div className="module-table-wrap"><table className="module-table"><thead><tr><th>ID</th>{config.fields.map(f => <th key={f.key}>{f.label}</th>)}<th>Actions</th></tr></thead><tbody>{loading ? <tr><td colSpan={config.fields.length + 2}>Loading database records...</td></tr> : rows.length ? rows.map(row => <tr key={row[config.id]}><td>{row[config.id]}</td>{config.fields.map(f => <td key={f.key}>{row[f.key] || '—'}</td>)}<td><div className="medicine-actions"><button className="edit-action" onClick={() => startEdit(row)}><Pencil size={16}/></button><button className="delete-action" onClick={() => remove(row)}><Trash2 size={16}/></button></div></td></tr>) : <tr><td colSpan={config.fields.length + 2}>No records found.</td></tr>}</tbody></table></div></div>
    {open && <div className="medicine-modal-overlay"><div className="medicine-modal"><div className="medicine-modal-heading"><div><h3>{editing ? 'Edit' : 'Add'} {title.slice(0, -1)}</h3><p>Enter the details below.</p></div><button className="modal-close" onClick={() => setOpen(false)}><X size={20}/></button></div><form onSubmit={submit}><div className="medicine-form-grid">{config.fields.map(f => <label key={f.key}>{f.label}{f.required ? ' *' : ''}<input value={form[f.key] ?? ''} maxLength={f.max} required={!!f.required} onChange={e => setForm(old => ({ ...old, [f.key]: e.target.value }))}/></label>)}</div><div className="medicine-form-actions"><button type="button" className="cancel-btn" onClick={() => setOpen(false)}>Cancel</button><button className="save-btn" disabled={saving}><Save size={16}/>{saving ? 'Saving...' : 'Save'}</button></div></form></div></div>}
  </section>;
}
