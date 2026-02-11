"use client";
import { useState } from 'react';

export default function Home() {
  const [formData, setFormData] = useState({
    fullName: '', age: '', height: '', weight: '', bloodGroup: 'A+', phone: '' 
  });
  const [files, setFiles] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    selectedFiles.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFiles(prev => [...prev, {
          name: file.name,
          base64: reader.result.split(',')[1],
          type: file.type
        }]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAnalysis(null);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, files: files }),
      });
      const result = await res.json();
      if (result.success) setAnalysis(result.data);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = "w-full p-4 bg-white/50 backdrop-blur-md rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition-all outline-none text-slate-700";

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
      <div className="flex flex-col lg:flex-row min-h-screen">
        
        {/* LEFT SIDE: FORM PANEL */}
        <aside className="lg:w-[400px] bg-white border-r border-slate-100 p-8 lg:fixed lg:h-full overflow-y-auto z-10 shadow-xl">
          <div className="mb-10">
            <h1 className="text-3xl font-black text-emerald-600 tracking-tight">Ayumithra <span className="text-slate-300 font-light">PRO</span></h1>
            <p className="text-slate-400 text-sm mt-1">AI Prescription & Lab Analysis</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase text-slate-400 ml-1">Personal Info</label>
              <input name="fullName" placeholder="Full Name" onChange={handleChange} className={inputStyle} required />
              <div className="grid grid-cols-2 gap-3">
                <input name="age" type="number" placeholder="Age" onChange={handleChange} className={inputStyle} required />
                <select name="bloodGroup" onChange={handleChange} className={inputStyle}>
                  {['A+', 'B+', 'O+', 'AB+', 'A-', 'B-', 'O-', 'AB-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase text-slate-400 ml-1">Contact for Reminders</label>
              <input name="phone" type="tel" placeholder="+1 234 567 890" onChange={handleChange} className={inputStyle} required />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase text-slate-400 ml-1">Vitals</label>
              <div className="grid grid-cols-2 gap-3">
                <input name="height" type="number" placeholder="H (cm)" onChange={handleChange} className={inputStyle} required />
                <input name="weight" type="number" placeholder="W (kg)" onChange={handleChange} className={inputStyle} required />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black uppercase text-slate-400 ml-1">Medical Docs ({files.length})</label>
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 bg-slate-50 hover:bg-emerald-50 transition-colors">
                <input type="file" multiple accept="image/*,application/pdf" onChange={handleFileChange} className="text-xs w-full cursor-pointer" />
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {files.map((f, i) => (
                  <div key={i} className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg text-[10px] font-bold border border-emerald-100">
                    <span className="truncate max-w-[80px]">{f.name}</span>
                    <button type="button" onClick={() => removeFile(i)} className="text-emerald-400 hover:text-red-500">✕</button>
                  </div>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black shadow-lg shadow-emerald-100 transition-all active:scale-95 disabled:bg-slate-300">
              {loading ? 'ANALYZING DOCS...' : 'GENERATE MULTI-REPORT'}
            </button>
          </form>
        </aside>

        {/* RIGHT SIDE: DASHBOARD */}
        <main className="flex-1 lg:ml-[400px] p-6 lg:p-12">
          {!analysis ? (
            <div className="h-full flex flex-col items-center justify-center opacity-30 py-20">
              <div className="text-8xl mb-4">📂</div>
              <h2 className="text-2xl font-black text-center">Ready for Multi-File Analysis</h2>
              <p className="text-center">Upload prescriptions or lab reports for analysis.</p>
            </div>
          ) : (
            <div className="max-w-5xl mx-auto animate-in fade-in slide-in-from-right-10 duration-500">
              
              {/* Profile Summary Card */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-900 text-white p-10 rounded-[2rem] mb-8 shadow-2xl">
                <div>
                  <h2 className="text-4xl font-black">{analysis?.fullName}</h2>
                  <div className="flex gap-4 mt-2 opacity-60 font-bold text-sm uppercase tracking-widest">
                    <span>Age: {formData.age}</span>
                    <span>Blood: {formData.bloodGroup}</span>
                    <span>Contact: {formData.phone}</span>
                  </div>
                </div>
                <div className="mt-6 md:mt-0 text-center px-8 py-4 bg-white/10 rounded-2xl backdrop-blur-md border border-white/20">
                  <p className="text-[10px] font-black opacity-50 uppercase mb-1">BMI Index</p>
                  <p className="text-5xl font-black text-emerald-400">{analysis?.bmi}</p>
                </div>
              </div>

              {/* NEW: Medication & Tablet Reminders */}
              {analysis?.analysisResult?.medications?.length > 0 && (
                <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 mb-8">
                  <h3 className="text-lg font-black text-slate-800 flex items-center gap-2 mb-6">
                    <span className="p-2 bg-blue-50 rounded-lg text-sm">💊</span> Tablet Schedule
                  </h3>
                  <div className="space-y-4">
                    {analysis.analysisResult.medications.map((med, i) => (
                      <div key={i} className="flex flex-col md:flex-row md:items-center justify-between p-5 bg-blue-50/50 rounded-2xl border border-blue-100">
                        <div>
                          <p className="font-black text-slate-800 text-lg">{med.name}</p>
                          <p className="text-sm text-slate-500 font-bold">{med.dosage} — {med.duration}</p>
                        </div>
                        <div className="flex gap-2 mt-3 md:mt-0">
                          {med.timing.map((time, idx) => (
                            <span key={idx} className="bg-white px-4 py-2 rounded-full text-[10px] font-black text-blue-600 border border-blue-200 shadow-sm uppercase">
                              ⏰ {time}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                    <button 
                      onClick={async () => {
                        // This triggers your backend SMS service
                        await fetch('/api/schedule-reminders', {
                          method: 'POST',
                          body: JSON.stringify({ phone: formData.phone, meds: analysis.analysisResult.medications })
                        });
                        alert(`Reminders activated for ${formData.phone}!`);
                      }}
                      className="w-full mt-4 py-3 bg-slate-900 text-white rounded-xl font-bold text-sm hover:bg-black transition-all"
                    >
                      ACTIVATE PHONE REMINDERS (SMS)
                    </button>
                  </div>
                </section>
              )}

              {/* Lab Metrics Scorecard */}
              {analysis?.analysisResult?.labMetrics?.length > 0 && (
                <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 mb-8">
                  <h3 className="text-lg font-black text-slate-800 flex items-center gap-2 mb-6">
                    <span className="p-2 bg-indigo-50 rounded-lg text-sm">🧪</span> Lab Findings
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {analysis.analysisResult.labMetrics.map((lab, i) => (
                      <div key={i} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{lab.parameter}</p>
                          <p className="text-xl font-black text-slate-800">{lab.value}</p>
                          <p className="text-[10px] font-bold text-slate-400 mt-1">Normal: {lab.range}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase ${
                          lab.status === 'High' ? 'bg-rose-100 text-rose-600' : 
                          lab.status === 'Low' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'
                        }`}>{lab.status}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Nutrition Plan */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {['morning', 'afternoon', 'evening'].map((time) => (
                  <div key={time} className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 group hover:shadow-xl transition-all">
                    <h4 className="font-black uppercase text-xs tracking-widest text-emerald-600 mb-6">{time} Plan</h4>
                    <ul className="space-y-3 mb-6">
                      {analysis?.analysisResult?.dietPlan?.[time]?.meals?.map((meal, i) => (
                        <li key={i} className="text-sm font-bold text-slate-600 flex gap-2">
                          <span className="text-emerald-400">•</span> {meal}
                        </li>
                      ))}
                    </ul>
                    <div className="pt-4 border-t border-slate-50 flex justify-between items-center text-slate-900 font-black">
                      <span className="text-[10px] text-slate-300 uppercase tracking-widest">Target</span>
                      <span>{analysis?.analysisResult?.dietPlan?.[time]?.calories} kcal</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Risks & Suggestions */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-rose-50 p-10 rounded-[2.5rem] border border-rose-100">
                  <h3 className="text-rose-600 font-black text-xs uppercase mb-6 tracking-widest">Risk Analysis</h3>
                  <ul className="space-y-4">
                    {analysis?.analysisResult?.potentialDiseases?.map((risk, i) => (
                      <li key={i} className="flex gap-4 items-start text-rose-900 font-bold text-sm leading-relaxed">
                        <span className="w-2 h-2 mt-1.5 rounded-full bg-rose-400 shrink-0" /> {risk}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-emerald-50 p-10 rounded-[2.5rem] border border-emerald-100">
                  <h3 className="text-emerald-600 font-black text-xs uppercase mb-6 tracking-widest">Medical Suggestions</h3>
                  <ul className="space-y-4">
                    {analysis?.analysisResult?.medicalTreatment?.map((tip, i) => (
                      <li key={i} className="flex gap-4 items-start text-emerald-900 font-bold text-sm leading-relaxed">
                        <span className="w-2 h-2 mt-1.5 rounded-full bg-emerald-400 shrink-0" /> {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}