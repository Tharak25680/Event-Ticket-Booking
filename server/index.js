require('dotenv').config();
const express = require('express');
const cors = require('cors');

// This will also trigger the DB connection and table creation
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Users API
app.post('/api/register', async (req, res) => {
  const { name, username, email, phone, password } = req.body;
  try {
    const [existing] = await db.query('SELECT * FROM users WHERE email = ? OR phone = ? OR username = ?', [email, phone, username]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'User with this email, phone, or username already exists' });
    }
    
    const [result] = await db.query(
      'INSERT INTO users (name, username, email, phone, password) VALUES (?, ?, ?, ?, ?)',
      [name, username, email, phone, password]
    );
    
    const [newUser] = await db.query('SELECT * FROM users WHERE id = ?', [result.insertId]);
    const user = { ...newUser[0] };
    delete user.password;
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error creating user', error: error.message });
  }
});

app.post('/api/login', async (req, res) => {
  const { identifier, password } = req.body;
  try {
    const [users] = await db.query(
      'SELECT * FROM users WHERE (email = ? OR phone = ? OR username = ?) AND password = ?',
      [identifier, identifier, identifier, password]
    );
    
    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    const user = { ...users[0] };
    delete user.password;
    res.json(user);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Error logging in', error: error.message });
  }
});

// Events API
app.get('/api/events', async (req, res) => {
  try {
    const [events] = await db.query(`
      SELECT 
        events.*, 
        COALESCE(SUM(bookings.ticket_count), 0) AS filled_seats
      FROM events
      LEFT JOIN bookings ON events.id = bookings.event_id AND bookings.status != 'Cancelled'
      GROUP BY events.id
    `);
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching events', error: error.message });
  }
});

// Admin API - Register
app.post('/api/admin/register', async (req, res) => {
  const { name, username, email, phone, password } = req.body;
  try {
    const [existing] = await db.query('SELECT * FROM admins WHERE username = ? OR email = ?', [username, email]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Admin username or email already exists' });
    }
    
    const [result] = await db.query(
      'INSERT INTO admins (name, username, email, phone, password) VALUES (?, ?, ?, ?, ?)',
      [name, username, email, phone, password]
    );
    
    const [newAdmin] = await db.query('SELECT * FROM admins WHERE id = ?', [result.insertId]);
    const admin = { ...newAdmin[0] };
    delete admin.password;
    res.status(201).json(admin);
  } catch (error) {
    console.error('Admin Register error:', error);
    res.status(500).json({ message: 'Error registering admin', error: error.message });
  }
});

// Admin API - Login
app.post('/api/admin/login', async (req, res) => {
  const { identifier, password } = req.body;
  try {
    const [admins] = await db.query(
      'SELECT * FROM admins WHERE (email = ? OR phone = ? OR username = ?) AND password = ?', 
      [identifier, identifier, identifier, password]
    );
    if (admins.length === 0) {
      return res.status(401).json({ message: 'Invalid admin credentials' });
    }
    // Return admin details (omit password)
    const admin = { ...admins[0] };
    delete admin.password;
    res.json(admin);
  } catch (error) {
    res.status(500).json({ message: 'Error logging in admin', error: error.message });
  }
});

// Admin API - Create Event
app.post('/api/events', async (req, res) => {
  const { id, title, type, date, time, location, price, totalSeats, description, image, organizer } = req.body;
  try {
    const seats = totalSeats !== undefined ? totalSeats : 100;
    await db.query(
      'INSERT INTO events (id, title, type, date, time, location, price, total_seats, description, image, organizer) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, title, type, date, time, location, price, seats, description, image, organizer]
    );
    res.status(201).json({ message: 'Event created successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error creating event', error: error.message });
  }
});

// Admin API - Update Event
app.put('/api/events/:id', async (req, res) => {
  const { title, type, date, time, location, price, totalSeats, description, image, organizer } = req.body;
  try {
    const seats = totalSeats !== undefined ? totalSeats : 100;
    await db.query(
      'UPDATE events SET title=?, type=?, date=?, time=?, location=?, price=?, total_seats=?, description=?, image=?, organizer=? WHERE id=?',
      [title, type, date, time, location, price, seats, description, image, organizer, req.params.id]
    );
    res.json({ message: 'Event updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating event', error: error.message });
  }
});

// Admin API - Delete Event
app.delete('/api/events/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM events WHERE id = ?', [req.params.id]);
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ message: 'Error deleting event', error: error.message });
  }
});

// Admin API - Get All Bookings
app.get('/api/admin/bookings', async (req, res) => {
  try {
    const [bookings] = await db.query('SELECT bookings.*, users.name as user_name, users.email as user_email FROM bookings JOIN users ON bookings.user_id = users.id ORDER BY created_at DESC');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching all bookings', error: error.message });
  }
});

// Bookings API
app.get('/api/bookings/:userId', async (req, res) => {
  try {
    const [bookings] = await db.query('SELECT * FROM bookings WHERE user_id = ? ORDER BY created_at DESC', [req.params.userId]);
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching bookings', error: error.message });
  }
});

const nodemailer = require('nodemailer');

app.post('/api/bookings', async (req, res) => {
  const { id, userId, eventId, eventTitle, eventDate, ticketCount, attendeeNames, totalAmount, status } = req.body;
  try {
    const attendeeNamesStr = attendeeNames ? JSON.stringify(attendeeNames) : null;
    await db.query(
      'INSERT INTO bookings (id, user_id, event_id, event_title, event_date, ticket_count, attendee_names, total_amount, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, userId, eventId, eventTitle, eventDate, ticketCount, attendeeNamesStr, totalAmount, status]
    );

    // Fetch user details and admin details for email
    const [users] = await db.query('SELECT name, email, phone FROM users WHERE id = ?', [userId]);
    const [admins] = await db.query('SELECT email FROM admins LIMIT 1');
    
    if (users.length > 0) {
      const user = users[0];
      const adminEmail = 'ktakamasani@gmail.com';
      
      // Use Ethereal email for testing, or a default service if configured
      // We will create a test account on the fly if SMTP is not provided
      let transporter;
      if (process.env.SMTP_HOST && process.env.SMTP_USER) {
        const config = {
          host: process.env.SMTP_HOST,
          port: process.env.SMTP_PORT || 587,
          secure: process.env.SMTP_PORT == 465,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
          }
        };
        
        // Optimize for Gmail
        if (process.env.SMTP_HOST.includes('gmail.com')) {
          delete config.host;
          delete config.port;
          delete config.secure;
          config.service = 'gmail';
        }
        
        transporter = nodemailer.createTransport(config);
      } else {
        const testAccount = await nodemailer.createTestAccount();
        transporter = nodemailer.createTransport({
          host: "smtp.ethereal.email",
          port: 587,
          secure: false,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass,
          },
        });
      }
      
      let namesListHTML = '';
      if (attendeeNames && attendeeNames.length > 0) {
        namesListHTML = `<h3>Attendees:</h3><ul>${attendeeNames.map(name => `<li>${name}</li>`).join('')}</ul>`;
      }

      const info = await transporter.sendMail({
        from: '"Event Booking System" <no-reply@eventbooking.com>',
        to: adminEmail,
        subject: `New Booking Confirmed: ${eventTitle}`,
        html: `
          <h2>New Booking Alert</h2>
          <p>A new booking has been confirmed for <strong>${eventTitle}</strong>.</p>
          <p><strong>Date:</strong> ${eventDate}</p>
          <p><strong>Tickets:</strong> ${ticketCount}</p>
          <p><strong>Total Amount:</strong> ₹${totalAmount}</p>
          <hr/>
          <h3>User Details:</h3>
          <p><strong>Name:</strong> ${user.name}</p>
          <p><strong>Email:</strong> ${user.email}</p>
          <p><strong>Phone:</strong> ${user.phone}</p>
          ${namesListHTML}
        `
      });
      console.log('Admin notification email sent: %s', info.messageId);
      
      const userInfo = await transporter.sendMail({
        from: '"Event Booking System" <no-reply@eventbooking.com>',
        to: user.email,
        subject: `Your Ticket Confirmation: ${eventTitle}`,
        html: `
          <h2>Booking Confirmation</h2>
          <p>Hi ${user.name}, your booking has been confirmed!</p>
          <p><strong>Event:</strong> ${eventTitle}</p>
          <p><strong>Date:</strong> ${eventDate}</p>
          <p><strong>Tickets:</strong> ${ticketCount}</p>
          <p><strong>Total Amount:</strong> ₹${totalAmount}</p>
          <hr/>
          ${namesListHTML}
          <p>Thank you for booking with us!</p>
        `
      });
      console.log('User notification email sent: %s', userInfo.messageId);

      if (!process.env.SMTP_HOST) {
        console.log('Admin Preview URL: %s', nodemailer.getTestMessageUrl(info));
        console.log('User Preview URL: %s', nodemailer.getTestMessageUrl(userInfo));
      }
    }

    res.status(201).json({ message: 'Booking created successfully' });
  } catch (error) {
    console.error('Booking Error:', error);
    res.status(500).json({ message: 'Error creating booking', error: error.message });
  }
});

app.delete('/api/bookings/:bookingId', async (req, res) => {
  try {
    await db.query('DELETE FROM bookings WHERE id = ?', [req.params.bookingId]);
    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error cancelling booking', error: error.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
