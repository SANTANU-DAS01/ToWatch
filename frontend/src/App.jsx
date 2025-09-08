import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Toaster } from './components/ui/sonner.jsx';
import AuthLayout from './layouts/AuthLayout';
import MainLayout from './layouts/MainLayout';
import Signin from './pages/Signin';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import {FetchAllTask} from "@/utils/Request.js";

function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [allTasks, setAllTasks] = useState()

    useEffect(() => {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');
        
        if (token && userData) {
            setUser(JSON.parse(userData));
            setIsAuthenticated(true);
            FetchAllTask(setAllTasks)
        }
        setLoading(false);
    }, []);


    const handleLogin = (token, userData) => {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        setIsAuthenticated(true);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        setIsAuthenticated(false);
    };

    if (loading) return <div>Loading...</div>;

    return (
        <Router>
            <Toaster position="top-center" richColors />
            <Routes>
                {!isAuthenticated ? (
                    <Route path="/" element={<AuthLayout />}>
                        <Route index element={<Signin onLogin={handleLogin} />} />
                        <Route path="signup" element={<Signup onLogin={handleLogin} />} />
                        <Route path="*" element={<Navigate to="/" />} />
                    </Route>
                ) : (
                    <Route path="/" element={<MainLayout user={user} onLogout={handleLogout} />}>
                        <Route index path="/" element={<Tasks data={allTasks} setAllTask={setAllTasks}/>} />
                        <Route path="dashboard" element={<Dashboard />} />
                        <Route path="*" element={<Navigate to="/" />} />
                    </Route>
                )}
            </Routes>
        </Router>
    );
}

export default App;