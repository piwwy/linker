import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from './../context/AuthContext';
import { useNotifications } from './../context/NotificationContext';
import {
  Briefcase, Calendar, Home, LogOut,
  Menu, X, Bell, ChevronDown,
  Search, Users, MessageSquare, BookOpen, Settings,
  Heart, Info, Calendar as CalendarIcon
} from 'lucide-react';

const AlumniNavbar: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  const formatTimeAgo = (dateString: string): string => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  // Updated Navigation Links based on Best Practices
 const navLinks = [
    { name: 'Dashboard', path: '/alumni/dashboard', icon: Home },
    { name: 'Network', path: '/alumni/directory', icon: Users }, 
    { name: 'Careers', path: '/alumni/jobs', icon: Briefcase }, 
    { name: 'Events', path: '/alumni/events', icon: Calendar }, 
    { name: 'Community', path: '/alumni/forum', icon: MessageSquare }, 
    { name: 'Resources', path: '/alumni/resources', icon: BookOpen }, 
    { name: 'Giving', path: '/alumni/donations', icon: Heart }, 
  ];

  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          
          {/* LEFT: Logo & Search */}
          <div className="flex items-center gap-6">
            {/* Logo */}
            <Link to="/alumni/dashboard" className="flex-shrink-0 flex items-center gap-2">
              <img src="/images/Linker College Of The Philippines.png" className="h-8 w-8" alt="Logo" />
              <span className="font-bold text-xl text-blue-900 tracking-tight hidden lg:block">
                LINKER<span className="text-blue-600">ALUMNI</span>
              </span>
            </Link>

            {/* Global Search Bar (New Feature) */}
            <div className="hidden md:block relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search alumni, jobs, events..."
                className="bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-full focus:ring-blue-500 focus:border-blue-500 block max-w-[200px] pl-10 p-2.5 transition-all focus:w-80"
              />
            </div>
          </div>
          
          {/* CENTER: Navigation Links (Desktop) */}
          <div className="hidden lg:flex min-w-[70px] lg:gap-1 xl:gap-2 items-center">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`flex flex-col items-center justify-center px-3 py-1 text-xs font-medium border-b-2 h-full transition-colors ${
                  isActive(link.path)
                    ? 'border-blue-600 text-blue-900'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <link.icon className={`w-5 h-5 mb-1 ${isActive(link.path) ? 'text-blue-600' : 'text-gray-400'}`} />
                {link.name}
              </Link>
            ))}
          </div>

          {/* RIGHT: Profile & Mobile Toggle */}
          <div className="flex items-center gap-2 md:gap-4">
            
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full relative transition-colors"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center bg-red-500 text-white text-[10px] font-bold rounded-full ring-2 ring-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-in fade-in zoom-in-95 origin-top-right">
                  <div className="px-4 py-3 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                    <h3 className="text-sm font-bold text-gray-800">Notifications</h3>
                    <button onClick={() => setShowNotifications(false)}><X className="w-4 h-4 text-gray-400" /></button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center text-sm text-gray-400">No notifications yet.</div>
                    ) : (
                      notifications.map(n => (
                        <div
                          key={n.id}
                          onClick={() => markAsRead(n.id)}
                          className={`px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-0 transition-colors ${!n.is_read ? 'bg-blue-50/50' : ''}`}
                        >
                          <div className="flex gap-3">
                            <div className={`mt-1 p-1.5 rounded-full ${n.type === 'event_reminder' ? 'bg-blue-100 text-blue-500' : 'bg-gray-100 text-gray-500'}`}>
                              {n.type === 'event_reminder' ? <CalendarIcon className="w-4 h-4" /> : <Info className="w-4 h-4" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="text-sm font-bold text-gray-800 truncate">{n.title}</p>
                                {!n.is_read && <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></span>}
                              </div>
                              <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.message}</p>
                              <p className="text-[10px] text-gray-400 mt-1">{formatTimeAgo(n.created_at)}</p>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <div className="p-2 text-center border-t border-gray-50">
                      <button onClick={markAllAsRead} className="text-xs font-bold text-blue-600 hover:text-blue-700">Mark All as Read</button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative ml-2">
              <button 
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 p-1 hover:bg-gray-50 transition-colors"
              >
                <img
                  className="h-8 w-8 rounded-full border border-gray-200 object-cover"
                  src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name}`}
                  alt=""
                />
                <div className="hidden md:block text-left mr-1">
                  <p className="text-xs font-bold text-gray-700 leading-none">{user?.name}</p>
                  <p className="text-[10px] text-gray-500 leading-none mt-1">Alumni</p>
                </div>
                <ChevronDown className="w-4 h-4 text-gray-400 hidden md:block" />
              </button>

              {isProfileOpen && (
                <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-xl shadow-lg py-2 bg-white ring-1 ring-black ring-opacity-5 focus:outline-none animate-in fade-in zoom-in-95 duration-200 z-50">
                  <div className="px-4 py-3 border-b border-gray-100 mb-1">
                    <p className="text-sm font-bold text-gray-900">{user?.name}</p>
                    <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                  </div>
                  
                  <Link to="/alumni/profile" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-blue-600">
                    <Users className="w-4 h-4" /> View Profile
                  </Link>
                  <Link to="/alumni/settings" className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-blue-600">
                    <Settings className="w-4 h-4" /> Settings
                  </Link>
                  
                  <div className="border-t border-gray-100 mt-1 pt-1">
                    <button onClick={() => logout()} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                      <LogOut className="w-4 h-4" /> Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="flex items-center lg:hidden ml-2">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 rounded-lg">
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu (Updated with new Links) */}
      {isMenuOpen && (
        <div className="lg:hidden bg-white border-t border-gray-100 pb-4 shadow-xl">
          <div className="p-4">
             <input
                type="text"
                placeholder="Search..."
                className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-lg p-2.5 mb-2"
              />
          </div>
          <div className="space-y-1 px-2">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`block pl-3 pr-4 py-3 rounded-lg text-base font-medium transition-colors ${
                  isActive(link.path)
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                <div className="flex items-center gap-3">
                  <link.icon className="w-5 h-5" /> {link.name}
                </div>
              </Link>
            ))}
            <div className="border-t border-gray-100 my-2 pt-2">
               <button onClick={() => logout()} className="w-full text-left pl-3 pr-4 py-3 text-base font-medium text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-3">
                 <LogOut className="w-5 h-5" /> Sign Out
               </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default AlumniNavbar;