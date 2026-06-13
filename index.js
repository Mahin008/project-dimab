import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import path from 'path';

import User from './models/User.js';
import Course from './models/Course.js';
import Instructor from './models/Instructor.js';
import Enrollment from './models/Enrollment.js';
import Admission from './models/Admission.js';
import Payment from './models/Payment.js';
import Notice from './models/Notice.js';
import Contact from './models/Contact.js';
import NewsletterSubscriber from './models/NewsletterSubscriber.js';

dotenv.config();

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/dima';
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// ===== MONGODB CONNECTION =====
mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err.message));

// ===== MIDDLEWARE =====
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'No token provided' });

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Invalid token' });
    req.user = user;
    next();
  });
};

const requireAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    next();
  } catch {
    return res.status(403).json({ message: 'Admin access required' });
  }
};

// ===== AUTH ENDPOINTS =====
app.post('/api/auth/register', async (req, res) => {
  try {
    const { full_name, email, password, phone } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      full_name,
      email,
      password_hash: hashedPassword,
      phone,
      role: 'student'
    });

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Missing credentials' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===== COURSES ENDPOINTS =====
app.get('/api/courses', async (req, res) => {
  try {
    const courses = await Course.find().sort({ _id: 1 });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/courses/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===== INSTRUCTORS ENDPOINTS =====
app.get('/api/instructors', async (req, res) => {
  try {
    const instructors = await Instructor.find().sort({ _id: 1 });
    res.json(instructors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===== ENROLLMENT ENDPOINTS =====
app.post('/api/enrollments', authenticateToken, async (req, res) => {
  try {
    const { course_id } = req.body;
    const enrollment = await Enrollment.create({
      user_id: req.user.id,
      course_id,
      enrollment_date: new Date()
    });
    res.json(enrollment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===== ADMISSION ENDPOINTS =====
app.post('/api/admissions', authenticateToken, async (req, res) => {
  try {
    const { full_name, phone, dob, address, course_id, experience_level } = req.body;
    const admission = await Admission.create({
      user_id: req.user.id,
      full_name,
      phone,
      date_of_birth: dob,
      address,
      course_id,
      experience_level,
      application_date: new Date(),
      status: 'pending'
    });
    res.json(admission);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===== PAYMENTS ENDPOINTS =====
app.post('/api/payments', authenticateToken, async (req, res) => {
  try {
    const { amount, method } = req.body;
    const payment = await Payment.create({
      user_id: req.user.id,
      amount,
      payment_method: method,
      payment_date: new Date(),
      status: 'completed'
    });
    res.json(payment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===== NOTICES ENDPOINTS =====
app.get('/api/notices', async (req, res) => {
  try {
    const notices = await Notice.find().sort({ created_at: -1 });
    res.json(notices);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===== CONTACT ENDPOINTS =====
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    await Contact.create({ name, email, subject, message });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===== NEWSLETTER ENDPOINTS =====
app.post('/api/newsletter', async (req, res) => {
  try {
    const { email } = req.body;
    await NewsletterSubscriber.create({ email });
    res.json({ success: true });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Already subscribed' });
    }
    res.status(500).json({ message: err.message });
  }
});

// ===== ADMIN ENDPOINTS =====

// --- Admin: Users ---
app.get('/api/admin/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const users = await User.find().select('-password_hash').sort({ _id: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.patch('/api/admin/users/:id/role', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    if (!['student', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password_hash');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete('/api/admin/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Admin: Courses ---
app.post('/api/admin/courses', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const course = await Course.create(req.body);
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put('/api/admin/courses/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete('/api/admin/courses/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Admin: Instructors ---
app.post('/api/admin/instructors', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const instructor = await Instructor.create(req.body);
    res.json(instructor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put('/api/admin/instructors/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const instructor = await Instructor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!instructor) return res.status(404).json({ message: 'Instructor not found' });
    res.json(instructor);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete('/api/admin/instructors/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const instructor = await Instructor.findByIdAndDelete(req.params.id);
    if (!instructor) return res.status(404).json({ message: 'Instructor not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Admin: Notices ---
app.post('/api/admin/notices', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const notice = await Notice.create(req.body);
    res.json(notice);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put('/api/admin/notices/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const notice = await Notice.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!notice) return res.status(404).json({ message: 'Notice not found' });
    res.json(notice);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete('/api/admin/notices/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) return res.status(404).json({ message: 'Notice not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Admin: Admissions ---
app.get('/api/admin/admissions', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const admissions = await Admission.find().populate('user_id', 'full_name email').populate('course_id', 'name').sort({ application_date: -1 });
    res.json(admissions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.patch('/api/admin/admissions/:id/status', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const admission = await Admission.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!admission) return res.status(404).json({ message: 'Admission not found' });
    res.json(admission);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Admin: Payments ---
app.get('/api/admin/payments', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const payments = await Payment.find().populate('user_id', 'full_name email').sort({ payment_date: -1 });
    res.json(payments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Admin: Enrollments ---
app.get('/api/admin/enrollments', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const enrollments = await Enrollment.find().populate('user_id', 'full_name email').populate('course_id', 'name').sort({ enrollment_date: -1 });
    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Admin: Contacts ---
app.get('/api/admin/contacts', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const contacts = await Contact.find().sort({ created_at: -1 });
    res.json(contacts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete('/api/admin/contacts/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);
    if (!contact) return res.status(404).json({ message: 'Contact not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Admin: Newsletter ---
app.get('/api/admin/newsletter', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const subscribers = await NewsletterSubscriber.find().sort({ subscribed_at: -1 });
    res.json(subscribers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete('/api/admin/newsletter/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const sub = await NewsletterSubscriber.findByIdAndDelete(req.params.id);
    if (!sub) return res.status(404).json({ message: 'Subscriber not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- Admin: Dashboard Stats ---
app.get('/api/admin/stats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [users, courses, enrollments, admissions, payments, contacts, newsletter] = await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Enrollment.countDocuments(),
      Admission.countDocuments(),
      Payment.countDocuments(),
      Contact.countDocuments(),
      NewsletterSubscriber.countDocuments()
    ]);

    const pendingAdmissions = await Admission.countDocuments({ status: 'pending' });
    const totalRevenue = await Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    res.json({
      users,
      courses,
      enrollments,
      admissions,
      pendingAdmissions,
      payments,
      contacts,
      newsletter,
      totalRevenue: totalRevenue[0]?.total || 0
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// ===== STUDENT DASHBOARD ENDPOINT =====
app.get('/api/student/dashboard', authenticateToken, async (req, res) => {
  try {
    // 1. Fetch the user's actual enrollments and populate the course details
    const enrollments = await Enrollment.find({ user_id: req.user.id }).populate('course_id');
    
    // 2. Map the database enrollments to the format the frontend expects
    const dynamicCourses = enrollments.map((enr, index) => {
      const course = enr.course_id;
      // We are alternating colors slightly for visual variety
      const colors = index % 2 === 0 
        ? { c1: '#8b3a3a', c2: '#a85c5c' } 
        : { c1: '#43e97b', c2: '#38f9d7' };

      return {
        name: course ? course.name : 'Unknown Course',
        progress: Math.floor(Math.random() * 50) + 10, // Mocking a progress percentage for UI
        color1: colors.c1,
        color2: colors.c2
      };
    });

    // 3. Create a basic schedule based on what they are enrolled in
    const dynamicSchedules = enrollments.slice(0, 2).map((enr, index) => {
      const course = enr.course_id;
      return {
        day: index === 0 ? 'Tue' : 'Thu',
        time: index === 0 ? '4:00 PM' : '6:30 PM',
        courseName: course ? course.name : 'Scheduled Class',
        instructor: 'Academy Faculty' // In a future update, you can link this to the actual Instructor model
      };
    });

    // 4. Send the structured JSON response
    res.json({
      stats: {
        enrolled: enrollments.length,
        certificates: 0, 
        assignments: enrollments.length * 3, // Just a fun placeholder stat
        avgRating: 4.8
      },
      courses: dynamicCourses,
      schedules: dynamicSchedules
    });

  } catch (err) {
    console.error('Dashboard Generation Error:', err);
    res.status(500).json({ message: err.message });
  }
});
// GET User Profile
app.get('/api/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password_hash');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching profile' });
  }
});

// Update Profile Picture
app.post('/api/profile/upload', authenticateToken, async (req, res) => {
  try {
    const { profile_pic_url } = req.body;
    await User.findByIdAndUpdate(req.user.id, { profile_pic_url });
    res.json({ message: 'Profile picture updated!' });
  } catch (err) {
    res.status(500).json({ message: 'Upload failed' });
  }
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
