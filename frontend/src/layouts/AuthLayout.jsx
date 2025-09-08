import { Outlet, Link, useLocation } from 'react-router-dom';
import { ModeToggle } from '../components/ModeToggle';

const AuthLayout = () => {
    const location = useLocation();
    const isSignup = location.pathname === '/signup';

    return (
        <div className="w-full h-screen flex items-center justify-center">
            <div className="w-full max-w-md">
                <div className="text-center mb-6">
                    <Link 
                        to={isSignup ? "/" : "/signup"}
                        className="text-sm text-muted-foreground hover:underline"
                    >
                        {isSignup ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
                    </Link>
                </div>
                <Outlet />
            </div>
            <ModeToggle />
        </div>
    );
};

export default AuthLayout;