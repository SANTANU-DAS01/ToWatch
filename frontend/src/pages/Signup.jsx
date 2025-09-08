import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

const Signup = ({ onLogin }) => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [otp, setOtp] = useState('');
    const [showOtpInput, setShowOtpInput] = useState(false);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_ENDPOINT}/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                setShowOtpInput(true);
                setMessage(data.message);
                toast.success('OTP Sent', {
                    description: 'Check your email for the verification code'
                });
            } else {
                setMessage(data.message);
                toast.error('Signup Failed', {
                    description: data.message
                });
            }
        } catch (error) {
            setMessage('Network error. Please try again.');
            toast.error('Network Error', {
                description: 'Please check your connection and try again'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleOtpVerification = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await fetch(`${import.meta.env.VITE_BACKEND_ENDPOINT}/verify-otp`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: formData.email, otp })
            });

            const data = await response.json();
            setMessage(data.message);

            if (response.ok) {
                toast.success('Email Verified', {
                    description: 'Account created successfully! Signing you in...'
                });
                const loginResponse = await fetch(`${import.meta.env.VITE_BACKEND_ENDPOINT}/signin`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });
                
                const loginData = await loginResponse.json();
                if (loginResponse.ok) {
                    onLogin(loginData.token, loginData.user);
                }
            } else {
                toast.error('Verification Failed', {
                    description: data.message
                });
            }
        } catch (error) {
            setMessage('Network error. Please try again.');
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
                <CardTitle>{showOtpInput ? 'Verify Email' : 'Sign Up'}</CardTitle>
                <CardDescription>
                    {showOtpInput ? 'Enter the OTP sent to your email' : 'Create a new account'}
                </CardDescription>
            </CardHeader>
            <CardContent>
                {!showOtpInput ? (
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
                ) : (
                    <form onSubmit={handleOtpVerification} className="space-y-4">
                        <div>
                            <Label htmlFor="otp">OTP</Label>
                            <Input
                                id="otp"
                                type="text"
                                placeholder="Enter 6-digit OTP"
                                required
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                            />
                        </div>
                    </form>
                )}
            </CardContent>
            <CardFooter className="flex-col gap-2">
                <Button 
                    onClick={showOtpInput ? handleOtpVerification : handleSubmit}
                    className="w-full" 
                    disabled={loading}
                >
                    {loading ? (
                        <span className="flex items-center gap-2">
                            <Loader2 className="animate-spin w-4 h-4" />
                            {showOtpInput ? 'Verifying...' : 'Creating Account...'}
                        </span>
                    ) : (
                        showOtpInput ? 'Verify OTP' : 'Sign Up'
                    )}
                </Button>
                {message && (
                    <p className={`text-center text-sm ${message.includes('error') || message.includes('Invalid') ? 'text-red-600' : 'text-green-600'}`}>
                        {message}
                    </p>
                )}
            </CardFooter>
        </Card>
    );
};

export default Signup;