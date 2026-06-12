// Decoupled Scholarship Service layer (Production-ready placeholder for API integrations)

const MOCK_SCHOLARSHIPS = [
  {
    id: 'pragati_girl',
    name: 'Pragati Scholarship Scheme for Girl Students',
    description: 'AICTE-supported funding to encourage girls pursuing technical education (Engineering/Diploma).',
    amount: '₹50,000 per year',
    lastDate: '2026-12-31',
    officialWebsite: 'https://www.aicte-india.org/schemes/students-development-schemes/pragati',
    applicationLink: 'https://scholarships.gov.in/',
    eligibilityText: 'Girl student admitted to 1st year UG degree/diploma technical course, Income < ₹8 Lakhs.',
    benefits: 'Tuition fee reimbursement of ₹50,000 per annum plus computer/equipment allowances.',
    requiredDocuments: [
      'Aadhaar Card',
      'Annual Income Certificate issued by Tahsildar (under ₹8,00,000)',
      'Class 10 and 12 Marksheets',
      'Technical Course Admission Receipt (First Year)',
      'Tuition Fee Structure Certificate',
      'Bank Account Passbook (Linked to Aadhaar)'
    ],
    // Detailed sections for dedicated details page
    overview: 'The Pragati Scheme is a key Initiative of the Ministry of Education implemented by AICTE. It aims to empower girls by supporting technical studies, minimizing dropouts, and encouraging women representation in technical fields.',
    eligibilityCriteria: {
      gender: 'Female',
      educationLevel: ['undergraduate', 'diploma'],
      courses: ['engineering', 'science'],
      states: 'All States',
      minPercentage: 50,
      disabilityRequired: false
    },
    incomeLimit: 'Family income must not exceed ₹8,00,000 per annum.',
    selectionProcess: 'Merit list compiled based on academic performance in qualifying Class 12 (or equivalent) board examinations.',
    applicationProcess: [
      'Step 1: Register on the National Scholarship Portal (NSP).',
      'Step 2: Fill out the application profile and select "AICTE - Pragati Scheme".',
      'Step 3: Scan and upload all required documents.',
      'Step 4: Submit application and track status via institute verification nodes.'
    ],
    commonMistakes: [
      'Uploading blurred income certificates.',
      'Entering incorrect bank account numbers or non-Aadhaar-seeded accounts.',
      'Submitting applications past the institute verification deadline.'
    ],
    faqs: [
      { q: 'Can a second-year student apply?', a: 'No, this is only for first-year technical course admissions (or direct 2nd-year lateral entry).' },
      { q: 'Is it open for general science B.Sc courses?', a: 'No, it applies only to AICTE approved technical degrees/diplomas like B.Tech, B.E, B.Pharm.' }
    ]
  },
  {
    id: 'nmms_school',
    name: 'National Means-cum-Merit Scholarship (NMMS)',
    description: 'Central sector scheme for meritorious school students to prevent school dropouts at class 8.',
    amount: '₹12,000 per year',
    lastDate: '2026-11-30',
    officialWebsite: 'https://education.gov.in/',
    applicationLink: 'https://scholarships.gov.in/',
    eligibilityText: 'Class 9-12 school students, Family Income < ₹3.5 Lakhs, Class 8 marks > 55%.',
    benefits: 'Monthly stipend of ₹1,000 (total ₹12,000 per year) directly credited to savings account.',
    requiredDocuments: [
      'Aadhaar Card',
      'Class 8 Marks sheet (minimum 55% score)',
      'Income Certificate (under ₹3,50,000)',
      'Caste Certificate (if applicable)',
      'Certificate from School Headmaster'
    ],
    overview: 'NMMS has been helping rural students complete school education since 2008. It selects awardees through a state-level mental ability test (MAT) and scholastic aptitude test (SAT) held annually.',
    eligibilityCriteria: {
      gender: 'All',
      educationLevel: ['school'],
      courses: ['general'],
      states: 'All States',
      minPercentage: 55,
      disabilityRequired: false
    },
    incomeLimit: 'Family income must not exceed ₹3,50,000 per annum.',
    selectionProcess: 'Written examination consisting of Mental Ability Test (MAT) and Scholastic Aptitude Test (SAT).',
    applicationProcess: [
      'Step 1: Get nominated or register on the NSP portal.',
      'Step 2: Take the NMMS exam organized by the State Education Board.',
      'Step 3: Once passed, submit bank details and school verification on the portal.'
    ],
    commonMistakes: [
      'Not maintaining 55% marks in subsequent classes (Class 9, 10, 11) to renew.',
      'Incorrect spelling of name matching between school register and Aadhaar.'
    ],
    faqs: [
      { q: 'Is this scholarship applicable to private school students?', a: 'No, it is only for government, local body, and government-aided school students.' },
      { q: 'Do we need to take exams every year?', a: 'No, you take the exam once in class 8, then submit renewal forms in classes 9, 10, 11, and 12.' }
    ]
  },
  {
    id: 'postmatric_scst',
    name: 'Post Matric Scholarship for SC/ST Students',
    description: 'Financial support for Scheduled Caste and Scheduled Tribe students studying at post-matric levels.',
    amount: 'Up to ₹1,20,000 per year',
    lastDate: '2026-01-15',
    officialWebsite: 'https://socialjustice.gov.in/',
    applicationLink: 'https://scholarships.gov.in/',
    eligibilityText: 'SC/ST category students, UG/PG course, Family Income < ₹2.5 Lakhs.',
    benefits: 'Complete tuition fee waiver, maintenance allowances, and specialized study kit charges.',
    requiredDocuments: [
      'Caste Certificate issued by authorized government portal',
      'Income Certificate (under ₹2,50,000)',
      'Fee Structure of the active College',
      'Previous Exam Marks sheet',
      'Aadhaar Seeding confirmation sheet'
    ],
    overview: 'This is a centrally sponsored scheme implemented by state governments. It covers all recognized post-matric courses (Intermediate, UG, PG, ITI, Polytechnic) to support marginalized groups.',
    eligibilityCriteria: {
      gender: 'All',
      educationLevel: ['undergraduate', 'postgraduate', 'diploma'],
      courses: ['general', 'engineering', 'medicine', 'science', 'arts'],
      states: 'All States',
      minPercentage: 45,
      disabilityRequired: false
    },
    incomeLimit: 'Family income must not exceed ₹2,50,000 per annum.',
    selectionProcess: 'Auto-approved for all eligible SC/ST students registered with valid certificates and verified by educational institutions.',
    applicationProcess: [
      'Step 1: Apply through State Scholarship Portal (e.g. JnanaBhumi/EPASS) or NSP.',
      'Step 2: Enter Aadhaar and authenticate caste and income certificates.',
      'Step 3: Institution verifies academic enrollment.',
      'Step 4: Scholarship amount is credited directly to Aadhaar-mapped bank accounts.'
    ],
    commonMistakes: [
      'Submitting expired caste/income certificates.',
      'Entering a bank account registered under a relative\'s name instead of the student\'s own name.'
    ],
    faqs: [
      { q: 'What happens if I change my course midway?', a: 'Scholarship will be canceled. You can only get support for one continuous course pathway.' },
      { q: 'Is hostel fee included?', a: 'Yes, both day scholars and hostellers get custom maintenance allowance grades.' }
    ]
  },
  {
    id: 'svsg_girl',
    name: 'Swami Vivekananda Single Girl Child Scholarship',
    description: 'Special postgraduate scholarship fellowship for girls who are the single child in their family.',
    amount: '₹31,00,00 per month',
    lastDate: '2026-12-10',
    officialWebsite: 'https://www.ugc.ac.in/',
    applicationLink: 'https://scholarships.gov.in/',
    eligibilityText: 'Single girl child, PG degree course in sciences/humanities, Academic % > 55%, Income < ₹5L.',
    benefits: 'Monthly fellowship grant of ₹31,000 for Ph.D/PG research or customized higher education allowances.',
    requiredDocuments: [
      'Aadhaar Card',
      'Single Girl Child Affidavit signed by Class-I Gazetted Officer',
      'Postgraduate Admission Receipt',
      'Income Certificate',
      'Previous Graduation Marksheet'
    ],
    overview: 'UGC implements this fellowship to promote girls higher education and support families that maintain a single girl child model.',
    eligibilityCriteria: {
      gender: 'Female',
      educationLevel: ['postgraduate'],
      courses: ['science', 'arts'],
      states: 'All States',
      minPercentage: 55,
      disabilityRequired: false
    },
    incomeLimit: 'Family income must not exceed ₹5,00,000 per annum.',
    selectionProcess: 'Merit-based list drafted by University Grants Commission (UGC) panel based on PG subject stream.',
    applicationProcess: [
      'Step 1: Sign up on the NSP platform.',
      'Step 2: Upload the required stamp-paper affidavit confirming you have no siblings.',
      'Step 3: Submit college registration detail forms.'
    ],
    commonMistakes: [
      'Uploading standard family declarations instead of the official Class-I Officer signed affidavit.',
      'Applying for distance education courses (only regular mode is eligible).'
    ],
    faqs: [
      { q: 'I have a twin sister, can we both apply?', a: 'No, this is strictly for single girl children. However, twin daughters can apply together in specific exceptions.' }
    ]
  },
  {
    id: 'nfpwd_disability',
    name: 'National Fellowship for Persons with Disabilities (NFPwD)',
    description: 'Empowers students with disabilities to pursue undergraduate and postgraduate technical studies.',
    amount: '₹35,000 per month',
    lastDate: '2026-01-20',
    officialWebsite: 'https://www.disabilityaffairs.gov.in/',
    applicationLink: 'https://scholarships.gov.in/',
    eligibilityText: 'Students with > 40% disability, UG/PG courses, Academic % > 50%.',
    benefits: 'Covers full tuition fees, reader allowance for blind students, and monthly companion allowances.',
    requiredDocuments: [
      'Government Disability Certificate (UDID Card)',
      'Previous Academic Marksheets',
      'Enrollment Proof from College',
      'Aadhaar and Bank details'
    ],
    overview: 'Administered by the Department of Empowerment of Persons with Disabilities, this scheme ensures financial blockades do not prevent physically challenged students from reaching research heights.',
    eligibilityCriteria: {
      gender: 'All',
      educationLevel: ['undergraduate', 'postgraduate'],
      courses: ['general', 'engineering', 'medicine', 'science', 'arts'],
      states: 'All States',
      minPercentage: 50,
      disabilityRequired: true
    },
    incomeLimit: 'No strict income limit, but preference is given to lower-income groups.',
    selectionProcess: 'Merit list compiled based on qualifying academic exams and verified UDID disability ratios.',
    applicationProcess: [
      'Step 1: Ensure you have a UDID card from the government hospital.',
      'Step 2: Fill out application on the NSP portal.',
      'Step 3: Attach the UDID certificate and college details.'
    ],
    commonMistakes: [
      'Submitting disability certificates with less than 40% disability ratings.',
      'Uploading temporary certificates that have expired.'
    ],
    faqs: [
      { q: 'Is there a limit on number of slots?', a: 'Yes, 200 slots are available for M.Phil/Ph.D under this fellowship annually.' }
    ]
  }
];

export const scholarshipService = {
  // Return all scholarships or filtered list
  getScholarships: async (filters = {}) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        let result = [...MOCK_SCHOLARSHIPS];

        // Apply filters
        if (filters.category && filters.category !== 'All') {
          // E.g. SC/ST specific ones
          if (filters.category === 'SC' || filters.category === 'ST') {
            result = result.filter(s => 
              s.id === 'postmatric_scst' || s.eligibilityCriteria.category === undefined
            );
          } else {
            // Filter out SC/ST specific ones for General/BC
            result = result.filter(s => s.id !== 'postmatric_scst');
          }
        }

        if (filters.gender && filters.gender !== 'All') {
          result = result.filter(s => 
            s.eligibilityCriteria.gender === 'All' || 
            s.eligibilityCriteria.gender === filters.gender
          );
        }

        if (filters.educationLevel && filters.educationLevel !== 'All') {
          result = result.filter(s => 
            s.eligibilityCriteria.educationLevel.includes(filters.educationLevel)
          );
        }

        if (filters.income) {
          const maxInc = parseFloat(filters.income);
          result = result.filter(s => {
            if (s.id === 'nfpwd_disability') return true;
            // Extract number from incomeLimit text roughly or check hardcode limits
            const limit = s.id === 'pragati_girl' ? 800000 
                        : s.id === 'nmms_school' ? 350000 
                        : s.id === 'postmatric_scst' ? 250000
                        : s.id === 'svsg_girl' ? 500000 : 9999999;
            return maxInc <= limit;
          });
        }

        resolve(result);
      }, 300); // Simulate API network lag
    });
  },

  // Dynamic recommendation logic based on profile inputs
  recommendScholarships: async (profile = {}) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const recommended = MOCK_SCHOLARSHIPS.map(s => {
          let isEligible = true;
          const reasons = [];

          // 1. Gender check
          if (s.eligibilityCriteria.gender !== 'All' && s.eligibilityCriteria.gender !== profile.gender) {
            isEligible = false;
            reasons.push(`Scholarship is strictly for ${s.eligibilityCriteria.gender} candidates.`);
          }

          // 2. Education level check
          if (profile.educationLevel && !s.eligibilityCriteria.educationLevel.includes(profile.educationLevel)) {
            isEligible = false;
            reasons.push(`Requires ${s.eligibilityCriteria.educationLevel.join('/')} education level.`);
          }

          // 3. Course check (if specified)
          if (profile.course && s.eligibilityCriteria.courses && !s.eligibilityCriteria.courses.includes(profile.course) && s.id === 'pragati_girl') {
            isEligible = false;
            reasons.push('Requires Engineering, Technology, or Science course.');
          }

          // 4. Academic percentage check
          const percent = parseFloat(profile.academicPercentage || 0);
          if (percent < s.eligibilityCriteria.minPercentage) {
            isEligible = false;
            reasons.push(`Requires minimum of ${s.eligibilityCriteria.minPercentage}% marks in qualifying exams.`);
          }

          // 5. Disability check
          if (s.eligibilityCriteria.disabilityRequired && profile.disability !== 'Yes') {
            isEligible = false;
            reasons.push('Requires physical disability status (UDID certificate).');
          }

          // 6. Income check
          const inc = parseFloat(profile.income || 0);
          const limit = s.id === 'pragati_girl' ? 800000 
                      : s.id === 'nmms_school' ? 350000 
                      : s.id === 'postmatric_scst' ? 250000
                      : s.id === 'svsg_girl' ? 500000 : null;
          
          if (limit && inc > limit) {
            isEligible = false;
            reasons.push(`Family income exceeds the ceiling limit of ₹${limit.toLocaleString('en-IN')}.`);
          }

          // 7. Category check
          if (s.id === 'postmatric_scst' && profile.category !== 'SC' && profile.category !== 'ST') {
            isEligible = false;
            reasons.push('Only open to SC/ST categories.');
          }

          return {
            ...s,
            isEligible,
            reasons: reasons.length > 0 ? reasons : ['All criteria matched. Go ahead and apply!']
          };
        });

        resolve(recommended);
      }, 400);
    });
  }
};
