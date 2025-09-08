import { Link, useLocation } from 'react-router-dom';
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarTrigger,
    SidebarHeader,
    SidebarFooter
} from "@/components/ui/sidebar";
import { Home, CheckSquare, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {useState} from "react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"


const menuItems = [
    { title: "Tasks", url: "/", icon: CheckSquare },
    { title: "Dashboard", url: "/dashboard", icon: Home }
];

export function AppSidebar({ user, onLogout }) {
    const location = useLocation();
    const [isCollapsed, setIsCollapsed] = useState(false);
    return (
        <Sidebar collapsible="icon">
            <SidebarHeader className="p-4">
                <div className="flex items-center justify-between">
                    <div className="group-data-[collapsible=icon]:hidden">
                        <h2 className="text-lg font-semibold">ToLearn</h2>
                        <p className="text-sm text-muted-foreground">{user?.email}</p>
                    </div>
                    <SidebarTrigger className={`cursor-pointer ${isCollapsed ?'fixed left-2 top-2' :null} `} onClick={() => setIsCollapsed(!isCollapsed)}/>
                </div>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {menuItems.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton
                                        asChild
                                        isActive={location.pathname === item.url}
                                    >
                                        <Link to={item.url}>
                                            <item.icon className="h-4 w-4" />
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="p-4">
                {
                    isCollapsed ?(
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <LogOut className="h-5 w-5 cursor-pointer" />
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This action cannot be undone. This will permanently log you out of your account.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={onLogout}>Continue</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    ) : (
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="w-full justify-start cursor-pointer"
                                >
                                    <LogOut className="h-4 w-4 mr-2" />
                                    <span className="group-data-[collapsible=icon]:hidden">Logout</span>
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This action cannot be undone. This will permanently log you out of your account.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={onLogout}>Continue</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )
                }

            </SidebarFooter>
        </Sidebar>
    );
}