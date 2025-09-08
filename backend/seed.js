import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Task from './models/Task.js';
import User from './models/User.js';

dotenv.config();

const seedData = [
    {
        id: "J_r6hBo9lO4_1",
        title: "Responsive Web Development Complete Guide for Beginners (Project Included)",
        thumbnail: {
            default: "https://i.ytimg.com/vi/J_r6hBo9lO4/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCDFV3cDnCucIawzYHqJaBeG2m6Ew",
            high: "https://i.ytimg.com/vi/J_r6hBo9lO4/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCDFV3cDnCucIawzYHqJaBeG2m6Ew"
        },
        duration: "PT3H22M4S",
        priority: "low",
        complete: 0
    },
    {
        id: "J_r6hBo9lO4_2",
        title: "Responsive Web Development Complete Guide for Beginners (Project Included)",
        thumbnail: {
            default: "https://i.ytimg.com/vi/J_r6hBo9lO4/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCDFV3cDnCucIawzYHqJaBeG2m6Ew",
            high: "https://i.ytimg.com/vi/J_r6hBo9lO4/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCDFV3cDnCucIawzYHqJaBeG2m6Ew"
        },
        duration: "PT3H22M4S",
        priority: "low",
        complete: 0
    },
    {
        id: "ag88uBTXUGg_1",
        title: "Responsive Web Development Complete Guide for Beginners (Project Included)",
        thumbnail: {
            default: "https://i.ytimg.com/vi/ag88uBTXUGg/hq720.jpg?sqp=-oaymwEnCNAFEJQDSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCaFUxWVX9Ly8yawyjNZuTMFVB0YA",
            high: "https://i.ytimg.com/vi/ag88uBTXUGg/hq720.jpg?sqp=-oaymwEnCNAFEJQDSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCaFUxWVX9Ly8yawyjNZuTMFVB0YA"
        },
        duration: "PT3H22M4S",
        priority: "low",
        complete: 0
    },
    {
        id: "J_r6hBo9lO4_3",
        title: "Responsive Web Development Complete Guide for Beginners (Project Included)",
        thumbnail: {
            default: "https://i.ytimg.com/vi/J_r6hBo9lO4/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCDFV3cDnCucIawzYHqJaBeG2m6Ew",
            high: "https://i.ytimg.com/vi/J_r6hBo9lO4/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCDFV3cDnCucIawzYHqJaBeG2m6Ew"
        },
        duration: "PT3H22M4S",
        priority: "low",
        complete: 0
    },
    {
        id: "J_r6hBo9lO4_4",
        title: "Responsive Web Development Complete Guide for Beginners (Project Included)",
        thumbnail: {
            default: "https://i.ytimg.com/vi/J_r6hBo9lO4/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCDFV3cDnCucIawzYHqJaBeG2m6Ew",
            high: "https://i.ytimg.com/vi/J_r6hBo9lO4/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCDFV3cDnCucIawzYHqJaBeG2m6Ew"
        },
        duration: "PT3H22M4S",
        priority: "low",
        complete: 0
    },
    {
        id: "ag88uBTXUGg_2",
        title: "Responsive Web Development Complete Guide for Beginners (Project Included)",
        thumbnail: {
            default: "https://i.ytimg.com/vi/ag88uBTXUGg/hq720.jpg?sqp=-oaymwEnCNAFEJQDSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCaFUxWVX9Ly8yawyjNZuTMFVB0YA",
            high: "https://i.ytimg.com/vi/ag88uBTXUGg/hq720.jpg?sqp=-oaymwEnCNAFEJQDSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCaFUxWVX9Ly8yawyjNZuTMFVB0YA"
        },
        duration: "PT3H22M4S",
        priority: "low",
        complete: 0
    },
    {
        id: "J_r6hBo9lO4_5",
        title: "Responsive Web Development Complete Guide for Beginners (Project Included)",
        thumbnail: {
            default: "https://i.ytimg.com/vi/J_r6hBo9lO4/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCDFV3cDnCucIawzYHqJaBeG2m6Ew",
            high: "https://i.ytimg.com/vi/J_r6hBo9lO4/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCDFV3cDnCucIawzYHqJaBeG2m6Ew"
        },
        duration: "PT3H22M4S",
        priority: "low",
        complete: 0
    },
    {
        id: "J_r6hBo9lO4_6",
        title: "Responsive Web Development Complete Guide for Beginners (Project Included)",
        thumbnail: {
            default: "https://i.ytimg.com/vi/J_r6hBo9lO4/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCDFV3cDnCucIawzYHqJaBeG2m6Ew",
            high: "https://i.ytimg.com/vi/J_r6hBo9lO4/hqdefault.jpg?sqp=-oaymwEnCNACELwBSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCDFV3cDnCucIawzYHqJaBeG2m6Ew"
        },
        duration: "PT3H22M4S",
        priority: "low",
        complete: 0
    },
    {
        id: "ag88uBTXUGg_3",
        title: "Responsive Web Development Complete Guide for Beginners (Project Included)",
        thumbnail: {
            default: "https://i.ytimg.com/vi/ag88uBTXUGg/hq720.jpg?sqp=-oaymwEnCNAFEJQDSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCaFUxWVX9Ly8yawyjNZuTMFVB0YA",
            high: "https://i.ytimg.com/vi/ag88uBTXUGg/hq720.jpg?sqp=-oaymwEnCNAFEJQDSFryq4qpAxkIARUAAIhCGAHYAQHiAQoIGBACGAY4AUAB&rs=AOn4CLCaFUxWVX9Ly8yawyjNZuTMFVB0YA"
        },
        duration: "PT3H22M4S",
        priority: "low",
        complete: 0
    }
];

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const userId = "68bbd1064e497b8e29005892";
        
        // Check if user exists
        const user = await User.findById(userId);
        if (!user) {
            console.log('User not found');
            process.exit(1);
        }

        // Clear existing tasks for this user
        await Task.deleteMany({ _id: { $in: user.tasks } });
        user.tasks = [];
        await user.save();

        // Create new tasks
        const createdTasks = await Task.insertMany(seedData);
        
        // Add task IDs to user
        user.tasks = createdTasks.map(task => task._id);
        await user.save();

        console.log(`Successfully seeded ${createdTasks.length} tasks for user ${userId}`);
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();