import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { FetchAllTask, saveNotificationSettings as saveSettings, getNotificationSettings, sendTestNotification } from '@/utils/Request';
import { Play, Clock, CheckCircle, AlertCircle, Settings, Bell, Mail, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const Dashboard = () => {
    const [tasks, setTasks] = useState([]);
    const [notificationSettings, setNotificationSettings] = useState({
        email: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).email : '',
        morningTime: '09:00',
        eveningTime: '18:00',
        enabled: true
    });
    const [showSettings, setShowSettings] = useState(false);
    const [savingSettings, setSavingSettings] = useState(false);
    const [sendingTest, setSendingTest] = useState(false);

    useEffect(() => {
        FetchAllTask(setTasks);
    }, []);

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(task => task.complete === 100).length;
    const inProgressTasks = tasks.filter(task => task.complete > 0 && task.complete < 100).length;
    const notStartedTasks = tasks.filter(task => task.complete === 0).length;
    
    const totalWatchTime = tasks.reduce((acc, task) => {
        const parseISO8601 = (duration) => {
            const match = duration.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
            if (!match) return 0;
            const hours = parseInt(match[1] || 0);
            const minutes = parseInt(match[2] || 0);
            const seconds = parseInt(match[3] || 0);
            return hours * 3600 + minutes * 60 + seconds;
        };
        return acc + parseISO8601(task.watchedTime || 'PT0S');
    }, 0);

    const formatTime = (seconds) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        if (hours > 0) {
            return `${hours}h ${minutes}m`;
        }
        return `${minutes}m`;
    };

    const averageProgress = totalTasks > 0 ? Math.round(tasks.reduce((acc, task) => acc + task.complete, 0) / totalTasks) : 0;

    const saveNotificationSettings = async () => {
        setSavingSettings(true);
        try {
            await saveSettings(notificationSettings);
            localStorage.setItem('notificationSettings', JSON.stringify(notificationSettings));
            toast.success('Settings Saved', {
                description: 'Notification settings have been updated successfully'
            });
            setShowSettings(false);
        } catch (error) {
            toast.error('Save Failed', {
                description: 'Unable to save notification settings. Please try again.'
            });
        }
        setSavingSettings(false);
    };

    const testNotification = async () => {
        setSendingTest(true);
        try {
            await sendTestNotification();
            toast.success('Test Email Sent', {
                description: 'Check your inbox for the test notification'
            });
        } catch (error) {
            toast.error('Send Failed', {
                description: 'Unable to send test notification. Please check your settings.'
            });
        }
        setSendingTest(false);
    };

    useEffect(() => {
        const loadNotificationSettings = async () => {
            try {
                const settings = await getNotificationSettings();
                setNotificationSettings(settings);
            } catch (error) {
                console.log('Failed to load notification settings');
            }
        };
        loadNotificationSettings();
    }, []);

    return (
        <div className="w-full p-6 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold">Dashboard</h1>
                <Dialog open={showSettings} onOpenChange={setShowSettings}>
                    <DialogTrigger asChild>
                        <Button variant="outline" className="flex items-center space-x-2">
                            <Settings className="w-4 h-4" />
                            <span>Settings</span>
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Notification Settings</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="email">Email Address</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={notificationSettings.email}
                                    onChange={(e) => setNotificationSettings(prev => ({...prev, email: e.target.value}))}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="morning">Morning Reminder</Label>
                                    <Input
                                        id="morning"
                                        type="time"
                                        value={notificationSettings.morningTime}
                                        onChange={(e) => setNotificationSettings(prev => ({...prev, morningTime: e.target.value}))}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="evening">Evening Reminder</Label>
                                    <Input
                                        id="evening"
                                        type="time"
                                        value={notificationSettings.eveningTime}
                                        onChange={(e) => setNotificationSettings(prev => ({...prev, eveningTime: e.target.value}))}
                                    />
                                </div>
                            </div>
                            <div className="flex justify-between">
                                <Button onClick={testNotification} variant="outline" disabled={sendingTest}>
                                    {sendingTest ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Mail className="w-4 h-4 mr-2" />}
                                    Test Notification
                                </Button>
                                <Button onClick={saveNotificationSettings} disabled={savingSettings}>
                                    {savingSettings ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                                    Save Settings
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Videos</CardTitle>
                        <Play className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{totalTasks}</div>
                        <p className="text-xs text-muted-foreground">Learning materials</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Completed</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-green-600">{completedTasks}</div>
                        <p className="text-xs text-muted-foreground">{totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}% of total</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">In Progress</CardTitle>
                        <AlertCircle className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-orange-600">{inProgressTasks}</div>
                        <p className="text-xs text-muted-foreground">Currently watching</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Watch Time</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{formatTime(totalWatchTime)}</div>
                        <p className="text-xs text-muted-foreground">Total watched</p>
                    </CardContent>
                </Card>
            </div>

            {/* Progress Overview */}
            <Card>
                <CardHeader>
                    <CardTitle>Overall Progress</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="flex justify-between text-sm">
                            <span>Average Completion</span>
                            <span>{averageProgress}%</span>
                        </div>
                        <Progress value={averageProgress} className="h-2" />
                        
                        <div className="grid grid-cols-3 gap-4 mt-4">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-green-600">{completedTasks}</div>
                                <div className="text-sm text-muted-foreground">Completed</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-orange-600">{inProgressTasks}</div>
                                <div className="text-sm text-muted-foreground">In Progress</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-gray-600">{notStartedTasks}</div>
                                <div className="text-sm text-muted-foreground">Not Started</div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
                <CardHeader>
                    <CardTitle>Recent Videos</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {tasks.slice(0, 5).map((task) => (
                            <div key={task.id} className="flex items-center space-x-4">
                                <img 
                                    src={task.thumbnail?.default?.url} 
                                    alt={task.title}
                                    className="w-16 h-12 object-cover rounded"
                                />
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate">{task.title}</p>
                                    <div className="flex items-center space-x-2 mt-1">
                                        <Progress value={task.complete} className="flex-1 h-1" />
                                        <span className="text-xs text-muted-foreground">{task.complete}%</span>
                                    </div>
                                </div>
                                <Badge variant={task.priority === 'high' ? 'destructive' : task.priority === 'medium' ? 'default' : 'secondary'}>
                                    {task.priority}
                                </Badge>
                            </div>
                        ))}
                        {tasks.length === 0 && (
                            <p className="text-center text-muted-foreground py-8">No videos added yet. Start by adding your first learning video!</p>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default Dashboard;