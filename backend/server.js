import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import cron from 'node-cron';
import User from './models/User.js';
import Task from './models/Task.js';
import { isValidEmailDomain } from './utils/emailValidator.js';
import { sendOTP, sendReminderEmail } from './utils/emailService.js';


dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI);

// Generate OTP
const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// Auth middleware
const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: 'No token provided' });
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Signup Route
app.post('/api/signup', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (process.env.NODE_ENV !== 'development' && !isValidEmailDomain(email)) {
      return res.status(400).json({ message: 'Please use a valid email from major providers (Gmail, Hotmail, Outlook, etc.)' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    const user = new User({
      email,
      password,
      otp,
      otpExpires
    });

    await user.save();
    await sendOTP(email, otp);

    res.status(201).json({ message: 'User created. Please verify your email with the OTP sent.' });
  } catch (error) {
      console.log(error)
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Verify OTP Route
app.post('/api/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'User not found' });
    }

    if (user.otp !== otp || user.otpExpires < new Date()) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    res.json({ message: 'Email verified successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Signin Route
app.post('/api/signin', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'NO User found with this email. Please Signup first' });
    }

    if (!user.isVerified) {
      return res.status(400).json({ message: 'Your email is not verified.Please verify your email first' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Password did not match' });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({ 
      message: 'Login successful',
      token,
      user: { id: user._id, email: user.email }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Task Routes

// 1. Create task
app.post('/api/tasks', auth, async (req, res) => {
  try {
    console.log('Task data:', req.body);
    const task = new Task({ ...req.body });
    await task.save();
    
    await User.findByIdAndUpdate(req.userId, { $push: { tasks: task._id } });
    
    res.status(201).json(task);
  } catch (error) {
    console.log('Task creation error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// 2. Delete task
app.delete('/api/tasks/:taskId', auth, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ id: req.params.taskId });
    if (task) {
      await User.findByIdAndUpdate(req.userId, { $pull: { tasks: task._id } });
    }
    
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.log('Delete error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// 3. Get all tasks
app.get('/api/tasks', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate('tasks');
    res.json(user.tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// 4. Update priority
app.patch('/api/tasks/:taskId/priority', auth, async (req, res) => {
  try {
    const { priority } = req.body;
    const task = await Task.findOne({ id: req.params.taskId });
    task.priority = priority;
    await task.save();
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// 5. Update watch time
app.patch('/api/tasks/:taskId/watchtime', auth, async (req, res) => {
  try {
    const { watchTime } = req.body;
    const task = await Task.findOne({ id: req.params.taskId });
    task.watchedTime = watchTime;
    await task.save();
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Notification settings routes
app.post('/api/notification-settings', auth, async (req, res) => {
  try {
    const { email, morningTime, eveningTime, enabled } = req.body;
    
    await User.findByIdAndUpdate(req.userId, {
      notificationSettings: {
        email,
        morningTime,
        eveningTime,
        enabled
      }
    });
    
    res.json({ message: 'Notification settings updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

app.get('/api/notification-settings', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    res.json(user.notificationSettings || {
      email: user.email,
      morningTime: '09:00',
      eveningTime: '18:00',
      enabled: true
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Send test notification
app.post('/api/test-notification', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate('tasks');
    const incompleteTasks = user.tasks.filter(task => task.complete < 100);
    
    await sendReminderEmail(user.email, incompleteTasks, 'test');
    res.json({ message: 'Test notification sent successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Schedule daily reminders
cron.schedule('0 9 * * *', async () => {
  console.log('Sending morning reminders...');
  await sendDailyReminders('morning');
});

cron.schedule('0 18 * * *', async () => {
  console.log('Sending evening reminders...');
  await sendDailyReminders('evening');
});

const sendDailyReminders = async (timeOfDay) => {
  try {
    const users = await User.find({ 
      'notificationSettings.enabled': true 
    }).populate('tasks');
    
    for (const user of users) {
      const incompleteTasks = user.tasks.filter(task => task.complete < 100);
      
      if (incompleteTasks.length > 0) {
        await sendReminderEmail(user.email, incompleteTasks, timeOfDay);
      }
    }
  } catch (error) {
    console.error('Error sending daily reminders:', error);
  }
};

// Global error middleware
app.use((err, req, res, next) => {
  console.log(err);
  res.status(500).json({ message: 'Server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});