import { Outlet } from 'react-router-dom';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from '../components/AppSidebar';
import { ModeToggle } from '../components/ModeToggle';

const MainLayout = ({ user, onLogout }) => {
    return (
        <SidebarProvider>
            <AppSidebar user={user} onLogout={onLogout} />
            <SidebarInset>
                <Outlet />
            </SidebarInset>
            <ModeToggle />
        </SidebarProvider>
    );
};

export default MainLayout;
