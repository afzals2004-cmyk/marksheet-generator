import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import MarksheetTemplate from './components/MarksheetTemplate';
import { generateSampleData } from './utils/sampleData';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import JSZip from 'jszip';

function App() {
  const [students, setStudents] = useState([]);
  const [selectedCollege, setSelectedCollege] = useState('csc');

  const batchDownload = async () => {
    if (students.length === 0) return;
    
    alert('Started Generating ' + students.length + ' Marksheets. This may take a few moments...');
    
    const zip = new JSZip();
    
    for (let i = 0; i < students.length; i++) {
      const student = students[i];
      const element = document.getElementById(`marksheet-preview-${student.id}`);
      if (!element) continue;
      
      element.style.transform = 'scale(1)';
      const canvas = await html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      pdf.addImage(imgData, 'PNG', 0, 0, 210, 297);
      
      const pdfBlob = pdf.output('blob');
      zip.file(`Marksheet_${student.prn}.pdf`, pdfBlob);
    }
    
    zip.generateAsync({ type:"blob" }).then(function(content) {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(content);
      link.download = `Batch_${selectedCollege.toUpperCase()}_Marksheets_${new Date().getTime()}.zip`;
      link.click();
    });
  };

  window.batchDownload = batchDownload;

  return (
    <>
      <Dashboard 
        students={students} 
        setStudents={setStudents} 
        generateSample={generateSampleData}
        selectedCollege={selectedCollege}
        setSelectedCollege={setSelectedCollege}
      />

      <div style={{ position: 'fixed', top: '200vh', left: 0, opacity: 0, pointerEvents: 'none', zIndex: -9999 }}>
        {students.map(student => (
          <div id={`marksheet-preview-${student.id}`} key={student.id} style={{ position: 'absolute', top: 0, left: 0 }}>
             <MarksheetTemplate student={student} collegeId={selectedCollege} />
          </div>
        ))}
      </div>
    </>
  );
}

export default App;
