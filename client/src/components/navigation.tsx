import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { isAuthenticated, isAdmin, getCurrentUser, logout } from "@/lib/auth";
import { AuthModals } from "@/components/auth-modals";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User, Settings, LogOut, Calendar, LayoutDashboard } from "lucide-react";

export function Navigation() {
  const [location] = useLocation();
  const [showAuthModal, setShowAuthModal] = useState<'login' | 'register' | null>(null);
  const user = getCurrentUser();
  const authenticated = isAuthenticated();
  const adminUser = isAdmin();

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      <nav className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Link href="/">
                  <h1 className="text-2xl font-bold text-primary cursor-pointer" data-testid="logo">EventHub</h1>
                </Link>
              </div>
              <div className="hidden md:block ml-10">
                <div className="flex items-baseline space-x-4">
                  <Link href="/">
                    <span className={`px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                      location === '/' ? 'text-primary' : 'text-slate-700 hover:text-primary'
                    }`} data-testid="nav-browse-events">Browse Events</span>
                  </Link>
                  {authenticated && adminUser && (
                    <Link href="/admin">
                      <span className={`px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                        location === '/admin' ? 'text-primary' : 'text-slate-700 hover:text-primary'
                      }`} data-testid="nav-admin">Admin Panel</span>
                    </Link>
                  )}
                  {authenticated && !adminUser && (
                    <Link href="/dashboard">
                      <span className={`px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                        location === '/dashboard' ? 'text-primary' : 'text-slate-700 hover:text-primary'
                      }`} data-testid="nav-dashboard">My Dashboard</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
            
            <div className="hidden md:block">
              <div className="ml-4 flex items-center md:ml-6 space-x-4">
                {!authenticated ? (
                  <>
                    <Button 
                      onClick={() => setShowAuthModal('login')} 
                      className="bg-primary text-white hover:bg-blue-600"
                      data-testid="button-login"
                    >
                      Login
                    </Button>
                    <Button 
                      onClick={() => setShowAuthModal('register')} 
                      variant="outline"
                      data-testid="button-signup"
                    >
                      Sign Up
                    </Button>
                  </>
                ) : (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="flex items-center space-x-2" data-testid="button-user-menu">
                        <User className="h-5 w-5" />
                        <span>{user?.firstName} {user?.lastName}</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuItem asChild>
                        <Link href={adminUser ? "/admin" : "/dashboard"}>
                          <span className="flex items-center w-full cursor-pointer" data-testid="link-dashboard">
                            {adminUser ? <LayoutDashboard className="mr-2 h-4 w-4" /> : <Calendar className="mr-2 h-4 w-4" />}
                            {adminUser ? 'Admin Dashboard' : 'My Bookings'}
                          </span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem data-testid="menu-settings">
                        <Settings className="mr-2 h-4 w-4" />
                        Settings
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleLogout} data-testid="button-logout">
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      <AuthModals 
        type={showAuthModal} 
        onClose={() => setShowAuthModal(null)} 
      />
    </>
  );
}
