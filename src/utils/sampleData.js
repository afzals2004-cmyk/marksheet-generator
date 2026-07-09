import * as XLSX from 'xlsx';

export const generateSampleData = () => {
    const data = [];
    const semesters = ['I', 'II', 'III', 'IV', 'V', 'VI'];
    
    const possibleNames = ["SHAIKH ARBAZ ASLAM", "GAIKWAD VIDYA VISHWAMBER", "KUMAR RAJ SANJEEV", "PATIL ROHIT SURESH", "JADHAV PRIYA RAJU", "SINGH AMIT KUMAR", "SHARMA POOJA RAMESH", "DESAI NEHA KISHOR", "KHAN SULEMAN ALI", "GUPTA RAHUL VIJAY", "YADAV ANJALI OMPRAKASH", "VERMA SANJAY DINESH"];
    const gradesPool = ['O', 'A+', 'A', 'B+', 'B', 'C', 'D', 'F'];
    
    let prnBase = 20230164000;
    
    // Generate 60 students (10 for each semester)
    semesters.forEach((sem, semIndex) => {
        for (let i = 0; i < 10; i++) {
            prnBase += Math.floor(Math.random() * 50) + 1;
            const name = possibleNames[Math.floor(Math.random() * possibleNames.length)] + ' ' + (Math.floor(Math.random() * 100));
            
            // Randomly skew grades based on semester (higher sem usually slightly harder)
            const getRandGrade = () => {
                const rand = Math.random();
                if (rand > 0.95) return 'F';
                if (rand > 0.8) return 'C';
                if (rand > 0.6) return 'B';
                if (rand > 0.4) return 'A';
                if (rand > 0.2) return 'A+';
                return 'O';
            };

            const student = {
                PRN: String(prnBase),
                SeatNo: `REG ${Math.floor(1000 + Math.random() * 9000)}`,
                Name: name,
                Semester: sem,
                ExamMonth: `REGULAR SEM ${sem} NOV/DEC 2024`,
            };

            // Subjects depend on semester 
            const prefix = `USIT${semIndex+1}`;
            
            student.Course1_Code = `${prefix}01`; student.Course1_Title = `CORE SUBJECT 1`; student.Course1_Credits = 2; student.Course1_TH_PR = getRandGrade(); student.Course1_IA = getRandGrade(); student.Course1_Overall = getRandGrade();
            student.Course2_Code = `${prefix}P1`; student.Course2_Title = `CORE SUBJECT 1 PRACTICAL`; student.Course2_Credits = 2; student.Course2_TH_PR = getRandGrade(); student.Course2_IA = '--'; student.Course2_Overall = getRandGrade();
            student.Course3_Code = `${prefix}02`; student.Course3_Title = `CORE SUBJECT 2`; student.Course3_Credits = 2; student.Course3_TH_PR = getRandGrade(); student.Course3_IA = getRandGrade(); student.Course3_Overall = getRandGrade();
            student.Course4_Code = `${prefix}P2`; student.Course4_Title = `CORE SUBJECT 2 PRACTICAL`; student.Course4_Credits = 2; student.Course4_TH_PR = getRandGrade(); student.Course4_IA = '--'; student.Course4_Overall = getRandGrade();
            student.Course5_Code = `${prefix}03`; student.Course5_Title = `ELECTIVE 1`; student.Course5_Credits = 2; student.Course5_TH_PR = getRandGrade(); student.Course5_IA = getRandGrade(); student.Course5_Overall = getRandGrade();
            student.Course6_Code = `${prefix}P3`; student.Course6_Title = `ELECTIVE 1 PRACTICAL`; student.Course6_Credits = 2; student.Course6_TH_PR = getRandGrade(); student.Course6_IA = '--'; student.Course6_Overall = getRandGrade();
            student.Course7_Code = `${prefix}04`; student.Course7_Title = `ELECTIVE 2`; student.Course7_Credits = 2; student.Course7_TH_PR = getRandGrade(); student.Course7_IA = getRandGrade(); student.Course7_Overall = getRandGrade();
            student.Course8_Code = `${prefix}P4`; student.Course8_Title = `ELECTIVE 2 PRACTICAL`; student.Course8_Credits = 2; student.Course8_TH_PR = getRandGrade(); student.Course8_IA = '--'; student.Course8_Overall = getRandGrade();
            student.Course9_Code = `${prefix}05`; student.Course9_Title = `APPLIED MATHEMATICS / PROJECT`; student.Course9_Credits = 2; student.Course9_TH_PR = getRandGrade(); student.Course9_IA = getRandGrade(); student.Course9_Overall = getRandGrade();
            student.Course10_Code = `${prefix}P5`; student.Course10_Title = `PRACTICAL / PROJECT WORK`; student.Course10_Credits = 2; student.Course10_TH_PR = getRandGrade(); student.Course10_IA = '--'; student.Course10_Overall = getRandGrade();

            data.push(student);
        }
    });

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "All_Semesters");
    
    // Download the file
    XLSX.writeFile(workbook, "Sample_Universal_Data.xlsx");
};
