require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const csrf = require('csurf');
const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'trusted-cdn.com'"],
      objectSrc: ["'none'"],
    },
  },
}));

app.use(cors())

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/') || file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

// CSRF protection (disabled for API, enable if needed for forms)
// app.use(csrf({ cookie: true }));

// Database connection
let db;
const initializeDatabase = async () => {
  try {
    db = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'agrilearn',
      charset: 'utf8mb4'
    });
    console.log('Connected to MySQL database');
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  }
};

// JWT middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'agrilearn-secret-key', (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

const requireRole = (roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ error: 'Insufficient permissions' });
  }
  next();
};

// Email configuration (for password reset, etc.)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Utility functions
const handleErrors = (res, error) => {
  console.error('Error:', error);
  res.status(500).json({ error: 'Internal server error' });
};

const validateRequest = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  return null;
};

// AUTHENTICATION ENDPOINTS

// Register
app.post('/api/auth/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('firstName').notEmpty().trim(),
  body('lastName').notEmpty().trim(),
  body('role').isIn(['student', 'instructor'])
], async (req, res) => {
  const validationError = validateRequest(req, res);
  if (validationError) return;

  try {
    const { email, password, firstName, lastName, role, bio, specialization, experienceYears } = req.body;

    // Check if user exists
    const [existingUsers] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existingUsers.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Insert user
    const [result] = await db.execute(
      'INSERT INTO users (email, password_hash, first_name, last_name, role, bio, specialization, experience_years) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [email, hashedPassword, firstName, lastName, role, bio || null, specialization || null, experienceYears || null]
    );

    // Generate token
    const token = jwt.sign(
      { userId: result.insertId, email, role },
      process.env.JWT_SECRET || 'agrilearn-secret-key',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: result.insertId,
        email,
        firstName,
        lastName,
        role
      }
    });
  } catch (error) {
    handleErrors(res, error);
  }
});

// Login
app.post('/api/auth/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], async (req, res) => {
  const validationError = validateRequest(req, res);
  if (validationError) return;

  try {
    const { email, password } = req.body;

    // Find user
    const [users] = await db.execute(
      'SELECT id, email, password_hash, first_name, last_name, role, profile_image, bio, specialization, experience_years FROM users WHERE email = ? AND is_active = TRUE',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = users[0];

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'agrilearn-secret-key',
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        profileImage: user.profile_image,
        bio: user.bio,
        specialization: user.specialization,
        experienceYears: user.experience_years
      }
    });
  } catch (error) {
    handleErrors(res, error);
  }
});

// USER ENDPOINTS

// Get user profile
app.get('/api/users/profile', authenticateToken, async (req, res) => {
  try {
    const [users] = await db.execute(
      'SELECT id, email, first_name, last_name, role, profile_image, bio, specialization, experience_years, created_at FROM users WHERE id = ?',
      [req.user.userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = users[0];
    res.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        profileImage: user.profile_image,
        bio: user.bio,
        specialization: user.specialization,
        experienceYears: user.experience_years,
        createdAt: user.created_at
      }
    });
  } catch (error) {
    handleErrors(res, error);
  }
});

// Update user profile
app.put('/api/users/profile', authenticateToken, upload.single('profileImage'), [
  body('firstName').optional().notEmpty().trim(),
  body('lastName').optional().notEmpty().trim(),
  body('bio').optional().trim()
], async (req, res) => {
  const validationError = validateRequest(req, res);
  if (validationError) return;

  try {
    const { firstName, lastName, bio, specialization, experienceYears } = req.body;
    let profileImage = null;

    if (req.file) {
      profileImage = `/uploads/${req.file.filename}`;
    }

    const updateFields = [];
    const updateValues = [];

    if (firstName) {
      updateFields.push('first_name = ?');
      updateValues.push(firstName);
    }
    if (lastName) {
      updateFields.push('last_name = ?');
      updateValues.push(lastName);
    }
    if (bio !== undefined) {
      updateFields.push('bio = ?');
      updateValues.push(bio);
    }
    if (specialization !== undefined) {
      updateFields.push('specialization = ?');
      updateValues.push(specialization);
    }
    if (experienceYears !== undefined) {
      updateFields.push('experience_years = ?');
      updateValues.push(experienceYears);
    }
    if (profileImage) {
      updateFields.push('profile_image = ?');
      updateValues.push(profileImage);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updateValues.push(req.user.userId);

    await db.execute(
      `UPDATE users SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      updateValues
    );

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    handleErrors(res, error);
  }
});

// COURSE ENDPOINTS

// Get all courses
app.get('/api/courses', async (req, res) => {
  try {
    const { category, difficulty, search, page = 1, limit = 10 } = req.query;
    let query = `
      SELECT c.*, u.first_name, u.last_name, u.profile_image as instructor_image, u.specialization,
             COUNT(DISTINCT e.id) as total_enrollments,
             AVG(r.rating) as average_rating
      FROM courses c
      LEFT JOIN users u ON c.instructor_id = u.id
      LEFT JOIN enrollments e ON c.id = e.course_id
      LEFT JOIN reviews r ON c.id = r.course_id
      WHERE c.is_published = TRUE
    `;
    const queryParams = [];

    if (category) {
      query += ' AND c.category = ?';
      queryParams.push(category);
    }

    if (difficulty) {
      query += ' AND c.difficulty_level = ?';
      queryParams.push(difficulty);
    }

    if (search) {
      query += ' AND (c.title LIKE ? OR c.description LIKE ?)';
      const searchTerm = `%${search}%`;
      queryParams.push(searchTerm, searchTerm);
    }

    query += ' GROUP BY c.id ORDER BY c.created_at DESC LIMIT ? OFFSET ?';
    const offset = (page - 1) * limit;
    queryParams.push(parseInt(limit), offset);

    const [courses] = await db.execute(query, queryParams);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM courses WHERE is_published = TRUE';
    const countParams = [];
    
    if (category) {
      countQuery += ' AND category = ?';
      countParams.push(category);
    }
    if (difficulty) {
      countQuery += ' AND difficulty_level = ?';
      countParams.push(difficulty);
    }
    if (search) {
      countQuery += ' AND (title LIKE ? OR description LIKE ?)';
      const searchTerm = `%${search}%`;
      countParams.push(searchTerm, searchTerm);
    }

    const [countResult] = await db.execute(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      courses: courses.map(course => ({
        ...course,
        instructor: {
          id: course.instructor_id,
          name: `${course.first_name} ${course.last_name}`,
          image: course.instructor_image,
          specialization: course.specialization
        }
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    handleErrors(res, error);
  }
});

// Get single course
app.get('/api/courses/:id', async (req, res) => {
  try {
    const [courses] = await db.execute(
      `SELECT c.*, u.first_name, u.last_name, u.profile_image as instructor_image, 
              u.bio as instructor_bio, u.specialization, u.experience_years,
              COUNT(DISTINCT e.id) as total_enrollments,
              AVG(r.rating) as average_rating,
              COUNT(DISTINCT r.id) as total_reviews
       FROM courses c
       LEFT JOIN users u ON c.instructor_id = u.id
       LEFT JOIN enrollments e ON c.id = e.course_id
       LEFT JOIN reviews r ON c.id = r.course_id
       WHERE c.id = ? AND c.is_published = TRUE
       GROUP BY c.id`,
      [req.params.id]
    );

    if (courses.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const course = courses[0];

    // Get lessons
    const [lessons] = await db.execute(
      'SELECT * FROM lessons WHERE course_id = ? ORDER BY display_order',
      [req.params.id]
    );

    // Get reviews
    const [reviews] = await db.execute(
      `SELECT r.*, u.first_name, u.last_name, u.profile_image
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.course_id = ? AND r.is_approved = TRUE
       ORDER BY r.created_at DESC
       LIMIT 10`,
      [req.params.id]
    );

    res.json({
      course: {
        ...course,
        instructor: {
          id: course.instructor_id,
          name: `${course.first_name} ${course.last_name}`,
          image: course.instructor_image,
          bio: course.instructor_bio,
          specialization: course.specialization,
          experienceYears: course.experience_years
        },
        lessons,
        reviews
      }
    });
  } catch (error) {
    handleErrors(res, error);
  }
});

// Create course (Instructor only)
app.post('/api/courses', authenticateToken, requireRole(['instructor', 'admin']), upload.single('thumbnail'), [
  body('title').notEmpty().trim(),
  body('description').notEmpty().trim(),
  body('category').notEmpty().trim(),
  body('price').isFloat({ min: 0 }),
  body('durationHours').isInt({ min: 0 })
], async (req, res) => {
  const validationError = validateRequest(req, res);
  if (validationError) return;

  try {
    const { title, description, shortDescription, category, price, durationHours, difficultyLevel } = req.body;
    let thumbnailUrl = null;

    if (req.file) {
      thumbnailUrl = `/uploads/${req.file.filename}`;
    }

    const [result] = await db.execute(
      `INSERT INTO courses (title, description, short_description, instructor_id, category, price, thumbnail_url, duration_hours, difficulty_level)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description, shortDescription || null, req.user.userId, category, price, thumbnailUrl, durationHours, difficultyLevel || 'beginner']
    );

    res.status(201).json({
      message: 'Course created successfully',
      courseId: result.insertId
    });
  } catch (error) {
    handleErrors(res, error);
  }
});

// ENROLLMENT ENDPOINTS

// Enroll in course
app.post('/api/courses/:id/enroll', authenticateToken, async (req, res) => {
  try {
    const courseId = req.params.id;

    // Check if already enrolled
    const [existingEnrollments] = await db.execute(
      'SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?',
      [req.user.userId, courseId]
    );

    if (existingEnrollments.length > 0) {
      return res.status(400).json({ error: 'Already enrolled in this course' });
    }

    // Check if course exists and is published
    const [courses] = await db.execute(
      'SELECT id FROM courses WHERE id = ? AND is_published = TRUE',
      [courseId]
    );

    if (courses.length === 0) {
      return res.status(404).json({ error: 'Course not found or not published' });
    }

    // Create enrollment
    await db.execute(
      'INSERT INTO enrollments (user_id, course_id) VALUES (?, ?)',
      [req.user.userId, courseId]
    );

    // Update course enrollment count
    await db.execute(
      'UPDATE courses SET total_enrollments = total_enrollments + 1 WHERE id = ?',
      [courseId]
    );

    res.status(201).json({ message: 'Successfully enrolled in course' });
  } catch (error) {
    handleErrors(res, error);
  }
});

// Get user enrollments
app.get('/api/enrollments/user/:userId', authenticateToken, async (req, res) => {
  try {
    const userId = req.params.userId;

    // Verify user access
    if (req.user.role !== 'admin' && req.user.userId !== parseInt(userId)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const [enrollments] = await db.execute(
      `SELECT e.*, c.title, c.thumbnail_url, c.duration_hours, c.category,
              u.first_name as instructor_first_name, u.last_name as instructor_last_name
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       JOIN users u ON c.instructor_id = u.id
       WHERE e.user_id = ?
       ORDER BY e.enrolled_at DESC`,
      [userId]
    );

    res.json({ enrollments });
  } catch (error) {
    handleErrors(res, error);
  }
});

// LESSON ENDPOINTS

// Get course lessons
app.get('/api/courses/:id/lessons', authenticateToken, async (req, res) => {
  try {
    const courseId = req.params.id;

    // Check if user is enrolled or is instructor/admin
    const [enrollments] = await db.execute(
      'SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?',
      [req.user.userId, courseId]
    );

    const [courses] = await db.execute(
      'SELECT instructor_id FROM courses WHERE id = ?',
      [courseId]
    );

    const isEnrolled = enrollments.length > 0;
    const isInstructorOrAdmin = req.user.role === 'instructor' || req.user.role === 'admin';
    const isCourseInstructor = courses.length > 0 && courses[0].instructor_id === req.user.userId;

    if (!isEnrolled && !isInstructorOrAdmin && !isCourseInstructor) {
      return res.status(403).json({ error: 'Access denied. Please enroll in the course first.' });
    }

    const [lessons] = await db.execute(
      'SELECT * FROM lessons WHERE course_id = ? ORDER BY display_order',
      [courseId]
    );

    // Get progress for enrolled users
    let progress = [];
    if (isEnrolled) {
      const [progressData] = await db.execute(
        'SELECT lesson_id, is_completed FROM progress WHERE user_id = ? AND course_id = ?',
        [req.user.userId, courseId]
      );
      progress = progressData;
    }

    res.json({
      lessons: lessons.map(lesson => ({
        ...lesson,
        progress: progress.find(p => p.lesson_id === lesson.id) || { is_completed: false }
      }))
    });
  } catch (error) {
    handleErrors(res, error);
  }
});

// Update lesson progress
app.post('/api/lessons/:id/progress', authenticateToken, [
  body('isCompleted').isBoolean(),
  body('watchedDuration').optional().isInt({ min: 0 }),
  body('lastPosition').optional().isFloat({ min: 0, max: 100 })
], async (req, res) => {
  const validationError = validateRequest(req, res);
  if (validationError) return;

  try {
    const lessonId = req.params.id;
    const { isCompleted, watchedDuration, lastPosition } = req.body;

    // Get lesson and course info
    const [lessons] = await db.execute(
      'SELECT course_id FROM lessons WHERE id = ?',
      [lessonId]
    );

    if (lessons.length === 0) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    const courseId = lessons[0].course_id;

    // Check if user is enrolled
    const [enrollments] = await db.execute(
      'SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?',
      [req.user.userId, courseId]
    );

    if (enrollments.length === 0) {
      return res.status(403).json({ error: 'Not enrolled in this course' });
    }

    // Update or insert progress
    const [existingProgress] = await db.execute(
      'SELECT id FROM progress WHERE user_id = ? AND lesson_id = ?',
      [req.user.userId, lessonId]
    );

    if (existingProgress.length > 0) {
      await db.execute(
        `UPDATE progress SET is_completed = ?, watched_duration = ?, last_position = ?,
         completed_at = ?, updated_at = CURRENT_TIMESTAMP
         WHERE user_id = ? AND lesson_id = ?`,
        [isCompleted, watchedDuration || 0, lastPosition || 0, isCompleted ? new Date() : null, req.user.userId, lessonId]
      );
    } else {
      await db.execute(
        `INSERT INTO progress (user_id, lesson_id, course_id, is_completed, watched_duration, last_position, completed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [req.user.userId, lessonId, courseId, isCompleted, watchedDuration || 0, lastPosition || 0, isCompleted ? new Date() : null]
      );
    }

    // Update overall course progress
    const [totalLessons] = await db.execute(
      'SELECT COUNT(*) as total FROM lessons WHERE course_id = ?',
      [courseId]
    );

    const [completedLessons] = await db.execute(
      'SELECT COUNT(*) as completed FROM progress WHERE user_id = ? AND course_id = ? AND is_completed = TRUE',
      [req.user.userId, courseId]
    );

    const progressPercentage = (completedLessons[0].completed / totalLessons[0].total) * 100;

    await db.execute(
      'UPDATE enrollments SET progress_percentage = ?, last_accessed = CURRENT_TIMESTAMP WHERE user_id = ? AND course_id = ?',
      [progressPercentage, req.user.userId, courseId]
    );

    // Mark course as completed if all lessons are done
    if (progressPercentage === 100) {
      await db.execute(
        'UPDATE enrollments SET completed_at = CURRENT_TIMESTAMP WHERE user_id = ? AND course_id = ?',
        [req.user.userId, courseId]
      );
    }

    res.json({ message: 'Progress updated successfully', progressPercentage });
  } catch (error) {
    handleErrors(res, error);
  }
});

// RESOURCE ENDPOINTS

// Get all resources
app.get('/api/resources', async (req, res) => {
  try {
    const { category, type, search, page = 1, limit = 10 } = req.query;
    let query = `
      SELECT r.*, u.first_name, u.last_name, u.profile_image as author_image
      FROM resources r
      JOIN users u ON r.author_id = u.id
      WHERE 1=1
    `;
    const queryParams = [];

    if (category) {
      query += ' AND r.category = ?';
      queryParams.push(category);
    }

    if (type) {
      query += ' AND r.resource_type = ?';
      queryParams.push(type);
    }

    if (search) {
      query += ' AND (r.title LIKE ? OR r.description LIKE ?)';
      const searchTerm = `%${search}%`;
      queryParams.push(searchTerm, searchTerm);
    }

    query += ' ORDER BY r.created_at DESC LIMIT ? OFFSET ?';
    const offset = (page - 1) * limit;
    queryParams.push(parseInt(limit), offset);

    const [resources] = await db.execute(query, queryParams);

    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM resources WHERE 1=1';
    const countParams = [];
    
    if (category) {
      countQuery += ' AND category = ?';
      countParams.push(category);
    }
    if (type) {
      countQuery += ' AND resource_type = ?';
      countParams.push(type);
    }
    if (search) {
      countQuery += ' AND (title LIKE ? OR description LIKE ?)';
      const searchTerm = `%${search}%`;
      countParams.push(searchTerm, searchTerm);
    }

    const [countResult] = await db.execute(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      resources: resources.map(resource => ({
        ...resource,
        author: {
          id: resource.author_id,
          name: `${resource.first_name} ${resource.last_name}`,
          image: resource.author_image
        }
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    handleErrors(res, error);
  }
});

// Create resource
app.post('/api/resources', authenticateToken, requireRole(['instructor', 'admin']), upload.single('file'), [
  body('title').notEmpty().trim(),
  body('description').notEmpty().trim(),
  body('resourceType').isIn(['article', 'video', 'guide', 'template', 'tool']),
  body('category').notEmpty().trim()
], async (req, res) => {
  const validationError = validateRequest(req, res);
  if (validationError) return;

  try {
    const { title, description, resourceType, category, isFree, isFeatured, externalUrl } = req.body;
    let fileUrl = null;

    if (req.file) {
      fileUrl = `/uploads/${req.file.filename}`;
    }

    const [result] = await db.execute(
      `INSERT INTO resources (title, description, resource_type, category, file_url, external_url, author_id, is_free, is_featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description, resourceType, category, fileUrl, externalUrl || null, req.user.userId, isFree !== false, isFeatured || false]
    );

    res.status(201).json({
      message: 'Resource created successfully',
      resourceId: result.insertId
    });
  } catch (error) {
    handleErrors(res, error);
  }
});

// REVIEW ENDPOINTS

// Create review
app.post('/api/reviews', authenticateToken, [
  body('courseId').isInt({ min: 1 }),
  body('rating').isInt({ min: 1, max: 5 }),
  body('comment').optional().trim()
], async (req, res) => {
  const validationError = validateRequest(req, res);
  if (validationError) return;

  try {
    const { courseId, rating, comment } = req.body;

    // Check if user is enrolled and completed the course
    const [enrollments] = await db.execute(
      'SELECT completed_at FROM enrollments WHERE user_id = ? AND course_id = ?',
      [req.user.userId, courseId]
    );

    if (enrollments.length === 0) {
      return res.status(403).json({ error: 'You must enroll in the course before reviewing' });
    }

    // Check if already reviewed
    const [existingReviews] = await db.execute(
      'SELECT id FROM reviews WHERE user_id = ? AND course_id = ?',
      [req.user.userId, courseId]
    );

    if (existingReviews.length > 0) {
      return res.status(400).json({ error: 'You have already reviewed this course' });
    }

    // Create review
    await db.execute(
      'INSERT INTO reviews (user_id, course_id, rating, comment) VALUES (?, ?, ?, ?)',
      [req.user.userId, courseId, rating, comment || null]
    );

    // Update course average rating
    const [ratingStats] = await db.execute(
      'SELECT AVG(rating) as avg_rating, COUNT(*) as total_reviews FROM reviews WHERE course_id = ? AND is_approved = TRUE',
      [courseId]
    );

    await db.execute(
      'UPDATE courses SET average_rating = ?, total_reviews = ? WHERE id = ?',
      [ratingStats[0].avg_rating, ratingStats[0].total_reviews, courseId]
    );

    res.status(201).json({ message: 'Review submitted successfully' });
  } catch (error) {
    handleErrors(res, error);
  }
});

// DASHBOARD ENDPOINTS

// Get user dashboard data
app.get('/api/dashboard/learning', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get enrolled courses with progress
    const [enrollments] = await db.execute(
      `SELECT e.*, c.title, c.thumbnail_url, c.category, c.duration_hours,
              u.first_name as instructor_first_name, u.last_name as instructor_last_name
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       JOIN users u ON c.instructor_id = u.id
       WHERE e.user_id = ?
       ORDER BY e.last_accessed DESC
       LIMIT 6`,
      [userId]
    );

    // Get learning statistics
    const [stats] = await db.execute(
      `SELECT 
        COUNT(DISTINCT e.course_id) as total_courses,
        COUNT(DISTINCT CASE WHEN e.completed_at IS NOT NULL THEN e.course_id END) as completed_courses,
        SUM(TIME_TO_SEC(TIMEDIFF(e.completed_at, e.enrolled_at))) as total_learning_time_seconds,
        AVG(e.progress_percentage) as average_progress
       FROM enrollments e
       WHERE e.user_id = ?`,
      [userId]
    );

    // Get recent activity
    const [recentActivity] = await db.execute(
      `SELECT p.*, l.title as lesson_title, c.title as course_title, c.id as course_id
       FROM progress p
       JOIN lessons l ON p.lesson_id = l.id
       JOIN courses c ON p.course_id = c.id
       WHERE p.user_id = ?
       ORDER BY p.updated_at DESC
       LIMIT 10`,
      [userId]
    );

    res.json({
      enrollments,
      statistics: stats[0],
      recentActivity
    });
  } catch (error) {
    handleErrors(res, error);
  }
});

// Get instructor dashboard
app.get('/api/instructor/dashboard', authenticateToken, requireRole(['instructor', 'admin']), async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get instructor courses
    const [courses] = await db.execute(
      `SELECT c.*, 
              COUNT(DISTINCT e.id) as total_enrollments,
              AVG(r.rating) as average_rating,
              SUM(CASE WHEN e.completed_at IS NOT NULL THEN 1 ELSE 0 END) as completed_enrollments
       FROM courses c
       LEFT JOIN enrollments e ON c.id = e.course_id
       LEFT JOIN reviews r ON c.id = r.course_id
       WHERE c.instructor_id = ?
       GROUP BY c.id
       ORDER BY c.created_at DESC`,
      [userId]
    );

    // Get revenue stats (if payment is implemented)
    const [revenueStats] = await db.execute(
      `SELECT 
        COUNT(DISTINCT e.id) as total_students,
        SUM(c.price) as total_revenue,
        AVG(c.price) as average_course_price
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       WHERE c.instructor_id = ?`,
      [userId]
    );

    // Get student progress overview
    const [studentProgress] = await db.execute(
      `SELECT 
        c.title as course_title,
        COUNT(DISTINCT e.user_id) as total_students,
        AVG(e.progress_percentage) as average_progress,
        COUNT(DISTINCT CASE WHEN e.completed_at IS NOT NULL THEN e.user_id END) as completed_students
       FROM courses c
       LEFT JOIN enrollments e ON c.id = e.course_id
       WHERE c.instructor_id = ?
       GROUP BY c.id`,
      [userId]
    );

    res.json({
      courses,
      revenue: revenueStats[0],
      studentProgress
    });
  } catch (error) {
    handleErrors(res, error);
  }
});

// FILE UPLOAD ENDPOINT

app.post('/api/upload', authenticateToken, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  res.json({
    message: 'File uploaded successfully',
    fileUrl: `/uploads/${req.file.filename}`,
    filename: req.file.filename
  });
});

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// HEALTH CHECK
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large' });
    }
  }
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
});


// Get courses by instructor
app.get('/api/instructor/courses', authenticateToken, requireRole(['instructor', 'admin']), async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    let query = `
      SELECT c.*, 
             COUNT(DISTINCT e.id) as total_enrollments,
             AVG(r.rating) as average_rating
      FROM courses c
      LEFT JOIN enrollments e ON c.id = e.course_id
      LEFT JOIN reviews r ON c.id = r.course_id
      WHERE c.instructor_id = ?
    `;
    
    const queryParams = [req.user.userId];

    if (status === 'published') {
      query += ' AND c.is_published = TRUE';
    } else if (status === 'draft') {
      query += ' AND c.is_published = FALSE';
    }

    query += ' GROUP BY c.id ORDER BY c.created_at DESC LIMIT ? OFFSET ?';
    const offset = (page - 1) * limit;
    queryParams.push(parseInt(limit), offset);

    const [courses] = await db.execute(query, queryParams);

    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM courses WHERE instructor_id = ?';
    const countParams = [req.user.userId];
    
    if (status === 'published') {
      countQuery += ' AND is_published = TRUE';
    } else if (status === 'draft') {
      countQuery += ' AND is_published = FALSE';
    }

    const [countResult] = await db.execute(countQuery, countParams);
    const total = countResult[0].total;

    res.json({
      courses,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    handleErrors(res, error);
  }
});

// Get instructor analytics
app.get('/api/instructor/analytics', authenticateToken, requireRole(['instructor', 'admin']), async (req, res) => {
  try {
    const userId = req.user.userId;

    const [analytics] = await db.execute(
      `SELECT 
        COUNT(DISTINCT c.id) as total_courses,
        COUNT(DISTINCT e.id) as total_enrollments,
        SUM(CASE WHEN e.completed_at IS NOT NULL THEN 1 ELSE 0 END) as completed_enrollments,
        SUM(c.price) as total_revenue,
        AVG(r.rating) as average_rating
       FROM courses c
       LEFT JOIN enrollments e ON c.id = e.course_id
       LEFT JOIN reviews r ON c.id = r.course_id
       WHERE c.instructor_id = ?`,
      [userId]
    );

    // Get recent enrollments
    const [recentEnrollments] = await db.execute(
      `SELECT e.*, c.title as course_title, u.first_name, u.last_name
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       JOIN users u ON e.user_id = u.id
       WHERE c.instructor_id = ?
       ORDER BY e.enrolled_at DESC
       LIMIT 5`,
      [userId]
    );

    // Get top courses
    const [topCourses] = await db.execute(
      `SELECT c.*, COUNT(e.id) as enrollment_count
       FROM courses c
       LEFT JOIN enrollments e ON c.id = e.course_id
       WHERE c.instructor_id = ?
       GROUP BY c.id
       ORDER BY enrollment_count DESC
       LIMIT 5`,
      [userId]
    );

    res.json({
      analytics: analytics[0],
      recentEnrollments,
      topCourses
    });
  } catch (error) {
    handleErrors(res, error);
  }
});
// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Initialize database and start server
const startServer = async () => {
  await initializeDatabase();
  
  app.listen(PORT, () => {
    console.log(`🚜 AgriLearn Backend running on port ${PORT}`);
    console.log(`📚 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
  });
};

startServer().catch(console.error);