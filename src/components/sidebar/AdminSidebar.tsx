import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Heart } from 'lucide-react';
import {
  LayoutDashboard,
  Users,
  BarChart3,
  Briefcase,
  Calendar,
 
  Mail,
  ChevronDown,
  ChevronRight,
  User2,
  LogOut
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const AdminSidebar: React.FC = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  // CHECK PATHS HERE: Dapat match sa App.tsx
  const menuItems = [
    {
      name: "Overview",
      icon: LayoutDashboard,
      subItems: [{ name: "Dashboard", path: "/admin/dashboard" }],
    },
    {
      name: "Alumni & Records",
      icon: Users,
      subItems: [
        // Path: /admin/[route_name]
        { name: "Registration Approvals", path: "/admin/approvals" },
        { name: "All Alumni Records", path: "/admin/records" },
        { name: "Upload Master List", path: "/admin/upload" },
      ],
    },
    {
      name: "Career Tracking",
      icon: BarChart3,
      subItems: [
        { name: "Employment Status", path: "/admin/tracking/career" },
        { name: "Analytics & Reports", path: "/admin/tracking/analytics" },
      ],
    },
    {
      name: "Job Board",
      icon: Briefcase,
      subItems: [
        { name: "Manage Jobs", path: "/admin/jobs/board" },
      ],
    },
    {
      name: "Events & News",
      icon: Calendar,
      subItems: [
        { name: "Event Calendar", path: "/admin/events/calendar" },
      ],
    },
    {
      name: "Communication",
      icon: Mail,
      subItems: [
        { name: "Email Blast", path: "/admin/communication/email" },
        { name: "System Reports", path: "/admin/reports" },
      ],
    },
    {
      name: "Philanthropy",
      icon: Heart, // Pwede ring DollarSign
      subItems: [
        { name: "Donation Collections", path: "/admin/donations" },
      ],
    },
  ];

  const toggleSubMenu = (name: string) => {
    if (collapsed) setCollapsed(false);
    setExpanded(expanded === name ? null : name);
  };

  const isActive = (path: string) => location.pathname === path;
  
  const handleLogout = async () => {
     await logout();
     navigate('/login');
  };

  return (
    <div className={`bg-white border-r border-gray-200 h-screen sticky top-0 flex flex-col transition-all duration-300 ${collapsed ? "w-20" : "w-64"}`}>
      
      {/* Branding */}
       <div className={`flex items-center border-b border-gray-300 h-[80px] ${collapsed ? "justify-center" : "justify-between px-4"}`}>
        <div onClick={() => setCollapsed(!collapsed)} className="flex items-center gap-2 cursor-pointer">
          <img src="/images/logosmss.png" alt="AMS Logo" className={`object-contain transition-all duration-300 ${collapsed ? "w-8 h-8" : "w-9 h-9 ml-[2px]"}`} />
          {!collapsed && (
            <div className="flex flex-col leading-tight whitespace-nowrap">
              <h1 className="text-base font-bold text-gray-900">AMS Admin</h1>
              <p className="text-xs text-gray-500">System Management</p>
            </div>
          )}
        </div>
        </div>





      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1 custom-scrollbar">
        {menuItems.map((item) => {
          const isCategoryActive = item.subItems.some(sub => location.pathname.includes(sub.path));
          const isExpanded = expanded === item.name || isCategoryActive;

          return (
            <div key={item.name}>
              <button
                onClick={() => toggleSubMenu(item.name)}
                className={`w-full flex items-center justify-between px-3 py-3 rounded-xl transition-all duration-200 group ${
                  isCategoryActive ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon className={`w-5 h-5 transition-colors ${isCategoryActive ? "text-blue-600" : "text-gray-400 group-hover:text-gray-600"}`} />
                  {!collapsed && <span className="font-semibold text-sm">{item.name}</span>}
                </div>
                {!collapsed && (
                  isExpanded ? <ChevronDown className="w-4 h-4 opacity-50" /> : <ChevronRight className="w-4 h-4 opacity-50" />
                )}
              </button>

              {/* Submenu */}
              {!collapsed && isExpanded && (
                <div className="mt-1 ml-4 pl-4 border-l-2 border-gray-100 space-y-1">
                  {item.subItems.map((sub, j) => (
                    <Link
                      key={j}
                      to={sub.path}
                      className={`block px-3 py-2 rounded-lg text-sm transition-all ${
                        isActive(sub.path) ? "text-blue-700 font-bold bg-blue-50/50" : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                      }`}
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer User Info */}
      <div className="p-4 border-t border-gray-100 bg-gray-50">
        <div className={`flex items-center ${collapsed ? "justify-center" : "gap-3"}`}>
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center border border-gray-200 shadow-sm">
             <User2 className="w-5 h-5 text-gray-500" />
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
               <p className="text-sm font-bold text-gray-900 truncate">Admin User</p>
               <button onClick={handleLogout} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 font-medium">
                  <LogOut className="w-3 h-3" /> Sign Out
               </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminSidebar;