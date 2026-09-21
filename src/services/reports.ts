export interface ReportFilterCriteria {
  category: 'Students' | 'Attendance' | 'Academics' | 'Exams' | 'Finance' | 'Library' | 'Transport' | 'Inventory';
  academicYear: string;
  className?: string;
  section?: string;
  subject?: string;
  dateRange: 'this_week' | 'this_month' | 'this_quarter' | 'academic_year';
}

export interface GeneratedReport {
  id: string;
  title: string;
  generatedAt: string;
  category: string;
  summary: { label: string; value: string | number }[];
  columns: string[];
  rows: (string | number)[][];
}

export const reportsService = {
  async generateReport(criteria: ReportFilterCriteria): Promise<GeneratedReport> {
    await new Promise((res) => setTimeout(res, 150));
    
    if (criteria.category === 'Finance') {
      return {
        id: `rep-fin-${Date.now()}`,
        title: `Comprehensive Fee Collection & Aging Receivables Report (${criteria.academicYear})`,
        generatedAt: new Date().toLocaleString(),
        category: 'Finance',
        summary: [
          { label: 'Total Invoiced', value: '$3,965,000' },
          { label: 'Total Realized', value: '$3,280,000' },
          { label: 'Outstanding Balance', value: '$685,000' },
          { label: 'Realization Efficiency', value: '88.4%' },
        ],
        columns: ['Admission ID', 'Student Name', 'Grade & Section', 'Billed Fee', 'Paid Amount', 'Due Balance', 'Status'],
        rows: [
          ['ADM-2023-0104', 'Rahul Sharma', 'Class 10-A', '$48,500', '$48,500', '$0', 'Paid'],
          ['ADM-2023-0108', 'Aarav Singhania', 'Class 10-A', '$48,500', '$48,500', '$0', 'Paid'],
          ['ADM-2023-0112', 'Ananya Gupta', 'Class 10-A', '$40,500', '$0', '$40,500', 'Pending'],
          ['ADM-2022-0045', 'Rohan Kulkarni', 'Class 11-Science', '$52,000', '$15,000', '$37,000', 'Overdue'],
          ['ADM-2024-0019', 'Zara Mehta', 'Class 9-B', '$46,000', '$23,000', '$23,000', 'Partially Paid'],
        ],
      };
    }

    if (criteria.category === 'Attendance') {
      return {
        id: `rep-att-${Date.now()}`,
        title: `Consolidated Attendance Analytics Report (${criteria.className || 'All Grades'})`,
        generatedAt: new Date().toLocaleString(),
        category: 'Attendance',
        summary: [
          { label: 'Institutional Average', value: '94.6%' },
          { label: 'Chronically Absent (<80%)', value: '7 Students' },
          { label: '100% Attendance Club', value: '84 Students' },
          { label: 'Staff Punctuality Index', value: '98.2%' },
        ],
        columns: ['Roll No', 'Student Name', 'Class / Sec', 'Working Days', 'Days Present', 'Days Absent', 'Attendance Rate'],
        rows: [
          ['10A-24', 'Rahul Sharma', 'Class 10-A', 48, 45, 3, '93.7%'],
          ['10A-02', 'Aarav Singhania', 'Class 10-A', 48, 47, 1, '97.9%'],
          ['10A-08', 'Ananya Gupta', 'Class 10-A', 48, 42, 6, '87.5%'],
          ['11S-15', 'Rohan Kulkarni', 'Class 11-Science', 48, 44, 4, '91.6%'],
          ['09B-31', 'Zara Mehta', 'Class 9-B', 48, 46, 2, '95.8%'],
        ],
      };
    }

    // Default Students & Academics Report
    return {
      id: `rep-gen-${Date.now()}`,
      title: `${criteria.category} Master Summary Ledger`,
      generatedAt: new Date().toLocaleString(),
      category: criteria.category,
      summary: [
        { label: 'Total Enrolled Records', value: '710' },
        { label: 'Average GPA Score', value: '3.82 / 4.0' },
        { label: 'Academic Standing', value: 'Exemplary' },
      ],
      columns: ['Admission ID', 'Student Full Name', 'Class', 'Guardian', 'Contact', 'Academic Standing'],
      rows: [
        ['ADM-2023-0104', 'Rahul Sharma', 'Class 10-A', 'Suresh Sharma', '+91 98450 12398', 'Honors / Top Decile'],
        ['ADM-2023-0108', 'Aarav Singhania', 'Class 10-A', 'Vikram Singhania', '+91 98210 99421', 'Distinction'],
        ['ADM-2023-0112', 'Ananya Gupta', 'Class 10-A', 'Meenakshi Gupta', '+91 99012 33412', 'Very Good'],
        ['ADM-2022-0045', 'Rohan Kulkarni', 'Class 11-Sci', 'Anand Kulkarni', '+91 94480 55120', 'Proficient'],
      ],
    };
  },
};
