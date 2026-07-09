/**
 * Intelligent Grading Engine for Mumbai University
 * Calculates Grades, Grade Points, and SGPI dynamically based on raw marks or provided grades.
 */

export const getGradePoint = (percentage) => {
  if (percentage >= 80) return { grade: 'O', points: 10 };
  if (percentage >= 70) return { grade: 'A+', points: 9 };
  if (percentage >= 60) return { grade: 'A', points: 8 };
  if (percentage >= 55) return { grade: 'B+', points: 7 };
  if (percentage >= 50) return { grade: 'B', points: 6 };
  if (percentage >= 45) return { grade: 'C', points: 5 };
  if (percentage >= 40) return { grade: 'D', points: 4 };
  return { grade: 'F', points: 0 };
};

// If the excel sheet already contains grades, just map them to points
export const mapGradeToPoints = (grade) => {
  const map = {
    'O': 10, 'A+': 9, 'A': 8, 'B+': 7, 'B': 6, 'C': 5, 'D': 4, 'F': 0, 'AB': 0
  };
  return map[grade.toUpperCase()] || 0;
};

/**
 * 
 * @param {Array} courses - array of course objects { name, code, credits, th_pr_grade, ia_grade, overall_grade }
 */
export const processStudentGrades = (courses) => {
  let totalCredits = 0;
  let earnedCredits = 0;
  let totalCG = 0;
  let hasFailed = false;

  const processedCourses = courses.map(course => {
    // If overall grade is provided, use it, else calculate from marks if we wanted to
    // Here we assume Excel has the Grades (like 'A+', 'D') as per the user's template image.
    const overallGrade = course.overall_grade || 'D';
    const credits = parseFloat(course.credits) || 2; // Default 2 credits
    const isFail = overallGrade === 'F' || overallGrade === 'AB';
    
    const points = mapGradeToPoints(overallGrade);
    const creditsEarned = isFail ? 0 : credits;
    const cg = creditsEarned * points;

    totalCredits += credits;
    earnedCredits += creditsEarned;
    totalCG += cg;

    if (isFail) hasFailed = true;

    return {
      ...course,
      credit_earned: creditsEarned,
      grade_points: points,
      cg: cg
    };
  });

  const sgpi = totalCredits > 0 ? (totalCG / totalCredits).toFixed(2) : 0;
  const remarks = hasFailed ? 'UNSUCCESSFUL' : 'SUCCESSFUL';
  let overallGrade = 'F';
  if (!hasFailed) {
      if (sgpi >= 9) overallGrade = 'O';
      else if (sgpi >= 8) overallGrade = 'A+';
      else if (sgpi >= 7) overallGrade = 'A';
      else if (sgpi >= 6) overallGrade = 'B+';
      else if (sgpi >= 5.5) overallGrade = 'B';
      else if (sgpi >= 5) overallGrade = 'C';
      else if (sgpi >= 4) overallGrade = 'D';
  }

  return {
    courses: processedCourses,
    totalCredits,
    earnedCredits,
    totalCG,
    sgpi,
    remarks,
    overallGrade
  };
};

/**
 * Validates and transforms raw json array from sheetJS to structured student objects.
 */
export const transformExcelData = (jsonData) => {
  // We expect data to be flat, e.g. 
  // PRN, Name, Subject1_Code, Subject1_Name, Subject1_Credits, Subject1_TH, Subject1_IA, Subject1_Overall, Subject2_...
  // For a robust system, we look for dynamic subject columns.
  
  const students = jsonData.map((row, index) => {
    const courses = [];
    // Extracting courses dynamically. Let's assume max 10 courses
    for (let i = 1; i <= 10; i++) {
        const titleKey = `Course${i}_Title`;
        if (row[titleKey]) {
            courses.push({
                code: row[`Course${i}_Code`] || `C0${i}`,
                title: row[titleKey],
                credits: row[`Course${i}_Credits`] || 2,
                th_pr_grade: row[`Course${i}_TH_PR`] || '--',
                ia_grade: row[`Course${i}_IA`] || '--',
                overall_grade: row[`Course${i}_Overall`] || 'C'
            });
        }
    }

    const processed = processStudentGrades(courses);

    return {
      id: typeof crypto !== 'undefined' ? crypto.randomUUID() : `uuid-${Date.now()}-${index}`,
      prn: row.PRN || `2023016400${index}015`,
      seat_no: row.SeatNo || `ITKT ${index + 1}`,
      name: row.Name || `STUDENT NAME ${index}`,
      semester: row.Semester || 'III',
      exam_month: row.ExamMonth || 'ATKT SEM III MARCH 24-25',
      ...processed
    };
  });

  return students;
};
