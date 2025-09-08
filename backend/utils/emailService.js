import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendOTP = async (email, otp) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Email Verification OTP',
    html: `
      <h2>Email Verification</h2>
      <p>Your OTP for email verification is: <strong>${otp}</strong></p>
      <p>This OTP will expire in 10 minutes.</p>
    `
  };

  await transporter.sendMail(mailOptions);
};

const sendReminderEmail = async (email, incompleteTasks, timeOfDay) => {
  const formatDuration = (duration) => {
    const match = duration.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
    if (!match) return '0:00';
    const hours = parseInt(match[1] || 0);
    const minutes = parseInt(match[2] || 0);
    const seconds = parseInt(match[3] || 0);
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const greeting = timeOfDay === 'morning' ? 'Good Morning!' : timeOfDay === 'evening' ? 'Good Evening!' : 'Hello!';
  const message = timeOfDay === 'morning' 
    ? 'Start your day with some learning! Here are your pending videos:'
    : timeOfDay === 'evening'
    ? 'Time to wrap up your learning goals! Here are your pending videos:'
    : 'Here are your pending learning videos:';

  const tasksList = incompleteTasks.map(task => `
    <tr style="border-bottom: 1px solid #eee;">
      <td style="padding: 12px; border-right: 1px solid #eee;">
        <img src="${task.thumbnail?.default?.url || ''}" alt="${task.title}" style="width: 60px; height: 45px; object-fit: cover; border-radius: 4px;">
      </td>
      <td style="padding: 12px; border-right: 1px solid #eee;">
        <strong>${task.title}</strong><br>
        <small style="color: #666;">Duration: ${formatDuration(task.duration)}</small>
      </td>
      <td style="padding: 12px; border-right: 1px solid #eee; text-align: center;">
        <div style="background: #f0f0f0; border-radius: 10px; height: 8px; overflow: hidden;">
          <div style="background: ${task.complete === 0 ? '#ccc' : task.complete < 50 ? '#ff6b6b' : task.complete < 100 ? '#ffa726' : '#4caf50'}; height: 100%; width: ${task.complete}%;"></div>
        </div>
        <small>${task.complete}%</small>
      </td>
      <td style="padding: 12px; text-align: center;">
        <span style="background: ${task.priority === 'high' ? '#ffebee' : task.priority === 'medium' ? '#fff3e0' : '#e8f5e8'}; color: ${task.priority === 'high' ? '#c62828' : task.priority === 'medium' ? '#ef6c00' : '#2e7d32'}; padding: 4px 8px; border-radius: 12px; font-size: 12px; text-transform: capitalize;">
          ${task.priority}
        </span>
      </td>
    </tr>
  `).join('');

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: `${greeting} Your Learning Reminder - ${incompleteTasks.length} Videos Pending`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
        <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <h1 style="color: #333; text-align: center; margin-bottom: 10px;">${greeting}</h1>
          <p style="color: #666; text-align: center; margin-bottom: 30px;">${message}</p>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="color: #333; margin: 0 0 15px 0;">📊 Your Progress Summary</h3>
            <p style="margin: 5px 0; color: #666;">📹 Total Videos: <strong>${incompleteTasks.length}</strong></p>
            <p style="margin: 5px 0; color: #666;">⏱️ Average Progress: <strong>${Math.round(incompleteTasks.reduce((acc, task) => acc + task.complete, 0) / incompleteTasks.length)}%</strong></p>
          </div>

          <table style="width: 100%; border-collapse: collapse; margin: 20px 0; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            <thead>
              <tr style="background: #4f46e5; color: white;">
                <th style="padding: 12px; text-align: left;">Thumbnail</th>
                <th style="padding: 12px; text-align: left;">Video</th>
                <th style="padding: 12px; text-align: center;">Progress</th>
                <th style="padding: 12px; text-align: center;">Priority</th>
              </tr>
            </thead>
            <tbody>
              ${tasksList}
            </tbody>
          </table>

          <div style="text-align: center; margin-top: 30px;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}" style="background: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;">Continue Learning 🚀</a>
          </div>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; text-align: center;">
            <p style="color: #999; font-size: 12px; margin: 0;">Keep up the great work! Every video completed is a step towards your learning goals.</p>
          </div>
        </div>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

export { sendOTP, sendReminderEmail };