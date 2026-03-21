import React from 'react';
import { LayoutDashboard, FileText, Settings, Bell, Activity } from 'lucide-react';

const Layout = ({ children }) => {
  const menuItems = [
    { name: 'Genel Bakış', icon: <LayoutDashboard size={20} /> },
    { name: 'Satış Analizi', icon: <Activity size={20} /> },
    { name: 'Finansal Rapor', icon: <FileText size={20} /> },
    // Burayı 10 sayfaya tamamlayabilirsin...
  ];

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-red-100 flex flex-col sticky top-0 h-screen">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center shadow-lg shadow-red-200">
            <div className="w-4 h-4 bg-white rounded-sm animate-pulse"></div>
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-800">TECH<span className="text-red-600">REPORT</span></span>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2">
          {menuItems.map((item, index) => (
            <div key={index} className="flex items-center gap-3 p-3 text-slate-600 hover:bg-red-50 hover:text-red-600 rounded-xl cursor-pointer transition-all duration-300 group">
              <span className="group-hover:drop-shadow-[0_0_8px_rgba(220,38,38,0.5)] transition-all">
                {item.icon}
              </span>
              <span className="font-medium text-sm">{item.name}</span>
            </div>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 relative">
        {/* Dekoratif Parlayan Çizgi */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-30 shadow-[0_0_10px_#dc2626]"></div>
        
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-slate-800">Sistem Analitikleri</h1>
          <div className="flex gap-4">
            <button className="p-2 bg-white border border-slate-200 rounded-full hover:shadow-md transition-all">
              <Bell size={20} className="text-slate-500" />
            </button>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
};

export default Layout;