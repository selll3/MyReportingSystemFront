import React from 'react';
import CapacityDashboard from './pages/CapacityDashboard';
import DowntimeDashboard from './pages/DowntimeDashboard';  
import QualityDashboard from './pages/QualityDashboard';
import OeeDashboard from './pages/OeeDashboard';

function App() {
  return (
    <div className="min-h-screen bg-slate-900">
      {/* İleride buraya bir Yan Menü (Sidebar) ekleyebiliriz */}
     <nav className="w-full flex justify-center items-center py-10 bg-white ">
  <div className="flex flex-col items-center">
    <span className="text-red-700 font-[1000] text-3xl tracking-[12px] uppercase italic leading-none">
      KARAKAYA86
    </span>
    <span className="text-[10px] font-black text-slate-400 tracking-[0.6em] uppercase mt-2 ml-3">
      KAPASİTE RAPOR / GRAFİK
    </span>
  </div>
</nav>

      <main>
        <CapacityDashboard/>
      </main>
    </div>
  );
}

export default App;