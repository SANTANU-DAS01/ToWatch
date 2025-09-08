import axios from "axios";
import { toast } from 'sonner';

const END_POINT = import.meta.env.VITE_BACKEND_ENDPOINT

export const FetchAllTask = async (setAllTask) => {
    try{
        const token = localStorage.getItem('token');
        const response = await axios.get(`${END_POINT}/tasks`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        setAllTask(response.data)
    } catch (err) {
        console.log(err);
    }
}

export const RequestCreateTask = async (task,  setAllTask) => {
    try{
        const token = localStorage.getItem('token');
        const response = await axios.post(`${END_POINT}/tasks`, task, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        FetchAllTask(setAllTask)
    } catch (err) {
        console.log(err);
    }
}

const extractVideoId = (url) => {
    const urlObj = new URL(url);
    return urlObj.searchParams.get('v') || urlObj.pathname.split('/').pop();
};

export const createTask = async (url, priority, setAllTask) => {
    const videoId = extractVideoId(url);

    const response = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?id=${videoId}&part=snippet,contentDetails&key=${import.meta.env.VITE_YOUTUBE_API_KEY}`
    );
    const data = await response.json();

    const video = data.items[0];
    const thumbnails = video.snippet.thumbnails;
    const task = {
        id: video.id,
        title: video.snippet.title,
        thumbnail: {
            default: thumbnails.default,
            medium: thumbnails.medium,
            high: thumbnails.high,
            standard: thumbnails.standard,
            maxres: thumbnails.maxres
        },
        duration: video.contentDetails.duration,
        priority: priority.toLowerCase(),
    };

    await RequestCreateTask(task, setAllTask);
};

export const deleteTask = async (taskId, setAllTask) => {
    try{
        const token = localStorage.getItem('token');
        const response = await axios.delete(`${END_POINT}/tasks/${taskId}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        FetchAllTask(setAllTask)
        toast.warning('Task Deleted', {
            description: 'The task has been permanently removed from your list'
        });
    } catch (err) {
        console.log(err);
        toast.error('Delete Failed', {
            description: 'Unable to delete task. Please try again.'
        });
    }
}

export const updateData = async (taskId, updateData, setAllTask) => {
    try {
        const token = localStorage.getItem('token');
        let updatedTask;
        
        if (updateData.priority && updateData.watchedTime) {
            // Update priority first
            await axios.patch(`${END_POINT}/tasks/${taskId}/priority`, 
                { priority: updateData.priority.toLowerCase() }, 
                { headers: { 'Authorization': `Bearer ${token}` } }
            );
            // Then update watch time and get the final task
            const response = await axios.patch(`${END_POINT}/tasks/${taskId}/watchtime`, 
                { watchTime: updateData.watchedTime }, 
                { headers: { 'Authorization': `Bearer ${token}` } }
            );
            updatedTask = response.data;
        } else if (updateData.priority) {
            const response = await axios.patch(`${END_POINT}/tasks/${taskId}/priority`, 
                { priority: updateData.priority.toLowerCase() }, 
                { headers: { 'Authorization': `Bearer ${token}` } }
            );
            updatedTask = response.data;
        } else if (updateData.watchedTime) {
            const response = await axios.patch(`${END_POINT}/tasks/${taskId}/watchtime`, 
                { watchTime: updateData.watchedTime }, 
                { headers: { 'Authorization': `Bearer ${token}` } }
            );
            updatedTask = response.data;
        }
        
        // Update the task in AllTask array
        setAllTask(prevTasks => 
            prevTasks.map(task => 
                task.id === taskId ? updatedTask : task
            )
        );
        toast.success('Task Updated', {
            description: 'Changes have been saved successfully'
        });
    } catch (err) {
        console.log(err);
        toast.error('Update Failed', {
            description: 'Unable to save changes. Please try again.'
        });
    }
}

export const UpdateWatchTime = async (taskId, watchTime) => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.patch(`${END_POINT}/tasks/${taskId}/watchtime`, 
            { watchTime }, 
            { headers: { 'Authorization': `Bearer ${token}` } }
        );
        return response.data;
    } catch (err) {
        console.log(err);
        throw err;
    }
}

export const saveNotificationSettings = async (settings) => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.post(`${END_POINT}/notification-settings`, settings, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response.data;
    } catch (err) {
        console.log(err);
        throw err;
    }
}

export const getNotificationSettings = async () => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${END_POINT}/notification-settings`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response.data;
    } catch (err) {
        console.log(err);
        throw err;
    }
}

export const sendTestNotification = async () => {
    try {
        const token = localStorage.getItem('token');
        const response = await axios.post(`${END_POINT}/test-notification`, {}, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        return response.data;
    } catch (err) {
        console.log(err);
        throw err;
    }
}