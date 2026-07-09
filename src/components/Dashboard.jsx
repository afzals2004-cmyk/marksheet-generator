import React, { useState, useEffect } from 'react';
import { UploadCloud, CheckCircle, Download, FileText, LayoutDashboard, Users, Award, ShieldCheck, Building, TrendingUp, AlertTriangle, Eye, X, BookOpen, RefreshCw, Trash2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import * as XLSX from 'xlsx';
import { transformExcelData } from '../utils/gradingEngine';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import MarksheetTemplate from './MarksheetTemplate';

const COLORS = ['#4f46e5', '#ec4899', '#f59e0b', '#10b981', '#8b5cf6', '#3b82f6'];

const Dashboard = ({ students, setStudents, generateSample, selectedCollege, setSelectedCollege }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [previewStudent, setPreviewStudent] = useState(null);

  // Auto-Load from MySQL Database
  useEffect(() => {
    fetch('http://localhost:3000/api/students')
      .then(res => res.json())
      .then(json => {
         if(json.success && json.data.length > 0) {
             setStudents(json.data);
         }
      })
      .catch(err => console.log("Backend not connected yet."));
  }, []);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsProcessing(true);
    const reader = new FileReader();
    reader.onload = (evt) => {
      setTimeout(() => {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        
        const parsedStudents = transformExcelData(data);
        
        // Save to Database
        fetch('http://localhost:3000/api/students/bulk', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(parsedStudents)
        }).then(res => res.json()).then(json => {
            if(json.success) {
                setStudents(prev => [...prev, ...parsedStudents]);
                setIsProcessing(false);
                setActiveTab('dashboard');
            } else {
                alert("Database Error: " + json.error);
                setIsProcessing(false);
            }
        }).catch(err => {
            alert("Backend server is offline. Please run 'node server/server.js'");
            setStudents(prev => [...prev, ...parsedStudents]); // Fallback to client-side only
            setIsProcessing(false);
            setActiveTab('dashboard');
        });
      }, 1000);
    };
    reader.readAsBinaryString(file);
    e.target.value = null; // Fix identical file append bug
  };

  const downloadSinglePDF = async (student) => {
    const element = document.getElementById(`marksheet-preview-${student.id}`);
    if (!element) return;
    
    element.style.transform = 'scale(1)';
    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    pdf.addImage(imgData, 'PNG', 0, 0, 210, 297);
    pdf.save(`${selectedCollege.toUpperCase()}_Marksheet_${student.prn}.pdf`);
  };

  const resetData = async () => {
     if(window.confirm("Are you sure you want to permanently delete all parsed data from memory and database?")) {
         try {
             await fetch('http://localhost:3000/api/students', { method: 'DELETE' });
         } catch(e) {
             console.log("Local wipe only.");
         }
         setStudents([]);
         setActiveTab('dashboard');
     }
  };

  // --- Compute Advanced Analytics ---
  const passCount = students.filter(s => s.remarks === 'SUCCESSFUL').length;
  const passPercentage = students.length > 0 ? ((passCount / students.length) * 100).toFixed(1) : 0;
  
  const gradeCount = { 'O':0, 'A+':0, 'A':0, 'B+':0, 'B':0, 'C':0, 'D':0, 'F':0 };
  let totalSgpi = 0;
  let topStudent = null;

  const uniqueSemesters = [...new Set(students.map(s => s.semester))];
  const displaySemesterText = uniqueSemesters.length > 1 
     ? `VARIOUS SEMESTERS (${uniqueSemesters.join(', ')})` 
     : (uniqueSemesters.length === 1 ? `SEMESTER ${uniqueSemesters[0]} (${students[0].exam_month})` : '');

  students.forEach(s => {
      gradeCount[s.overallGrade]++;
      totalSgpi += parseFloat(s.sgpi) || 0;
      if (!topStudent || parseFloat(s.sgpi) > parseFloat(topStudent.sgpi)) {
          topStudent = s;
      }
  });

  const avgSgpi = students.length > 0 ? (totalSgpi / students.length).toFixed(2) : 0;

  const chartData = Object.keys(gradeCount)
    .filter(g => gradeCount[g] > 0 || g === 'O' || g === 'F')
    .map(g => ({ grade: g, count: gradeCount[g] }));

  const pieData = [
     { name: 'Passed', value: passCount },
     { name: 'Failed', value: students.length - passCount }
  ];
  const pieColors = ['var(--success)', 'var(--danger)'];

  const subjectsMap = {};
  students.forEach(s => {
      s.courses.forEach(c => {
          if(!subjectsMap[c.code]) subjectsMap[c.code] = { title: c.title, total: 0, count: 0, fails: 0 };
          subjectsMap[c.code].total += c.grade_points;
          subjectsMap[c.code].count++;
          if(c.grade_points === 0) subjectsMap[c.code].fails++;
      });
  });

  const subjectData = Object.keys(subjectsMap).map(code => ({
      code, title: subjectsMap[code].title, avg: parseFloat((subjectsMap[code].total / subjectsMap[code].count).toFixed(2))
  })).sort((a,b) => b.avg - a.avg);

  const getInsights = () => {
     if(students.length === 0) return [];
     const insights = [];
     if(passPercentage < 50) insights.push({ type: 'danger', msg: 'CRITICAL: Cohort passing rate is unusually low (<50%).' });
     if(topStudent && topStudent.sgpi === '10.00') insights.push({ type: 'success', msg: `Exceptional: ${topStudent.name} achieved a perfect 10.00 SGPI!` });
     
     if(subjectData.length > 0) {
        const hardest = subjectData[subjectData.length - 1];
        if (hardest.avg < 5) {
            insights.push({ type: 'warning', msg: `${hardest.title} is the highest failure point (Avg: ${hardest.avg}).`});
        }
     }
     return insights;
  };
  const insights = getInsights();


  const NavItem = ({ id, icon: Icon, label }) => (
    <div 
      onClick={() => setActiveTab(id)}
      style={{ 
        display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 20px', 
        background: activeTab === id ? 'white' : 'transparent', 
        borderRadius: '12px', 
        color: activeTab === id ? 'var(--primary)' : 'var(--text-main)', 
        cursor: 'pointer', transition: '0.3s ease', fontWeight: activeTab === id ? 700 : 500,
        boxShadow: activeTab === id ? '0 4px 15px rgba(0,0,0,0.05)' : 'none'
      }}
    >
       <Icon size={20} /> <span style={{fontSize: '1.05rem'}}>{label}</span>
    </div>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', position: 'relative' }}>
      
      {/* Full-Screen Preview Modal */}
      {previewStudent && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(15, 23, 42, 0.9)', backdropFilter: 'blur(10px)',
          display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem', overflowY: 'auto',
          animation: 'fadeIn 0.3s ease-out'
        }}>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', background: 'white', padding: '1rem 2rem', borderRadius: '16px', boxShadow: '0 10px 40px rgba(0,0,0,0.2)' }}>
             <button className="btn btn-secondary" onClick={() => setPreviewStudent(null)}>
               <X size={18} /> Close Preview
             </button>
             <button className="btn btn-primary" onClick={() => { downloadSinglePDF(previewStudent); setPreviewStudent(null); }}>
               <Download size={18} /> Download This PDF
             </button>
          </div>
          <div style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.5)', transform: 'scale(0.85)', transformOrigin: 'top center' }}>
             <MarksheetTemplate student={previewStudent} collegeId={selectedCollege} />
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className="sidebar" style={{ width: '300px', padding: '2.5rem 1.5rem', display: 'flex', flexDirection: 'column', height: '100vh', position: 'sticky', top: 0 }}>
         <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '3rem', padding: '0 10px' }}>
            <div style={{ padding: '12px', background: 'linear-gradient(135deg, var(--primary), var(--accent))', borderRadius: '14px', color: 'white', boxShadow: '0 8px 20px rgba(79, 70, 229, 0.3)' }}>
               <ShieldCheck size={28} />
            </div>
            <div>
               <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>AutoGrade</h2>
               <p style={{ fontSize: '0.8rem', color: 'var(--primary)', margin: 0, letterSpacing: '2px', textTransform:'uppercase', fontWeight: 600 }}>Enterprise AI</p>
            </div>
         </div>

         <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <NavItem id="dashboard" icon={LayoutDashboard} label="Live Dashboard" />
            <NavItem id="students" icon={Users} label="Student Register" />
            <NavItem id="certificates" icon={Award} label="Certificate Engine" />
            <div style={{height: '2px', background: 'rgba(0,0,0,0.05)', margin: '10px 0'}}></div>
            <NavItem id="guide" icon={BookOpen} label="System Guide" />
         </nav>

         {students.length > 0 && (
           <div style={{ marginTop: 'auto', paddingTop: '2rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button onClick={resetData} className="btn" style={{ width: '100%', background: 'rgba(239, 68, 68, 0.05)', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '0.8rem', fontSize: '0.9rem' }}>
                 <Trash2 size={16} /> Reset Data
              </button>
              <label className="btn" style={{ cursor: 'pointer', width: '100%', background: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary)', border: '1px solid rgba(79, 70, 229, 0.2)', padding: '0.8rem', fontSize: '0.9rem' }}>
                 <UploadCloud size={16} /> Append Data
                 <input type="file" accept=".xlsx, .xls" style={{ display: 'none' }} onChange={handleFileUpload} />
              </label>
           </div>
         )}
      </aside>

      {/* Main Content Area */}
      <main style={{ flex: 1, padding: '3rem 4rem', overflowY: 'auto' }}>
        
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
           <div>
              <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: 0, color: 'var(--text-main)', textTransform: 'capitalize' }}>
                 {activeTab === 'dashboard' ? 'Analytics Intelligence Overview' : activeTab.replace('-', ' ')}
              </h1>
              <p style={{ color: 'var(--text-muted)', margin: '8px 0 0 0', fontSize: '1.1rem', fontWeight: 500 }}>
                 {activeTab === 'guide' 
                   ? 'System Documentation & User Manual'
                   : (students.length > 0 
                       ? `Cohort Analysis • ${displaySemesterText}` 
                       : 'Intelligent Result Processing Module')
                 }
              </p>
           </div>
           
           {students.length > 0 && activeTab !== 'guide' && (
             <button className="btn btn-primary" onClick={() => window.batchDownload()} style={{padding: '1rem 2rem', fontSize: '1.1rem'}}>
                <Download size={20} /> Export Batch (.ZIP)
             </button>
           )}
        </header>

        {/* GUIDE TAB CONTENT */}
        {activeTab === 'guide' && (
           <div className="glass-panel" style={{ padding: '3rem', maxWidth: '900px', animation: 'fadeIn 0.5s ease-out' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', borderBottom: '2px solid rgba(0,0,0,0.05)', paddingBottom: '1.5rem', marginBottom: '2rem' }}>
                 <div style={{ padding: '12px', background: 'var(--success-bg)', color: 'var(--success)', borderRadius: '12px' }}><BookOpen size={28}/></div>
                 <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>AutoGrade System Guide</h2>
              </div>
              
              <div style={{ color: 'var(--text-main)', fontSize: '1.1rem', lineHeight: 1.6 }}>
                 <h3 style={{ color: 'var(--primary)', marginBottom: '10px', fontSize: '1.3rem', fontWeight: 700 }}>1. How to Use the System</h3>
                 <p style={{ marginBottom: '20px' }}>
                   AutoGrade is designed to ingest raw student assessment arrays and autonomously grade, categorize, and export physical credentials. 
                   To begin, go to the <b>Dashboard</b> tab and click <b>Generate Test File</b> to download a compliant `.xlsx` schema, or upload your own file following the same column headers.
                 </p>

                 <h3 style={{ color: 'var(--primary)', marginBottom: '10px', fontSize: '1.3rem', fontWeight: 700 }}>2. The Grading Engine (Mumbai University Std)</h3>
                 <p style={{ marginBottom: '20px' }}>
                   The internal algorithm maps literal sub-grades (O, A+, A, B+, B, C, D, F) into a precise 10-point Zero Credit Grade (ZCG) system. 
                   For every subject, the engine processes: `[Earned Credits] × [Grade Point] = [CG]`. 
                   The sum of all CGs divided by the total Credits yields the final automated <b>SGPI</b>.
                 </p>

                 <h3 style={{ color: 'var(--primary)', marginBottom: '10px', fontSize: '1.3rem', fontWeight: 700 }}>3. Live Preview & Certificate Engine</h3>
                 <p style={{ marginBottom: '20px' }}>
                   Navigate to the <b>Certificate Engine</b> tab to visually inspect generated documents. Click the <b>View</b> button to launch a pixel-perfect overlay simulating the physical A4 grade card. Each certificate embeds a <b>secure QR code</b> linking to the verification framework.
                 </p>

                 <h3 style={{ color: 'var(--primary)', marginBottom: '10px', fontSize: '1.3rem', fontWeight: 700 }}>4. Appending Multiple Datasets & System Reset</h3>
                 <p style={{ marginBottom: '20px' }}>
                   The engine supports multi-dataset merging. If you want to merge multiple Excel files into a single batch (e.g. linking Semester 1 data with Semester 2 data), click the blue <b>Append Data</b> button. To securely wipe all records from memory and start entirely fresh, click the red <b>Reset Data</b> button.
                 </p>
                 
                 <div style={{ background: 'var(--success-bg)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '1.5rem', borderRadius: '12px', marginTop: '3rem', display: 'flex', gap: '15px', alignItems: 'center' }}>
                    <ShieldCheck size={32} color="var(--success)" />
                    <div>
                      <h4 style={{ margin: '0 0 5px 0', color: 'var(--success)', fontSize: '1.1rem' }}>Enterprise Final-Year Core</h4>
                      <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-main)' }}>System Built & Optimized entirely using React JSX, HTML2Canvas, and SheetJS for advanced client-side processing.</p>
                    </div>
                 </div>
              </div>
           </div>
        )}


        {/* Empty State / Upload Zone */}
        {students.length === 0 && activeTab !== 'guide' && (
           <div className="glass-panel" style={{ padding: '4rem', textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
              <div style={{ position: 'relative', width: '100px', height: '100px', margin: '0 auto 2rem' }}>
                 <div style={{ position: 'absolute', inset: 0, background: 'var(--primary)', borderRadius: '50%', opacity: 0.1, animation: 'pulse-ring 2s infinite' }}></div>
                 <div style={{ 
                    position: 'absolute', inset: 0, background: 'white', borderRadius: '50%', 
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 10px 25px rgba(79, 70, 229, 0.2)', zIndex: 1
                 }}>
                   <UploadCloud size={48} color="var(--primary)" />
                 </div>
              </div>
              
              <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '1rem' }}>Upload Assessment Data</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '3rem', fontSize: '1.1rem', maxWidth: '500px', margin: '0 auto 3rem', lineHeight: 1.6 }}>
                 Drop your `.xlsx` grading sheet here. The Intelligent Engine will instantly model SGPI distributions and perfectly format the certificates.
              </p>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem', textAlign: 'left' }}>
                 
                 <div>
                   <label style={{ display: 'block', color: 'var(--primary)', fontSize: '0.9rem', marginBottom: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>1. Target College Profile</label>
                   <select 
                      className="glass-input"
                      value={selectedCollege} 
                      onChange={(e) => setSelectedCollege(e.target.value)}
                   >
                     <option value="csc">Chandrabhan Sharma College of Arts, Commerce & Science</option>
                     <option value="rizvi">Rizvi College of Arts, Science and Commerce</option>
                     <option value="mithibai">Mithibai College</option>
                   </select>
                 </div>

                 <div style={{ borderTop: '2px dashed rgba(0,0,0,0.1)', paddingTop: '1.5rem', marginTop: '0.5rem' }}>
                   <label style={{ display: 'block', color: 'var(--primary)', fontSize: '0.9rem', marginBottom: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>2. Process Data File</label>
                   <div style={{ display: 'flex', gap: '1rem' }}>
                     <label className="btn btn-primary" style={{ flex: 1, padding: '1.2rem', fontSize: '1.1rem' }}>
                       Select Excel Sheet
                       <input type="file" accept=".xlsx, .xls" style={{ display: 'none' }} onChange={handleFileUpload} />
                     </label>
                     <button className="btn btn-secondary" style={{ padding: '1.2rem', fontSize: '1.1rem' }} onClick={generateSample}>
                       <FileText size={20} /> Generate Test File
                     </button>
                   </div>
                 </div>
              </div>
              
              {isProcessing && (
                <div style={{ marginTop: '3rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '15px', color: 'var(--primary)', fontWeight: 600, fontSize: '1.1rem' }}>
                   <div style={{ width: '24px', height: '24px', border: '3px solid', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                   Processing Dataset & Generating Marksheets...
                </div>
              )}
           </div>
        )}

        {/* Dashboards (Only show when data exists AND not in guide) */}
        {students.length > 0 && activeTab !== 'guide' && (
          <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
            {activeTab === 'dashboard' && (
               <div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
                     <div className="glass-panel" style={{ padding: '2rem' }}>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>Total Records</div>
                        <div style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--primary)', lineHeight: 1 }}>{students.length}</div>
                     </div>
                     <div className="glass-panel" style={{ padding: '2rem' }}>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>Passing Rate</div>
                        <div style={{ fontSize: '3rem', fontWeight: 800, color: passPercentage > 50 ? 'var(--success)' : 'var(--danger)', lineHeight: 1 }}>{passPercentage}%</div>
                     </div>
                     <div className="glass-panel" style={{ padding: '2rem' }}>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>Cohort Avg SGPI</div>
                        <div style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1 }}>{avgSgpi}</div>
                     </div>
                     <div className="glass-panel" style={{ padding: '2rem', background: 'linear-gradient(135deg, var(--primary), var(--accent))', color: 'white', border: 'none' }}>
                        <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '10px' }}>Top Performer</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: '5px' }}>{topStudent?.name.split(' ')[0]}</div>
                        <div style={{ fontSize: '1rem', fontWeight: 600, opacity: 0.9 }}>SGPI: {topStudent?.sgpi}</div>
                     </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '7fr 3fr', gap: '2rem', marginBottom: '2rem' }}>
                     <div className="glass-panel" style={{ padding: '2rem', height: '400px' }}>
                        <h3 style={{ margin: '0 0 1.5rem 0', color: 'var(--text-main)', fontSize: '1.3rem', fontWeight: 700 }}>Subject Performance Overview</h3>
                        <div style={{ width: '100%', height: 'calc(100% - 2rem)' }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={subjectData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="rgba(0,0,0,0.1)" />
                              <XAxis type="number" domain={[0, 10]} stroke="var(--text-muted)" fontWeight={600} />
                              <YAxis dataKey="code" type="category" width={80} stroke="var(--text-muted)" fontWeight={700} fontSize={13} />
                              <RechartsTooltip cursor={{fill: 'rgba(0,0,0,0.05)'}} contentStyle={{background: 'white', border: 'none', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)'}} />
                              <Bar dataKey="avg" fill="var(--primary)" barSize={24} radius={[0, 6, 6, 0]}>
                                {subjectData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                     </div>

                     <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', height: '400px' }}>
                        <h3 style={{ margin: '0 0 1.5rem 0', color: 'var(--text-main)', fontSize: '1.3rem', fontWeight: 700 }}>Cohort Distribution</h3>
                        <div style={{ flex: 1, position: 'relative' }}>
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={95} paddingAngle={8} dataKey="value" cornerRadius={8}>
                                {pieData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                                ))}
                              </Pie>
                              <RechartsTooltip contentStyle={{background: 'white', border: 'none', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', fontWeight: 600}} />
                            </PieChart>
                          </ResponsiveContainer>
                          <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                             <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)' }}>{students.length}</div>
                             <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>TOTAL</div>
                          </div>
                        </div>
                     </div>
                  </div>

                  <div className="glass-panel" style={{ padding: '2rem', height: '350px' }}>
                     <h3 style={{ margin: '0 0 1.5rem 0', color: 'var(--text-main)', fontSize: '1.3rem', fontWeight: 700 }}>SGPI Grading Normalcy Curve</h3>
                     <div style={{ width: '100%', height: 'calc(100% - 2rem)' }}>
                       <ResponsiveContainer width="100%" height="100%">
                         <AreaChart data={chartData}>
                           <defs>
                             <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                               <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.5}/>
                               <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                             </linearGradient>
                           </defs>
                           <RechartsTooltip contentStyle={{background: 'white', border: 'none', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', fontWeight: 600}} cursor={false} />
                           <Area type="monotone" dataKey="count" stroke="var(--primary)" strokeWidth={4} fillOpacity={1} fill="url(#colorCount)" />
                         </AreaChart>
                       </ResponsiveContainer>
                     </div>
                  </div>
               </div>
            )}

            {activeTab === 'students' && (
               <div className="glass-panel">
                  <div style={{ overflowX: 'auto' }}>
                    <table className="data-table">
                       <thead>
                          <tr>
                             <th>PRN</th>
                             <th>Student Name</th>
                             <th>SGPI</th>
                             <th>Grade</th>
                             <th>Status</th>
                             <th style={{textAlign: 'right'}}>Action</th>
                          </tr>
                       </thead>
                       <tbody>
                          {students.map(s => (
                             <tr key={s.id}>
                                <td><span style={{fontFamily: 'monospace', color: 'var(--text-muted)', fontSize: '1rem'}}>{s.prn}</span></td>
                                <td style={{fontWeight: 700}}>{s.name}</td>
                                <td><span style={{background: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary)', padding: '6px 12px', borderRadius: '8px', fontWeight: 800}}>{s.sgpi}</span></td>
                                <td style={{fontWeight: 800, fontSize: '1.1rem', color: s.overallGrade === 'F' ? 'var(--danger)' : 'var(--success)'}}>{s.overallGrade}</td>
                                <td>
                                   {s.remarks === 'SUCCESSFUL' ? 
                                     <span style={{color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700}}><CheckCircle size={16}/> Passed</span> : 
                                     <span style={{color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700}}><AlertTriangle size={16}/> Failed</span>
                                   }
                                </td>
                                <td style={{textAlign: 'right'}}>
                                   <button onClick={() => setPreviewStudent(s)} className="btn btn-secondary" style={{ padding: '0.6rem 1rem', fontSize: '0.9rem' }}>
                                      <Eye size={16} /> View
                                   </button>
                                </td>
                             </tr>
                          ))}
                       </tbody>
                    </table>
                  </div>
               </div>
            )}

            {activeTab === 'certificates' && (
               <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '2rem' }}>
                  {students.map(s => (
                    <div key={s.id} className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column' }}>
                       <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '2rem' }}>
                         <div style={{ width: '56px', height: '56px', borderRadius: '16px', background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', boxShadow: '0 8px 20px rgba(79, 70, 229, 0.3)' }}>
                           <Award size={28} />
                         </div>
                         <div>
                            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--text-main)', marginBottom: '4px' }}>{s.name}</div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{s.prn}</div>
                         </div>
                       </div>
                       
                       <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', fontSize: '0.95rem', background: 'rgba(0,0,0,0.03)', padding: '12px', borderRadius: '12px' }}>
                          <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>Result: <b style={{color: 'var(--text-main)'}}>{s.sgpi} ({s.overallGrade})</b></span>
                          <span style={{ color: 'var(--success)', fontWeight: 700 }}>VERIFIED</span>
                       </div>

                       <div style={{ display: 'flex', gap: '10px', marginTop: 'auto' }}>
                         <button onClick={() => setPreviewStudent(s)} className="btn btn-secondary" style={{ flex: 1, padding: '0.8rem', fontSize: '0.95rem' }}>
                           <Eye size={18} /> View
                         </button>
                         <button onClick={() => downloadSinglePDF(s)} className="btn btn-primary" style={{ flex: 1, padding: '0.8rem', fontSize: '0.95rem' }}>
                           <Download size={18} /> Get PDF
                         </button>
                       </div>
                    </div>
                  ))}
               </div>
            )}
          </div>
        )}
      </main>
      
      <style>{`
        @keyframes spin { 100% { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};

export default Dashboard;
