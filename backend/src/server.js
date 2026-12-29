import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool from './db.js';
dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5001);

const API_URL = import.meta.env.VITE_API_URL;
// app.use(cors({ origin: process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',').map(v => v.trim()) : true }));
import cors from "cors";

app.use(cors({
  origin: process.env.FRONTEND_URL
}));
app.use(express.json());

app.get('/', (_req, res) => res.json({ success: true, message: 'Student Management API is running' }));
app.get('/api/health', async (_req, res, next) => {
  try { await pool.query('SELECT 1'); res.json({ success: true, database: 'connected' }); }
  catch (err) { next(err); }
});

app.get('/api/students', async (req, res, next) => {
  try {
    const { q = '', course = '' } = req.query;
    const conditions = []; const values = [];
    if (q.trim()) { conditions.push('(full_name LIKE ? OR email LIKE ?)'); values.push(`%${q.trim()}%`, `%${q.trim()}%`); }
    if (course.trim()) { conditions.push('course = ?'); values.push(course.trim()); }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.execute(`SELECT * FROM students ${where} ORDER BY id DESC`, values);
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) { next(err); }
});

app.get('/api/students/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM students WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) { next(err); }
});

app.post('/api/students', async (req, res, next) => {
  try {
    const { full_name, email, phone = '', course, year_of_study, address = '' } = req.body;
    if (![full_name, email, course].every(v => typeof v === 'string' && v.trim()) || !Number.isInteger(Number(year_of_study)) || Number(year_of_study) < 1 || Number(year_of_study) > 6) {
      return res.status(400).json({ success: false, message: 'full_name, valid email, course and year_of_study (1-6) are required' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
    const [result] = await pool.execute('INSERT INTO students (full_name,email,phone,course,year_of_study,address) VALUES (?,?,?,?,?,?)', [full_name.trim(), email.trim().toLowerCase(), phone, course.trim(), Number(year_of_study), address]);
    const [rows] = await pool.execute('SELECT * FROM students WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Student created successfully', data: rows[0] });
  } catch (err) { if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'Email already exists' }); next(err); }
});

app.put('/api/students/:id', async (req, res, next) => {
  try {
    const { full_name, email, phone = '', course, year_of_study, address = '' } = req.body;
    if (![full_name, email, course].every(v => typeof v === 'string' && v.trim()) || !Number.isInteger(Number(year_of_study)) || Number(year_of_study) < 1 || Number(year_of_study) > 6) return res.status(400).json({ success: false, message: 'Provide full_name, valid email, course and year_of_study (1-6)' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
    const [result] = await pool.execute('UPDATE students SET full_name=?,email=?,phone=?,course=?,year_of_study=?,address=? WHERE id=?', [full_name.trim(), email.trim().toLowerCase(), phone, course.trim(), Number(year_of_study), address, req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Student not found' });
    const [rows] = await pool.execute('SELECT * FROM students WHERE id=?', [req.params.id]);
    res.json({ success: true, message: 'Student updated successfully', data: rows[0] });
  } catch (err) { if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ success: false, message: 'Email already exists' }); next(err); }
});

app.delete('/api/students/:id', async (req, res, next) => {
  try {
    const [result] = await pool.execute('DELETE FROM students WHERE id=?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, message: 'Student deleted successfully' });
  } catch (err) { next(err); }
});

app.get('/api/dashboard', async (_req, res, next) => {
  try {
    const [[total]] = await pool.query('SELECT COUNT(*) AS totalStudents FROM students');
    const [courses] = await pool.query('SELECT course, COUNT(*) AS total FROM students GROUP BY course ORDER BY total DESC');
    res.json({ success: true, data: { totalStudents: total.totalStudents, courses } });
  } catch (err) { next(err); }
});

app.use((req, res) => res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ success: false, message: 'Internal server error', detail: process.env.NODE_ENV === 'production' ? undefined : err.message });
});

app.listen(PORT, () => console.log(`API running on port ${PORT}`));
