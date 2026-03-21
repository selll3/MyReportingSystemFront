import React, { useEffect, useState } from 'react';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, Title, Tooltip, Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const DowntimeDashboard = () => {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);

 useEffect(() => {
    const fetchData = async () => {
      try {
        // Dinamik Tarih: Şu anki ayı ve yılı alır
        const simdi = new Date();
        const ay = simdi.getMonth() + 1; // 0-11 arası döner, Mart için 3 olur
        const yil = simdi.getFullYear(); // 2026 olur

        // Endpoint kısmını sayfanıza göre güncelleyin
        // Örn: /api/Report/downtime veya /api/Report/capacity vb.
        const response = await fetch(`http://localhost:5215/api/Report/downtime?ay=${ay}&yil=${yil}`);
        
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

  // Kapasite sayfasıyla aynı görsel yapı (Renkler Duruş içeriğine göre uyarlandı)
  const getDoughnutData = (value, total, color) => ({
    datasets: [{
      data: [value, (total - value < 0 ? 0 : total - value)],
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
        labels: { boxWidth: 12, boxHeight: 12, font: { size: 12, weight: '900' }, padding: 30, color: '#1e293b' }
      }
    },
    scales: {
      y: { beginAtZero: true, grid: { color: '#F1F5F9', drawBorder: false }, ticks: { font: { size: 12, weight: 'bold' }, color: '#94A3B8' } },
      x: { grid: { display: false }, ticks: { font: { size: 14, weight: '900' }, color: '#1e293b', maxRotation: 0, minRotation: 0, padding: 35 } }
    }
  };

  const enhancedLabelsPlugin = {
    id: 'downtimeEnhancedLabels',
    afterDatasetsDraw(chart) {
      const { ctx } = chart;
      chart.data.datasets.forEach((dataset, i) => {
        const meta = chart.getDatasetMeta(i);
        meta.data.forEach((bar, index) => {
          const data = dataset.data[index];
          const label = dataset.label;
          ctx.textAlign = 'center';
          ctx.fillStyle = '#1e293b';
          ctx.font = 'bold 12px sans-serif';
          ctx.fillText(data, bar.x, bar.y - 12);
          ctx.fillStyle = dataset.backgroundColor;
          ctx.font = '900 11px sans-serif';
          // Label kısaltmaları (Duruş için)
          const shortLabel = label === 'Planlı Adet' ? 'PLN' : label === 'Plansız Adet' ? 'PLS' : 'SRE';
          ctx.fillText(shortLabel, bar.x, bar.base + 22);
        });
      });
    }
  };

  if (loading) return <div className="p-20 text-center font-black">DURUŞ RAPORU YÜKLENİYOR...</div>;
  if (!reportData || reportData.ad === "Veri Bulunamadı") return <div className="p-20 text-center text-red-500 font-bold">VERİ BULUNAMADI!</div>;

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-12 font-sans text-slate-900">
      <div className="max-w-[1400px] mx-auto">

        {/* SAYFA 1: GENEL DURUŞ ÖZETİ */}
        <div className="pdf-page-break mt-[20px] mb-24 pt-16">
          <h2 className="text-3xl font-black text-slate-900 uppercase italic mb-16 text-center tracking-tight">
            {reportData.ad}
          </h2>
          <div className="grid grid-cols-3 gap-12">
            {[
              { v: reportData.planliDurusAdet, t: (reportData.planliDurusAdet + reportData.plansizDurusAdet), l: 'Planlı Duruş Adedi', c: '#3B82F6' },
              { v: reportData.plansizDurusAdet, t: (reportData.planliDurusAdet + reportData.plansizDurusAdet), l: 'Plansız Duruş Adedi', c: '#EF4444' },
              { v: Math.round(reportData.planliDurusSuresi + reportData.plansizDurusSuresi), t: 1000, l: 'Toplam Duruş (Dakika)', c: '#16f987' }
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center">
                <div className="h-44 w-44 relative mb-8">
                  <Doughnut data={getDoughnutData(item.v, item.t, item.c)} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-black italic">{item.v}</span>
                  </div>
                </div>
                <p className="text-base font-bold text-slate-600 text-center leading-snug max-w-[220px]">{item.l}</p>
              </div>
            ))}
          </div>
        </div>

        {/* SAYFA 2: ŞUBELER KIYASLAMASI */}
        <div className="pdf-page-break mt-[50px] mb-32 relative">
          <div className="mb-12 px-6">
            <h3 className="text-4xl font-black text-slate-900 uppercase italic tracking-tighter">Şube Bazlı Duruş Performansı</h3>
            <p className="text-lg font-bold text-slate-400 uppercase tracking-[0.2em] mt-4">Planlı ve Plansız Duruş Analizi</p>
          </div>
          <div className="bg-white p-12 rounded-[4rem] border border-slate-200 shadow-2xl relative overflow-hidden">
            <div className="h-[520px] w-full">
              <Bar
                data={{
                  labels: reportData.altDetaylar.map(x => x.ad),
                  datasets: [
                    { label: 'Planlı Adet', data: reportData.altDetaylar.map(x => x.planliDurusAdet), backgroundColor: '#3B82F6' },
                    { label: 'Plansız Adet', data: reportData.altDetaylar.map(x => x.plansizDurusAdet), backgroundColor: '#EF4444' },
                    { label: 'Duruş Süre', data: reportData.altDetaylar.map(x => Math.round(x.planliDurusSuresi + x.plansizDurusSuresi)), backgroundColor: '#16f987' }
                  ].map(ds => ({ ...ds, barThickness: 35, maxBarThickness: 50 }))
                }}
                options={commonBarOptions}
                plugins={[enhancedLabelsPlugin]}
              />
            </div>
          </div>
        </div>

        {/* SAYFA 3 VE SONRASI: ŞUBE DETAYLARI (HATLAR) */}
        {reportData.altDetaylar.map((sube, index) => (
          <div key={index} className="pdf-page-break mt-[100px] mb-20 relative">
            <div className="mb-12 px-6">
              <h3 className="text-4xl font-black text-slate-900 uppercase italic tracking-tighter">{sube.ad} Üretim Hatları</h3>
              <p className="text-lg font-bold text-slate-400 uppercase tracking-[0.2em] mt-4">Hat Bazlı Duruş Detayları</p>
            </div>
            <div className="bg-white p-12 rounded-[4rem] border border-slate-200 shadow-2xl relative overflow-hidden">
              <div className="h-[520px] w-full">
                <Bar
                  data={{
                    labels: sube.altDetaylar.map(h => h.ad),
                    datasets: [
                      { label: 'Planlı Adet', data: sube.altDetaylar.map(h => h.planliDurusAdet), backgroundColor: '#3B82F6' },
                      { label: 'Plansız Adet', data: sube.altDetaylar.map(h => h.plansizDurusAdet), backgroundColor: '#EF4444' },
                      { label: 'Duruş Süre', data: sube.altDetaylar.map(h => Math.round(h.planliDurusSuresi + h.plansizDurusSuresi)), backgroundColor: '#16f987' }
                    ].map(ds => ({ ...ds, barThickness: 30, maxBarThickness: 45 }))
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

export default DowntimeDashboard;