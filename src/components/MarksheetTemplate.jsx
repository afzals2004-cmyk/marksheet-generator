import React, { forwardRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';

const colleges = {
  csc: {
    name: "CHANDRABHAN SHARMA COLLEGE OF ARTS, COMMERCE & SCIENCE",
    trust: "SMT. DURGADEVI SHARMA CHARITABLE TRUST'S",
    address: "Powai Vihar, Powai, Mumbai - 400 076.",
    accreditation: "NAAC RE-ACCREDITED 'A' GRADE (CGPA 3.10)",
    shortName: "CSC"
  },
  rizvi: {
    name: "RIZVI COLLEGE OF ARTS, SCIENCE AND COMMERCE",
    trust: "RIZVI EDUCATION SOCIETY'S",
    address: "Rizvi Complex, Carter Road, Bandra (West), Mumbai - 400 050.",
    accreditation: "NAAC ACCREDITED 'B' GRADE",
    shortName: "RIZVI"
  },
  mithibai: {
    name: "MITHIBAI COLLEGE OF ARTS, CHAUHAN INSTITUTE OF SCIENCE",
    trust: "SHRI VILE PARLE KELAVANI MANDAL'S",
    address: "Vile Parle (West), Mumbai - 400 056.",
    accreditation: "NAAC RE-ACCREDITED 'A' GRADE (CGPA 3.57)",
    shortName: "MITHIBAI"
  }
};

const MarksheetTemplate = forwardRef(({ student, collegeId = 'csc' }, ref) => {
  if (!student) return null;

  const collegeInfo = colleges[collegeId] || colleges.csc;

  const qrData = `Verified ${collegeInfo.shortName}: ${student.name}\nPRN: ${student.prn}\nSGPI: ${student.sgpi}\nGrade: ${student.overallGrade}\nResult: ${student.remarks}`;

  return (
    <div className="marksheet-wrapper" ref={ref}>
      <div className="marksheet-border">
        
        {/* Transparent College Seal Watermark */}
        <img src="/seal.png" className="watermark" alt="" />
        
        <div className="ms-header">
          <div className="ms-header-flex">
             <img src="/logo.png" alt="Logo" className="ms-college-logo" />
             <div className="ms-header-text">
                <h3>{collegeInfo.trust}</h3>
                <h1>{collegeInfo.name}</h1>
                <h2>(Affiliated To The University of Mumbai)</h2>
                <h2 style={{fontWeight: 'normal', marginTop: '2px'}}>{collegeInfo.address}</h2>
                <div style={{fontSize: '11px', textDecoration: 'underline', marginTop: '4px', fontWeight: 'bold'}}>{collegeInfo.accreditation}</div>
             </div>
             {/* Small right side box for photo or spacing */}
             <div style={{width: '70px', height: '90px', border: '1px solid #94a3b8', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'9px', color:'#64748b'}}>
               Photograph
             </div>
          </div>
          <div className="ms-grade-card-title">GRADE CARD</div>
        </div>

        <div className="ms-info-grid">
           <div>Student Id: <span className="ms-grade-val">{student.id.replace('STD-', '')}</span></div>
           <div></div>
        </div>

        <table className="ms-table">
          <tbody>
            <tr>
              <th colSpan="5" className="text-left" style={{backgroundColor: '#cbd5e1'}}>PROGRAMME : BACHELOR OF SCIENCE ( INFORMATION TECHNOLOGY )</th>
              <th colSpan="5" style={{backgroundColor: '#cbd5e1'}}>SEMESTER : {student.semester}</th>
            </tr>
            <tr>
              <th>PRN / Reg. No.</th>
              <th>Examination Seat No.</th>
              <th colSpan="4">Name of the Learner</th>
              <th colSpan="4">Month & Year of Examination</th>
            </tr>
            <tr>
              <td className="ms-grade-val">{student.prn}</td>
              <td className="ms-grade-val">{student.seat_no}</td>
              <td colSpan="4" className="text-left" style={{paddingLeft: '10px'}}><b>/ {student.name.toUpperCase()}</b></td>
              <td colSpan="4"><b>{student.exam_month}</b></td>
            </tr>
            <tr>
              <th rowSpan="2" style={{width: '10%'}}>Course<br/>Code</th>
              <th rowSpan="2" style={{width: '35%'}}>Course Title</th>
              <th rowSpan="2" style={{width: '6%'}}>Course<br/>Credits</th>
              <th colSpan="3">Grade</th>
              <th rowSpan="2" style={{width: '6%'}}>Credits<br/>Earned<br/>(C)</th>
              <th rowSpan="2" style={{width: '6%'}}>Grade<br/>Points<br/>(G)</th>
              <th rowSpan="2" style={{width: '8%'}}>CG=<br/>C x G</th>
              <th rowSpan="2" style={{width: '10%'}}>SGPI=<br/>&Sigma;CG /<br/>&Sigma;C</th>
            </tr>
            <tr>
              <th style={{width: '7%'}}>TH/PR</th>
              <th style={{width: '7%'}}>IA</th>
              <th style={{width: '7%'}}>OVERALL</th>
            </tr>
            {student.courses.map((course, idx) => (
              <tr key={idx}>
                <td className="ms-grade-val">{course.code}</td>
                <td className="text-left">{course.title}</td>
                <td className="ms-grade-val">{course.credits}</td>
                <td className="ms-grade-val text-muted">{course.th_pr_grade}</td>
                <td className="ms-grade-val text-muted">{course.ia_grade}</td>
                <td className="ms-grade-val"><b>{course.overall_grade}</b></td>
                <td className="ms-grade-val">{course.credit_earned}</td>
                <td className="ms-grade-val">{course.grade_points}</td>
                <td className="ms-grade-val">{course.cg}</td>
                {/* SGPI Cell merged spanning all rows */}
                {idx === 0 && (
                  <td rowSpan={student.courses.length} style={{ verticalAlign: 'middle', fontWeight: 'bold', fontSize: '14px', backgroundColor: '#e2e8f0' }}>
                    {student.sgpi}
                  </td>
                )}
              </tr>
            ))}
            <tr style={{backgroundColor: '#e2e8f0'}}>
              <td colSpan="2" className="text-left"><b>Remarks : {student.remarks}</b></td>
              <td className="ms-grade-val"><b>{student.totalCredits}</b></td>
              <td colSpan="3" className="text-right"><b>Earned Credits : {student.earnedCredits}</b></td>
              <td colSpan="2" className="text-right"><b>&Sigma;CG = <span className="ms-grade-val">{student.totalCG}</span></b></td>
              <td colSpan="2"><b>SGPI = <span className="ms-grade-val">{student.sgpi}</span></b></td>
            </tr>
          </tbody>
        </table>

        <table className="ms-table" style={{marginTop: '0px'}}>
          <tbody>
            <tr>
              <th>SEMESTER I</th>
              <th>SEMESTER II</th>
              <th>SEMESTER III</th>
              <th>SEMESTER IV</th>
              <th>SEMESTER V</th>
              <th>SEMESTER VI</th>
              <th rowSpan="2" style={{verticalAlign: 'middle', fontSize: '11px'}}>Overall = <br/><span className="ms-grade-val" style={{fontSize:'14px'}}>{student.overallGrade}</span></th>
            </tr>
            <tr>
              <td style={student.semester === 'I' ? {backgroundColor: '#f6fff8', fontWeight: 'bold'} : {}}>Cr: 20 SGPI: 6.20</td>
              <td style={student.semester === 'II' ? {backgroundColor: '#f6fff8', fontWeight: 'bold'} : {}}>Cr: 20 SGPI: {student.semester === 'I' ? '--' : '5.80'}</td>
              <td style={student.semester === 'III' ? {backgroundColor: '#f6fff8', fontWeight: 'bold'} : {}}>Cr: {student.semester === 'III' ? student.earnedCredits : (['I', 'II'].includes(student.semester) ? '--' : '20')} SGPI: {student.semester === 'III' ? student.sgpi : (['I', 'II'].includes(student.semester) ? '--' : '7.10')}</td>
              <td style={student.semester === 'IV' ? {backgroundColor: '#f6fff8', fontWeight: 'bold'} : {}}>Cr: {student.semester === 'IV' ? student.earnedCredits : (['I', 'II', 'III'].includes(student.semester) ? '--' : '20')} SGPI: {student.semester === 'IV' ? student.sgpi : (['I', 'II', 'III'].includes(student.semester) ? '--' : '8.20')}</td>
              <td style={student.semester === 'V' ? {backgroundColor: '#f6fff8', fontWeight: 'bold'} : {}}>Cr: {student.semester === 'V' ? student.earnedCredits : (student.semester === 'VI' ? '20' : '--')} SGPI: {student.semester === 'V' ? student.sgpi : (student.semester === 'VI' ? '6.90' : '--')}</td>
              <td style={student.semester === 'VI' ? {backgroundColor: '#f6fff8', fontWeight: 'bold'} : {}}>Cr: {student.semester === 'VI' ? student.earnedCredits : '--'} SGPI: {student.semester === 'VI' ? student.sgpi : '--'}</td>
            </tr>
          </tbody>
        </table>

        <div className="ms-footer">
          <div className="signature-block" style={{ textAlign: 'left', minWidth: '150px' }}>
             <p style={{marginBottom: '5px'}}>Place : <b>Mumbai</b></p>
             <p>Date : <b>{new Date().toLocaleDateString('en-GB')}</b></p>
             <div style={{ marginTop: '15px' }}>
                <QRCodeSVG value={qrData} size={70} level="M" includeMargin={true} style={{border:'1px solid #ccc', borderRadius:'4px'}} />
                <div style={{ fontSize: '8px', marginTop: '4px', textAlign:'center', width:'70px' }}>Verify Authentic</div>
             </div>
          </div>
          
          <div className="signature-block" style={{paddingBottom: '20px'}}>
             <div className="signature-line"></div>
             <p>Checked By:</p>
          </div>
          
          <div className="signature-block" style={{paddingBottom: '20px'}}>
             <div className="signature-line"></div>
             <p>Chairperson, Exam. Committee</p>
          </div>
          
          <div className="signature-block" style={{ textAlign: 'center' }}>
             <div className="ms-stamp-box">
                {collegeInfo.shortName}<br/>COLLEGE<br/>SEAL
             </div>
             <div className="signature-line" style={{marginTop: '15px'}}></div>
             <p><b>PRINCIPAL</b></p>
          </div>
        </div>
        
      </div>
    </div>
  );
});

export default MarksheetTemplate;
