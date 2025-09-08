import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {toast} from "sonner";
import {Loader2Icon } from "lucide-react";

const Signin = ({ onLogin }) => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_ENDPOINT}/signin`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();
            if (response.ok) {
                onLogin(data.token, data.user);
                toast.success('Login Successful', {
                    description: 'Welcome back! You have successfully logged in.'
                });
            } else {
                toast.error('Invalid Credentials', {
                    description: data.message
                });
            }
        } catch (error) {
            toast.error('Network Error', {
                description: 'Please check your connection and try again'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Sign In</CardTitle>
                <CardDescription>Enter your credentials to access your account</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="email" className='mb-2'>Email</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="m@example.com"
                            required
                            value={formData.email}
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                        />
                    </div>
                    <div>
                        <Label htmlFor="password" className='mb-2'>Password</Label>
                        <Input
                            id="password"
                            type="password"
                            required
                            value={formData.password}
                            onChange={(e) => setFormData({...formData, password: e.target.value})}
                        />
                    </div>
                </form>
            </CardContent>
            <CardFooter className="flex-col gap-2">
                <Button onClick={handleSubmit} className="w-full cursor-pointer" disabled={loading}>
                    {loading ? (
                        <span className="flex items-center gap-2">
                            <Loader2Icon className="animate-spin w-4 h-4" />
                            Please wait
                        </span>
                    ) : (
                        'Sign In'
                    )}

                </Button>
            </CardFooter>
        </Card>
    );
};

export default Signin;