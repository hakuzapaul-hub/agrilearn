const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function seedDatabase() {
  let connection;
  
  try {
    // Database configuration - UPDATE THESE WITH YOUR CREDENTIALS
    const dbConfig = {
      host: 'localhost',
      user: 'root',           // Change if different
      password: '',           // Add your MySQL password
      database: 'agrilearn'   // Make sure this database exists
    };

    console.log('🔗 Connecting to database...');
    connection = await mysql.createConnection(dbConfig);
    
    const password = 'kigali12';
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    console.log('🔑 Password hashed successfully');
    console.log('📝 Starting database seeding...');

    // Clear existing demo data
    console.log('🗑️  Clearing existing demo data...');
    await connection.execute('DELETE FROM Progress WHERE user_id IN (SELECT id FROM Users WHERE email LIKE "%@agrilearn.com")');
    await connection.execute('DELETE FROM Reviews WHERE user_id IN (SELECT id FROM Users WHERE email LIKE "%@agrilearn.com")');
    await connection.execute('DELETE FROM Enrollments WHERE user_id IN (SELECT id FROM Users WHERE email LIKE "%@agrilearn.com")');
    await connection.execute('DELETE FROM Lessons WHERE course_id IN (SELECT id FROM Courses WHERE instructor_id IN (SELECT id FROM Users WHERE email LIKE "%@agrilearn.com"))');
    await connection.execute('DELETE FROM Courses WHERE instructor_id IN (SELECT id FROM Users WHERE email LIKE "%@agrilearn.com")');
    await connection.execute('DELETE FROM Resources WHERE author_id IN (SELECT id FROM Users WHERE email LIKE "%@agrilearn.com")');
    await connection.execute('DELETE FROM Users WHERE email LIKE "%@agrilearn.com"');

    // Insert Users
    console.log('👥 Inserting users...');
    const [userResult] = await connection.execute(`
      INSERT INTO Users (email, password_hash, first_name, last_name, role, profile_image, bio, specialization, experience_years, created_at) VALUES
      ('admin@agrilearn.com', ?, 'Admin', 'User', 'admin', NULL, 'Platform administrator with full system access', NULL, NULL, NOW()),
      ('dr.smith@agrilearn.com', ?, 'John', 'Smith', 'instructor', NULL, 'PhD in Agricultural Science with 15 years of experience', 'Crop Management', 15, NOW()),
      ('sarah.jones@agrilearn.com', ?, 'Sarah', 'Jones', 'instructor', NULL, 'Organic farming expert and sustainable agriculture advocate', 'Organic Farming', 12, NOW()),
      ('michael.chen@agrilearn.com', ?, 'Michael', 'Chen', 'instructor', NULL, 'Agricultural technology specialist', 'Agricultural Technology', 8, NOW()),
      ('student@agrilearn.com', ?, 'Demo', 'Student', 'student', NULL, 'Agriculture student passionate about modern farming techniques', NULL, NULL, NOW())
    `, [hashedPassword, hashedPassword, hashedPassword, hashedPassword, hashedPassword]);

    // Get the inserted user IDs
    const [users] = await connection.execute('SELECT id, email FROM Users WHERE email LIKE "%@agrilearn.com" ORDER BY id');
    const userMap = {};
    users.forEach(user => {
      userMap[user.email] = user.id;
    });

    console.log('✅ Users inserted:', users.length);

    // Insert Courses
    console.log('📚 Inserting courses...');
    const [courseResult] = await connection.execute(`
      INSERT INTO Courses (title, description, short_description, instructor_id, price, thumbnail_url, duration_hours, difficulty_level, category, is_published, average_rating, total_enrollments, created_at) VALUES
      ('Modern Crop Management', 'Learn advanced techniques for maximizing crop yield', 'Master modern crop management techniques', ?, 49.99, NULL, 8, 'intermediate', 'Crop Production', TRUE, 4.5, 25, NOW()),
      ('Organic Farming Fundamentals', 'Complete guide to starting organic farm', 'Start your organic farming journey', ?, 39.99, NULL, 6, 'beginner', 'Organic Farming', TRUE, 4.7, 18, NOW()),
      ('Precision Agriculture Technology', 'Explore latest technologies in precision farming', 'Harness technology for efficient farm management', ?, 59.99, NULL, 10, 'advanced', 'Agricultural Technology', TRUE, 4.8, 12, NOW())
    `, [userMap['dr.smith@agrilearn.com'], userMap['sarah.jones@agrilearn.com'], userMap['michael.chen@agrilearn.com']]);

    // Get course IDs
    const [courses] = await connection.execute('SELECT id, title FROM Courses ORDER BY id');
    const courseMap = {};
    courses.forEach(course => {
      courseMap[course.title] = course.id;
    });

    console.log('✅ Courses inserted:', courses.length);

    // Insert Lessons
    console.log('📖 Inserting lessons...');
    await connection.execute(`
      INSERT INTO Lessons (course_id, title, description, content_type, content_url, duration_minutes, display_order, is_preview, created_at) VALUES
      (?, 'Introduction to Modern Crop Management', 'Overview of modern farming techniques', 'video', NULL, 30, 1, TRUE, NOW()),
      (?, 'Soil Analysis and Preparation', 'Learn soil analysis techniques', 'article', NULL, 45, 2, FALSE, NOW()),
      (?, 'Introduction to Organic Farming', 'Principles of organic farming', 'video', NULL, 25, 1, TRUE, NOW()),
      (?, 'Soil Health in Organic Systems', 'Building healthy soil naturally', 'article', NULL, 40, 2, FALSE, NOW())
    `, [
      courseMap['Modern Crop Management'],
      courseMap['Modern Crop Management'], 
      courseMap['Organic Farming Fundamentals'],
      courseMap['Organic Farming Fundamentals']
    ]);

    // Insert Enrollments
    console.log('🎓 Inserting enrollments...');
    await connection.execute(`
      INSERT INTO Enrollments (user_id, course_id, enrolled_at, progress_percentage, last_accessed) VALUES
      (?, ?, NOW(), 60.0, NOW()),
      (?, ?, NOW(), 100.0, NOW()),
      (?, ?, NOW(), 25.0, NOW())
    `, [
      userMap['student@agrilearn.com'], courseMap['Modern Crop Management'],
      userMap['student@agrilearn.com'], courseMap['Organic Farming Fundamentals'], 
      userMap['student@agrilearn.com'], courseMap['Precision Agriculture Technology']
    ]);

    // Insert Progress
    console.log('📊 Inserting progress records...');
    const [lessons] = await connection.execute('SELECT id, course_id FROM Lessons ORDER BY id');
    
    await connection.execute(`
      INSERT INTO Progress (user_id, lesson_id, course_id, is_completed, watched_duration, total_duration, last_position, completed_at) VALUES
      (?, ?, ?, TRUE, 1800, 1800, 100.0, NOW()),
      (?, ?, ?, TRUE, 2700, 2700, 100.0, NOW()),
      (?, ?, ?, FALSE, 1200, 2400, 50.0, NULL)
    `, [
      userMap['student@agrilearn.com'], lessons[0].id, lessons[0].course_id,
      userMap['student@agrilearn.com'], lessons[1].id, lessons[1].course_id,
      userMap['student@agrilearn.com'], lessons[2].id, lessons[2].course_id
    ]);

    // Insert Reviews
    console.log('⭐ Inserting reviews...');
    await connection.execute(`
      INSERT INTO Reviews (user_id, course_id, rating, comment, is_approved, created_at) VALUES
      (?, ?, 5, 'Excellent course! Very practical and well-structured.', TRUE, NOW()),
      (?, ?, 4, 'Great introduction to organic farming.', TRUE, NOW())
    `, [
      userMap['student@agrilearn.com'], courseMap['Modern Crop Management'],
      userMap['student@agrilearn.com'], courseMap['Organic Farming Fundamentals']
    ]);

    // Insert Resources
    console.log('📎 Inserting resources...');
    await connection.execute(`
      INSERT INTO Resources (title, description, resource_type, file_url, external_url, category, author_id, download_count, view_count, is_featured, is_free, created_at) VALUES
      ('Organic Farming Guide', 'Complete guide to organic farming', 'guide', NULL, 'https://example.com/organic-guide', 'Organic Farming', ?, 150, 300, TRUE, TRUE, NOW()),
      ('Soil Testing Methods', 'Step-by-step soil testing guide', 'article', NULL, NULL, 'Soil Management', ?, 89, 200, FALSE, TRUE, NOW())
    `, [userMap['sarah.jones@agrilearn.com'], userMap['dr.smith@agrilearn.com']]);

    console.log('\n🎉 DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('=========================================');
    console.log('📋 DEMO ACCOUNTS CREATED:');
    console.log('=========================================');
    console.log('👑 Admin:');
    console.log('   Email: admin@agrilearn.com');
    console.log('   Password: kigali12');
    console.log('\n👨‍🏫 Instructors:');
    console.log('   Email: dr.smith@agrilearn.com');
    console.log('   Email: sarah.jones@agrilearn.com'); 
    console.log('   Email: michael.chen@agrilearn.com');
    console.log('   Password for all: kigali12');
    console.log('\n🎓 Student:');
    console.log('   Email: student@agrilearn.com');
    console.log('   Password: kigali12');
    console.log('\n✅ You can now login with any account above!');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    if (connection) {
      await connection.end();
      console.log('\n🔒 Database connection closed');
    }
  }
}

// Install required packages first:
console.log('📦 Make sure you have installed:');
console.log('   npm install mysql2 bcryptjs');
console.log('\n🚀 Starting database seeding...\n');

seedDatabase();