import { useEffect, useMemo, useState } from 'react';
import { GraduationCap, Users, Search, Plus, Pencil, Trash2, X, RefreshCw, BookOpen } from 'lucide-react';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:5001').replace(/\/$/, '');
const emptyForm = { full_name: '', email: '', phone: '', course: 'Computer Science', year_of_study: '1', address: '' };

export default function App() {
  const [students, setStudents] = useState([]);
  const [dashboard, setDashboard] = useState({ totalStudents: 0, courses: [] });
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.message || `Request failed (${response.status})`);
    return body;
  }
  async function loadData() {
    setLoading(true); setError('');
    try {
      const params = new URLSearchParams(); if (search.trim()) params.set('q', search.trim()); if (courseFilter) params.set('course', courseFilter);
      const [list, stats] = await Promise.all([request(`/api/students?${params}`), request('/api/dashboard')]);
      setStudents(list.data); setDashboard(stats.data);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { const timer = setTimeout(loadData, 250); return () => clearTimeout(timer); }, [search, courseFilter]);
  const courses = useMemo(() => [...new Set([...dashboard.courses.map(c => c.course), 'Computer Science', 'Information Technology', 'Mechanical Engineering', 'Civil Engineering', 'Business Administration'])].sort(), [dashboard.courses]);
  function openAdd() { setEditing(null); setForm(emptyForm); setShowForm(true); }
  function openEdit(student) { setEditing(student.id); setForm({ full_name: student.full_name, email: student.email, phone: student.phone || '', course: student.course, year_of_study: String(student.year_of_study), address: student.address || '' }); setShowForm(true); }
  async function submit(e) {
    e.preventDefault(); setError(''); setNotice('');
    try {
      const body = { ...form, year_of_study: Number(form.year_of_study) };
      await request(editing ? `/api/students/${editing}` : '/api/students', { method: editing ? 'PUT' : 'POST', body: JSON.stringify(body) });
      setShowForm(false); setNotice(editing ? 'Student updated successfully.' : 'Student added successfully.'); await loadData();
    } catch (e) { setError(e.message); }
  }
  async function removeStudent(student) {
    if (!window.confirm(`Delete ${student.full_name}? This cannot be undone.`)) return;
    try { await request(`/api/students/${student.id}`, { method: 'DELETE' }); setNotice('Student deleted successfully.'); await loadData(); }
    catch (e) { setError(e.message); }
  }

  return <div className="app-shell">
    <aside className="sidebar"><div className="brand"><div className="brand-icon"><GraduationCap size={23}/></div><span>Campus<span className="brand-light">Desk</span></span></div><div className="side-label">WORKSPACE</div><div className="side-link active"><Users size={18}/> Students</div><div className="side-foot">Student Management<br/><span>Simple. Organised. Connected.</span></div></aside>
    <main className="main"><header className="topbar"><div><div className="eyebrow">ACADEMIC MANAGEMENT</div><h1>Student overview</h1></div><button className="primary" onClick={openAdd}><Plus size={17}/> Add student</button></header>
      <section className="welcome"><div><div className="welcome-tag">YOUR CAMPUS, IN CONTROL</div><h2>Manage your students<br/>with confidence.</h2><p>Keep student records organised in one place.</p></div><div className="welcome-art"><GraduationCap size={82} strokeWidth={1.2}/></div></section>
      <section className="stats"><div className="stat-card"><div className="stat-icon purple"><Users size={20}/></div><div><span>Total students</span><strong>{dashboard.totalStudents}</strong></div></div><div className="stat-card"><div className="stat-icon blue"><BookOpen size={20}/></div><div><span>Active courses</span><strong>{dashboard.courses.length}</strong></div></div><div className="stat-card"><div className="stat-icon green"><GraduationCap size={20}/></div><div><span>Showing records</span><strong>{students.length}</strong></div></div></section>
      <section className="panel"><div className="panel-heading"><div><h2>Student directory</h2><p>View and manage enrolled students.</p></div><button className="icon-button" title="Refresh" onClick={loadData}><RefreshCw size={17}/></button></div>
        <div className="filters"><div className="search-box"><Search size={17}/><input placeholder="Search name or email..." value={search} onChange={e => setSearch(e.target.value)}/></div><select value={courseFilter} onChange={e => setCourseFilter(e.target.value)}><option value="">All courses</option>{courses.map(c => <option key={c}>{c}</option>)}</select></div>
        {error && <div className="alert error">{error}</div>}{notice && <div className="alert success">{notice}</div>}
        <div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>COURSE</th><th>YEAR</th><th>PHONE</th><th>ACTIONS</th></tr></thead><tbody>
          {loading ? <tr><td colSpan="5" className="empty">Loading students...</td></tr> : students.length === 0 ? <tr><td colSpan="5" className="empty">No students found. Add your first student.</td></tr> : students.map(s => <tr key={s.id}><td><div className="student-cell"><div className="avatar">{s.full_name.split(' ').map(x => x[0]).slice(0,2).join('').toUpperCase()}</div><div><b>{s.full_name}</b><small>{s.email}</small></div></div></td><td>{s.course}</td><td><span className="year-pill">Year {s.year_of_study}</span></td><td>{s.phone || '—'}</td><td><div className="actions"><button className="icon-button" title="Edit" onClick={() => openEdit(s)}><Pencil size={16}/></button><button className="icon-button danger" title="Delete" onClick={() => removeStudent(s)}><Trash2 size={16}/></button></div></td></tr>)}
        </tbody></table></div><div className="table-footer">Displaying {students.length} student record(s)</div>
      </section><footer>CampusDesk · Student Management System</footer>
    </main>
    {showForm && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false); }}><div className="modal"><div className="modal-head"><div><h2>{editing ? 'Edit student' : 'Add new student'}</h2><p>Enter the student details below.</p></div><button className="icon-button" onClick={() => setShowForm(false)}><X size={19}/></button></div><form onSubmit={submit} className="student-form"><label>Full name *<input required maxLength="120" value={form.full_name} onChange={e => setForm({...form,full_name:e.target.value})}/></label><label>Email address *<input required type="email" value={form.email} onChange={e => setForm({...form,email:e.target.value})}/></label><div className="form-row"><label>Phone<input value={form.phone} onChange={e => setForm({...form,phone:e.target.value})}/></label><label>Year *<select required value={form.year_of_study} onChange={e => setForm({...form,year_of_study:e.target.value})}>{[1,2,3,4,5,6].map(n => <option key={n} value={n}>Year {n}</option>)}</select></label></div><label>Course *<select required value={form.course} onChange={e => setForm({...form,course:e.target.value})}>{courses.map(c => <option key={c}>{c}</option>)}</select></label><label>Address<input value={form.address} onChange={e => setForm({...form,address:e.target.value})}/></label><div className="form-actions"><button type="button" className="secondary" onClick={() => setShowForm(false)}>Cancel</button><button className="primary" type="submit">{editing ? 'Save changes' : 'Add student'}</button></div></form></div></div>}
  </div>;
}
