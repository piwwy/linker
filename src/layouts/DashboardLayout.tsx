import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Search, Bell, X, Info, CheckCircle } from 'lucide-react';

// Sidebar Imports
import AdminSidebar from "../components/sidebar/AdminSidebar";
import AlumniSidebar from "../components/sidebar/AlumniSidebar";
import SuperAdminSidebar from "../components/sidebar/SuperAdminSidebar";

const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Title Logic
  const getHeaderTitle = () => {
    switch (user?.role) {
      case "superadmin": return "Super Admin Portal";
      case "admin": return "Admin Dashboard";
      case "alumni": return "Alumni Portal";
      default: return "Dashboard";
    }
  };

  // Mock Notifications for Admin
  const notifications = [
    { id: 1, title: 'New Registration', msg: 'John Doe applied for verification.', time: '2m ago', icon: Info, color: 'text-blue-500' },
    { id: 2, title: 'System Report', msg: 'Monthly analytics report is ready.', time: '1h ago', icon: CheckCircle, color: 'text-green-500' },
    { id: 3, title: 'Job Approval', msg: 'New job post requires review.', time: '3h ago', icon: Info, color: 'text-orange-500' },
  ];

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 font-sans">
      
      {/* 1. LEFT: Dynamic Sidebar */}
      <aside className="h-full z-30 shadow-xl relative">
         {user?.role === 'admin' || user?.role === 'registrar' ? <AdminSidebar /> : 
          user?.role === 'alumni' ? <AlumniSidebar /> : 
          user?.role === 'superadmin' ? <SuperAdminSidebar /> : null}
      </aside>

      {/* 2. RIGHT: Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        
        {/* --- TOP NAVBAR --- */}
        <header className="flex items-center justify-between px-8 py-4 bg-white border-b border-gray-200 sticky top-0 z-20">
          
          {/* Left: Title */}
          <div>
            <h1 className="text-xl font-bold text-gray-800">{getHeaderTitle()}</h1>
            <p className="flex items-center gap-2 text-xs text-gray-500 font-medium mt-1">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              System Online
            </p>
          </div>
          
          {/* Right: Search & Notifications */}
          <div className="flex items-center gap-4">
             
             {/* GLOBAL SEARCH */}
             <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                   <Search className="h-4 w-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                </div>
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Global Search..." 
                  className="bg-gray-50 border border-gray-200 text-gray-700 text-sm rounded-full focus:ring-2 focus:ring-blue-100 focus:border-blue-500 block w-64 pl-10 p-2.5 transition-all outline-none"
                />
                
                {/* Search Results Dropdown (Mock) */}
                {searchQuery && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 p-2 animate-in fade-in slide-in-from-top-2 z-50">
                     <p className="text-xs text-gray-400 px-2 py-1 uppercase font-bold">Results for "{searchQuery}"</p>
                     <div className="p-2 hover:bg-gray-50 rounded-lg cursor-pointer text-sm text-gray-600">
                        Searching alumni database...
                     </div>
                  </div>
                )}
             </div>

             {/* NOTIFICATIONS */}
             <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 text-gray-400 hover:bg-gray-100 hover:text-blue-600 rounded-full transition-colors relative"
                >
                   <Bell className="w-5 h-5" />
                   <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 animate-in fade-in zoom-in-95 origin-top-right">
                     <div className="px-4 py-3 border-b border-gray-50 flex justify-between items-center bg-gray-50/50">
                        <h3 className="text-sm font-bold text-gray-800">Notifications</h3>
                        <button onClick={() => setShowNotifications(false)}><X className="w-4 h-4 text-gray-400"/></button>
                     </div>
                     <div className="max-h-80 overflow-y-auto">
                        {notifications.map(n => (
                           <div key={n.id} className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-0 transition-colors">
                              <div className="flex gap-3">
                                 <div className={`mt-1 p-1.5 rounded-full bg-gray-100 ${n.color}`}>
                                    <n.icon className="w-4 h-4" />
                                 </div>
                                 <div>
                                    <p className="text-sm font-bold text-gray-800">{n.title}</p>
                                    <p className="text-xs text-gray-500 mt-0.5">{n.msg}</p>
                                    <p className="text-[10px] text-gray-400 mt-1">{n.time}</p>
                                 </div>
                              </div>
                           </div>
                        ))}
                     </div>
                     <div className="p-2 text-center border-t border-gray-50">
                        <button className="text-xs font-bold text-blue-600 hover:text-blue-700">View All Activity</button>
                     </div>
                  </div>
                )}
             </div>

          </div>
        </header>

        {/* --- BODY CONTENT --- */}
        <main className="flex-1 overflow-y-auto p-6 relative scroll-smooth">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;