import React, { useEffect, useState } from 'react';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, Title, Tooltip, Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const OeeDashboard = () => {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Dinamik Tarih Yönetimi
        const simdi = new Date();
        const ay = simdi.getMonth() + 1; // getMonth() 0-11 arası döner, +1 ile 1-12 yapıyoruz
        const yil = simdi.getFullYear();

        // Template literal ile URL'e dinamik olarak gömüyoruz
        const response = await fetch(`http://localhost:5215/api/Report/oee?ay=${ay}&yil=${yil}`);
        
        if (!response.ok) throw new Error("Veri çekilemedi");
        
        const data = await response.json();
        setReportData(data);
      } catch (error) {
        console.error("Hata:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getDoughnutData = (value, color) => ({
    datasets: [{
      data: [value, (100 - value < 0 ? 0 : 100 - value)],
      backgroundColor: [color, '#F1F5F9'],
      borderWidth: 0,
      borderRadius: 10,
      cutout: '80%',
    }]
  });

  const commonBarOptions = {
    maintainAspectRatio: false,
    animation: false,
    layout: { padding: { top: 20, bottom: 50, left: 20, right: 20 } },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        align: 'end',
        labels: { boxWidth: 12, boxHeight: 12, font: { size: 12, weight: '900' }, color: '#1e293b' }
      }
    },
    scales: {
      y: { 
        beginAtZero: true, 
        max: 100,
        grid: { color: '#F1F5F9', drawBorder: false }, 
        ticks: { font: { size: 12, weight: 'bold' }, color: '#94A3B8', callback: (v) => '%' + v } 
      },
      x: { grid: { display: false }, ticks: { font: { size: 14, weight: '900' }, color: '#1e293b', padding: 35 } }
    }
  };

  const enhancedLabelsPlugin = {
    id: 'oeeEnhancedLabels',
    afterDatasetsDraw(chart) {
      const { ctx } = chart;
      chart.data.datasets.forEach((dataset, i) => {
        const meta = chart.getDatasetMeta(i);
        meta.data.forEach((bar, index) => {
          const data = dataset.data[index];
          const label = dataset.label;
          ctx.textAlign = 'center';
          ctx.fillStyle = '#1e293b';
          ctx.font = 'bold 11px sans-serif';
          ctx.fillText('%' + data, bar.x, bar.y - 10);
          
          ctx.fillStyle = dataset.backgroundColor;
          ctx.font = '900 10px sans-serif';
          // Başlıklar değiştiği için label kontrolünü güncelledik
          let shortLabel = "";
          if(label === 'Kapasite Kullanılabilirlik') shortLabel = "KUL";
          else if(label === 'Bakım Verimlilik') shortLabel = "BAK";
          else if(label === 'Kalite Verimlilik') shortLabel = "KAL";
          else shortLabel = "OEE";

          ctx.fillText(shortLabel, bar.x, bar.base + 22);
        });
      });
    }
  };

  if (loading) return <div className="p-20 text-center font-black italic uppercase">OEE Analizi Hazırlanıyor...</div>;
  if (!reportData || reportData.ad === "Veri Bulunamadı") return <div className="p-20 text-center text-red-500 font-bold">OEE VERİSİ ALINAMADI!</div>;

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-12 font-sans text-slate-900">
      <div className="max-w-[1400px] mx-auto">

        {/* SAYFA 1: GENEL OEE ÖZETİ */}
        <div className="pdf-page-break mt-[20px] mb-24 pt-16">
          <h2 className="text-3xl font-black text-slate-900 uppercase italic mb-16 text-center tracking-tight border-b-4 border-indigo-600 inline-block w-full pb-4">
            {reportData.ad}
          </h2>
          <div className="grid grid-cols-4 gap-8">
            {[
              { v: reportData.kullanilabilirlik, l: 'Kapasite Kullanılabilirlik', c: '#3B82F6' },
              { v: reportData.performans, l: 'Bakım Verimlilik', c: '#10B981' },
              { v: reportData.kalite, l: 'Kalite Verimlilik', c: '#F59E0B' },
              { v: reportData.oeeDegeri, l: 'TOPLAM OEE', c: '#6366F1' }
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center">
                <div className="h-44 w-44 relative mb-6">
                  <Doughnut data={getDoughnutData(item.v, item.c)} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className={`text-3xl font-black italic ${i === 3 ? 'text-indigo-600' : ''}`}>%{item.v}</span>
                  </div>
                </div>
                <p className={`text-xs font-black uppercase text-center max-w-[140px] ${i === 3 ? 'text-indigo-600' : 'text-slate-500'}`}>{item.l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* SAYFA 2: ŞUBELER KIYASLAMASI */}
        <div className="pdf-page-break mt-[50px] mb-32 relative">
          <div className="mb-12 px-6">
            <h3 className="text-4xl font-black text-slate-900 uppercase italic tracking-tighter">Şube Bazlı OEE Analizi</h3>
            <p className="text-lg font-bold text-slate-400 uppercase tracking-[0.2em] mt-2">Bölüm Performans Kıyaslaması</p>
          </div>
          <div className="bg-white p-10 rounded-[4rem] border border-slate-200 shadow-2xl relative overflow-hidden">
            <div className="h-[520px] w-full">
              <Bar
                data={{
                  labels: reportData.altDetaylar.map(x => x.ad),
                  datasets: [
                    { label: 'Kapasite Kullanılabilirlik', data: reportData.altDetaylar.map(x => x.kullanilabilirlik), backgroundColor: '#3B82F6' },
                    { label: 'Bakım Verimlilik', data: reportData.altDetaylar.map(x => x.performans), backgroundColor: '#10B981' },
                    { label: 'Kalite Verimlilik', data: reportData.altDetaylar.map(x => x.kalite), backgroundColor: '#F59E0B' },
                    { label: 'OEE', data: reportData.altDetaylar.map(x => x.oeeDegeri), backgroundColor: '#6366F1' }
                  ].map(ds => ({ ...ds, barThickness: 25, maxBarThickness: 35 }))
                }}
                options={commonBarOptions}
                plugins={[enhancedLabelsPlugin]}
              />
            </div>
          </div>
        </div>

        {/* SAYFA 3: ŞUBE VE HAT DETAYLARI */}
        {reportData.altDetaylar.map((sube, index) => (
          <div key={index} className="pdf-page-break mt-[100px] mb-20">
            <div className="mb-10 px-6">
              <h3 className="text-4xl font-black text-slate-900 uppercase italic">{sube.ad} - Hat OEE Detayı</h3>
            </div>
            <div className="bg-white p-10 rounded-[4rem] border border-slate-200 shadow-2xl">
              <div className="h-[500px]">
                <Bar
                  data={{
                    labels: sube.altDetaylar.map(h => h.ad),
                    datasets: [
                      { label: 'Kapasite Kullanılabilirlik', data: sube.altDetaylar.map(h => h.kullanilabilirlik), backgroundColor: '#3B82F6' },
                      { label: 'Bakım Verimlilik', data: sube.altDetaylar.map(h => h.performans), backgroundColor: '#10B981' },
                      { label: 'Kalite Verimlilik', data: sube.altDetaylar.map(h => h.kalite), backgroundColor: '#F59E0B' },
                      { label: 'OEE', data: sube.altDetaylar.map(h => h.oeeDegeri), backgroundColor: '#6366F1' }
                    ].map(ds => ({ ...ds, barThickness: 20, maxBarThickness: 30 }))
                  }}
                  options={commonBarOptions}
                  plugins={[enhancedLabelsPlugin]}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OeeDashboard;