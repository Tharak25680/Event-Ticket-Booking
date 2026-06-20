require('dotenv').config();
const mysql = require('mysql2/promise');

const DB_NAME = process.env.DB_NAME;

// 1. Create and export the pool synchronously so index.js can require it immediately
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 2. Initialize DB and Tables asynchronously
const initDB = async () => {
  try {
    // Connect without DB selected to create the DB if it doesn't exist
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    });
    
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${DB_NAME}`);
    console.log(`Database '${DB_NAME}' checked/created successfully.`);
    await connection.end();

    // Users Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        username VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        phone VARCHAR(20) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Users table checked/created.');

    // Events Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS events (
        id VARCHAR(50) PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        type VARCHAR(50) NOT NULL,
        date VARCHAR(100) NOT NULL,
        time VARCHAR(100) NOT NULL,
        location VARCHAR(255) NOT NULL,
        price INT NOT NULL,
        total_seats INT NOT NULL DEFAULT 100,
        description TEXT,
        image VARCHAR(555),
        organizer VARCHAR(255)
      )
    `);
    console.log('Events table checked/created.');

    // Insert initial events if table is empty
    const [rows] = await pool.query('SELECT COUNT(*) as count FROM events');
    if (rows[0].count === 0) {
      const eventsData = [
        ['e1', 'TechXcelerate 2026', 'tech', 'Oct 15, 2026', '10:00 AM - 5:00 PM', 'Main Auditorium, Block C', 500, 'The annual department technical festival featuring coding competitions, hackathons, and guest lectures from industry leaders. Join us for a day of innovation and learning!', 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80', 'Computer Science Dept'],
        ['e2', 'AI & Future Workshop', 'workshop', 'Nov 02, 2026', '02:00 PM - 04:30 PM', 'Lab 402, IT Block', 250, 'A hands-on workshop on generative AI, neural networks, and their future applications. Laptops are mandatory.', 'https://images.unsplash.com/photo-1591453006520-1a7bd8b2bd43?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80', 'AI Club'],
        ['e3', 'Cybersecurity Seminar', 'seminar', 'Nov 18, 2026', '11:00 AM - 01:00 PM', 'Seminar Hall 2', 0, 'An insightful seminar focusing on modern cybersecurity threats and defense mechanisms by guest speaker Dr. Alan Turing.', 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80', 'IT Dept'],
        ['e4', 'Annual Cultural Fest', 'cultural', 'Dec 05, 2026', '05:00 PM - 10:00 PM', 'Open Grounds', 800, 'Our department\'s annual cultural night featuring music, dance, drama, and a spectacular DJ night.', 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80', 'Cultural Committee'],
        ['e5', 'Cloud Computing Symposium', 'seminar', 'Jan 10, 2027', '09:00 AM - 01:00 PM', 'Conference Room A', 150, 'Explore the latest trends in Cloud Computing, AWS, Azure, and Google Cloud with certified experts from the industry.', 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80', 'Tech Alliance'],
        ['e6', 'Robotics Showcase', 'tech', 'Feb 22, 2027', '10:00 AM - 04:00 PM', 'Engineering Lab 3', 300, 'An exhibition of the latest robotics projects built by students, including drone racing and robot wars.', 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80', 'Robotics Club'],
        ['e7', 'React.js Bootcamp', 'workshop', 'Mar 05, 2027', '09:30 AM - 05:30 PM', 'Computer Lab 1', 400, 'A full-day intensive bootcamp covering React fundamentals, hooks, and modern web development practices.', 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80', 'Web Dev Society']
      ];
      
      await pool.query('INSERT INTO events (id, title, type, date, time, location, price, description, image, organizer) VALUES ?', [eventsData]);
      console.log('Inserted initial mock events.');
    }

    // Bookings Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id VARCHAR(50) PRIMARY KEY,
        user_id INT NOT NULL,
        event_id VARCHAR(50) NOT NULL,
        event_title VARCHAR(255) NOT NULL,
        event_date VARCHAR(100) NOT NULL,
        ticket_count INT NOT NULL,
        attendee_names TEXT,
        total_amount INT NOT NULL,
        status VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
      )
    `);
    console.log('Bookings table checked/created.');

    // Admins Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        username VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        phone VARCHAR(20) NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('Admins table checked/created.');

    const [adminRows] = await pool.query('SELECT COUNT(*) as count FROM admins');
    if (adminRows[0].count === 0) {
      await pool.query('INSERT INTO admins (name, username, email, phone, password) VALUES (?, ?, ?, ?, ?)', ['Super Admin', 'admin', 'admin@dept.edu', '0000000000', 'admin123']);
      console.log('Inserted default admin.');
    }

  } catch (error) {
    console.error('Error setting up DB tables:', error);
  }
};

initDB();

module.exports = pool;
