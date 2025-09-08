import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
    id: {
        type: String,
        required: true,
        unique: true
    },
    title: {
        type: String,
        required: true
    },
    thumbnail: {
        default: {
            url: String,
            width: Number,
            height: Number
        },
        medium: {
            url: String,
            width: Number,
            height: Number
        },
        high: {
            url: String,
            width: Number,
            height: Number
        },
        standard: {
            url: String,
            width: Number,
            height: Number
        },
        maxres: {
            url: String,
            width: Number,
            height: Number
        }
    },
    duration: {
        type: String,
        required: true
    },
    priority: {
        type: String,
        required: true,
        enum: ['low', 'medium', 'high'],
        default: 'medium'
    },
    watchedTime: {
        type: String,
        default: "PT0S",
        match: /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/
    },
    complete: {
        type: Number,
        default: 0
    }
})

taskSchema.pre('save', function(next) {
    const parseISO8601 = (duration) => {
        const match = duration.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
        if (!match) return 0;
        const hours = parseInt(match[1] || 0);
        const minutes = parseInt(match[2] || 0);
        const seconds = parseInt(match[3] || 0);
        return hours * 3600 + minutes * 60 + seconds;
    };

    const totalSeconds = parseISO8601(this.duration);
    const watchedSeconds = parseISO8601(this.watchedTime);

    this.complete = totalSeconds > 0 ? Math.round((watchedSeconds / totalSeconds) * 100) : 0;
    next();
});

const Task = mongoose.model('Task', taskSchema);
export default Task;
