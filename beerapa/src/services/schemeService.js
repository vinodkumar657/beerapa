// Decoupled Scheme Service layer (Production-ready placeholder for API integrations)

const MOCK_SCHEMES = [
  {
    id: 'pm_kisan',
    name: 'PM Kisan Samman Nidhi',
    category: 'Farmers',
    description: 'Income support of ₹6,000 per year in three installments for all landholding farmer families across India.',
    benefits: '₹6,000 per year directly credited to Aadhaar-seeded bank accounts in three installments of ₹2,000.',
    eligibilityText: 'All landholding farmer families with land title records in their names. Excludes tax-payers and pension holders above ₹10,000.',
    requiredDocuments: [
      'Land Title Registry Ownership Records (Pattadar Passbook)',
      'Aadhaar Card',
      'Aadhaar-seeded Bank Account Passbook',
      'Mobile Number linked to Aadhaar'
    ],
    applicationProcess: [
      'Step 1: Go to pmkisan.gov.in and click "New Farmer Registration".',
      'Step 2: Enter Aadhaar Number and select State/District/Village details.',
      'Step 3: Fill in landholding survey details (Survey number, Dag number).',
      'Step 4: Upload land copy registry and submit. Institute verifies via local Revenue Officer.'
    ],
    officialLink: 'https://pmkisan.gov.in/',
    eligibilityRules: {
      roles: ['farmer'],
      occupations: ['agriculture'],
      minAge: 18,
      maxAge: 99,
      maxIncome: null // No limit for small/marginal, verified by land ownership
    },
    // Walkthrough steps for custom visual tutorial
    walkthrough: [
      { step: 1, title: 'Check Eligibility', desc: 'Ensure you have agricultural land title registry in your name and Aadhaar details match.' },
      { step: 2, title: 'Gather Documents', desc: 'Scan land registration documents, Aadhaar card, and keep bank passbook ready.' },
      { step: 3, title: 'Registration', desc: 'Sign up on the PM Kisan portal using your mobile number and Aadhaar OTP.' },
      { step: 4, title: 'Application Submission', desc: 'Fill out the land details form, upload scans, and submit online.' },
      { step: 5, title: 'Track Status', desc: 'Check status dashboard using Aadhaar. Wait for village revenue officer (VRO) approval.' }
    ]
  },
  {
    id: 'pm_jay_insurance',
    name: 'Ayushman Bharat PM-JAY Health Insurance',
    category: 'Seniors',
    description: 'The world\'s largest government-funded health assurance scheme providing cash-free hospital treatment.',
    benefits: 'Cashless health cover up to ₹5,00,000 per family per year for secondary and tertiary care hospitalization.',
    eligibilityText: 'Low-income households listed under Socio-Economic Caste Census (SECC) or family income below ₹2.5 Lakhs.',
    requiredDocuments: [
      'Aadhaar Card',
      'Ration Card (PM-JAY eligible card)',
      'Income Certificate (family income under ₹2,50,000)',
      'Active Mobile number for OTP'
    ],
    applicationProcess: [
      'Step 1: Check eligibility on beneficiary.nha.gov.in by entering mobile/ration card.',
      'Step 2: If listed, complete e-KYC using Aadhaar face or fingerprint authentication.',
      'Step 3: Download your digital "Ayushman Golden Card".',
      'Step 4: Show the card at any empaneled government/private hospital counter to claim cashless treatment.'
    ],
    officialLink: 'https://dashboard.pmjay.gov.in/',
    eligibilityRules: {
      roles: ['senior', 'farmer', 'woman', 'student', 'jobseeker'],
      occupations: ['agriculture', 'student', 'unemployed', 'business', 'homemaker', 'retired'],
      minAge: 0,
      maxAge: 100,
      maxIncome: 250000
    },
    walkthrough: [
      { step: 1, title: 'Check Eligibility', desc: 'Visit NHA portal and search by Ration card number or mobile to see if your family is listed.' },
      { step: 2, title: 'Gather Documents', desc: 'Collect Aadhaar cards of all family members and the family Ration Card.' },
      { step: 3, title: 'Registration / e-KYC', desc: 'Go to MeeSeva center or use NHA app to verify Aadhaar fingerprint or face reading.' },
      { step: 4, title: 'Golden Card Download', desc: 'Upon verification, download and print the plastic Ayushman Golden Card.' },
      { step: 5, title: 'Hospital Claim', desc: 'Present Golden Card at the hospital\'s "Ayushman Mitra" desk for cashless admissions.' }
    ]
  },
  {
    id: 'atal_pension',
    name: 'Atal Pension Yojana (APY)',
    category: 'Senior Citizens',
    description: 'Pension scheme focusing on workers in unorganized sectors to secure monthly income in old age.',
    benefits: 'Guaranteed minimum monthly pension of ₹1,000 to ₹5,000 after the age of 60, depending on contribution terms.',
    eligibilityText: 'Indian citizens aged between 18 and 40 years having a savings bank account.',
    requiredDocuments: [
      'Aadhaar Card',
      'Active Savings Bank Account Passbook',
      'Auto-debit Authorization Form'
    ],
    applicationProcess: [
      'Step 1: Visit the bank branch where you have a savings account.',
      'Step 2: Fill out the APY registration form with nominee details.',
      'Step 3: Set up automatic monthly auto-debit payments (as low as ₹42/month for ₹1,000 pension).',
      'Step 4: Keep bank account active with sufficient balance to maintain contributions.'
    ],
    officialLink: 'https://www.npscra.nsdl.co.in/',
    eligibilityRules: {
      roles: ['senior', 'farmer', 'woman', 'jobseeker'],
      occupations: ['agriculture', 'unemployed', 'business', 'homemaker'],
      minAge: 18,
      maxAge: 40,
      maxIncome: null
    },
    walkthrough: [
      { step: 1, title: 'Check Eligibility', desc: 'Verify you are between 18 and 40 years old and have an active bank savings account.' },
      { step: 2, title: 'Calculate Premium', desc: 'Decide pension goal (₹1,000 - ₹5,000) and review the monthly contribution amount based on your age.' },
      { step: 3, title: 'Register at Bank', desc: 'Visit bank or log in to netbanking to fill the APY enrollment form.' },
      { step: 4, title: 'Set Auto-Debit', desc: 'Provide consent to auto-debit the premium amount every month from your account.' },
      { step: 5, title: 'Track Pension Book', desc: 'Download APY e-PRAN card online to monitor total contributions and pension maturity.' }
    ]
  },
  {
    id: 'mudra_loan_sch',
    name: 'Pradhan Mantri Mudra Yojana (Mudra Loan)',
    category: 'Entrepreneurs',
    description: 'Collateral-free loans up to ₹10 Lakhs to start, expand, or upgrade micro and small businesses.',
    benefits: 'Provides loans in three categories: Shishu (up to ₹50k), Kishor (up to ₹5L), and Tarun (up to ₹10L) with no mortgage required.',
    eligibilityText: 'Any citizen over 18 years with a viable business plan in manufacturing, trading, retail, or agriculture-allied areas.',
    requiredDocuments: [
      'Identity Proof (Voter ID/Aadhaar/PAN)',
      'Address Proof (Electricity bill/Ration card)',
      'Business Proposal / Project Report outlining estimated sales and costs',
      'Quotation of machinery/assets to be purchased',
      'Last 6 months Bank Account statement'
    ],
    applicationProcess: [
      'Step 1: Prepare a detailed business profile report.',
      'Step 2: Visit any commercial, rural, or cooperative bank, or apply online on udyamimitra.in.',
      'Step 3: Submit the Mudra application form with quotation details.',
      'Step 4: Bank evaluates the project and sanctions loan credit directly.'
    ],
    officialLink: 'https://www.mudra.org.in/',
    eligibilityRules: {
      roles: ['woman', 'jobseeker', 'farmer', 'senior'],
      occupations: ['business', 'unemployed', 'agriculture'],
      minAge: 18,
      maxAge: 65,
      maxIncome: null
    },
    walkthrough: [
      { step: 1, title: 'Check Eligibility', desc: 'Plan a micro-business model. Ensure you have no defaults on previous bank loans.' },
      { step: 2, title: 'Draft Project Report', desc: 'Write a simple outline of what business you want to do, how much profit you expect, and equipment costs.' },
      { step: 3, title: 'Apply Online / Bank visit', desc: 'Fill the Mudra loan form on the Udyami Mitra portal or submit files to local bank branches.' },
      { step: 4, title: 'Asset Verification', desc: 'Submit machinery invoice quotes. Bank officers verify the business premises or feasibility.' },
      { step: 5, title: 'Loan Disbursement', desc: 'Receive funds in a special Mudra Card account to purchase business raw materials.' }
    ]
  },
  {
    id: 'mahila_samman_sch',
    name: 'Mahila Samman Savings Certificate',
    category: 'Women',
    description: 'A dedicated high-yielding savings scheme of the Ministry of Finance to empower women and girls.',
    benefits: 'Offers a fixed interest rate of 7.5% per annum for a tenure of 2 years, with compounding interest.',
    eligibilityText: 'Can be opened by a woman for herself, or by a guardian on behalf of a minor girl child.',
    requiredDocuments: [
      'Aadhaar Card',
      'PAN Card',
      'Account Opening Form (Post Office / authorized bank)',
      'Deposit Cash or Cheque (minimum ₹1,000, max ₹2,00,000)'
    ],
    applicationProcess: [
      'Step 1: Download or collect Application Form from Post Office or nationalized bank.',
      'Step 2: Complete form, attach self-attested copies of Aadhaar/PAN.',
      'Step 3: Deposit amount. Collect the printed Savings Certificate.',
      'Step 4: Keep for 2 years. 40% withdrawal is allowed after 1 year.'
    ],
    officialLink: 'https://www.indiapost.gov.in/',
    eligibilityRules: {
      roles: ['woman', 'student', 'senior'],
      occupations: ['homemaker', 'student', 'retired', 'business', 'unemployed'],
      minAge: 10, // Minor girl with guardian allowed from 10+
      maxAge: 95,
      maxIncome: null
    },
    walkthrough: [
      { step: 1, title: 'Check Eligibility', desc: 'Ensure the applicant is a female (any age) and you have a minimum of ₹1,000 to invest.' },
      { step: 2, title: 'Visit Bank/Post Office', desc: 'Go to your nearest post office branch or partner nationalized bank.' },
      { step: 3, title: 'Submit KYC Forms', desc: 'Fill out the Mahila Samman account form, attach Aadhaar, PAN card, and passport photos.' },
      { step: 4, title: 'Deposit Funds', desc: 'Pay the deposit amount (up to ₹2 Lakhs total) in cash or through a bank cheque.' },
      { step: 5, title: 'Collect Certificate', desc: 'Collect the official certificate indicating interest accruals and maturity date.' }
    ]
  },
  {
    id: 'pm_svanidhi_sch',
    name: 'PM SVANidhi (Street Vendor Loan)',
    category: 'Entrepreneurs',
    description: 'Special micro-credit facility scheme to provide working capital loans to street vendors to reboot livelihood.',
    benefits: 'First loan of ₹10,000 interest subsidized. On timely payment, eligibility rises to ₹20,000 and ₹50,000 second/third loans.',
    eligibilityText: 'Urban and peri-urban street vendors vending before March 2020 with a valid certificate of vending.',
    requiredDocuments: [
      'Certificate of Vending (CoV) / Vendor ID card',
      'Aadhaar Card',
      'Bank Account Passbook details'
    ],
    applicationProcess: [
      'Step 1: Visit pmsvanidhi.mohua.gov.in or MeeSeva.',
      'Step 2: Search for your name in street vendor survey records.',
      'Step 3: Upload Vending ID and input Aadhaar-linked phone.',
      'Step 4: Selected bank processes and deposits working capital instantly.'
    ],
    officialLink: 'https://pmsvanidhi.mohua.gov.in/',
    eligibilityRules: {
      roles: ['jobseeker', 'farmer', 'woman', 'senior'],
      occupations: ['business', 'unemployed'],
      minAge: 18,
      maxAge: 70,
      maxIncome: 150000
    },
    walkthrough: [
      { step: 1, title: 'Check Vendor ID', desc: 'Verify your name is listed in the local municipality street vendor survey database.' },
      { step: 2, title: 'Gather Credentials', desc: 'Scan your Letter of Recommendation (LoR) or Certificate of Vending alongside Aadhaar.' },
      { step: 3, title: 'Submit Online Form', desc: 'Fill the working capital request form on the PM SVANidhi portal using mobile OTP.' },
      { step: 4, title: 'Lending Approval', desc: 'Local bank reviews the application online without requiring physical mortgages.' },
      { step: 5, title: 'Earn Cashbacks', desc: 'Receive ₹10,000 loan. Get monthly cashbacks on using digital UPI codes to receive payments.' }
    ]
  }
];

export const schemeService = {
  // Returns schemes based on category tab
  getSchemesByCategory: async (category = 'All') => {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (category === 'All') {
          resolve(MOCK_SCHEMES);
        } else {
          resolve(MOCK_SCHEMES.filter(s => s.category.toLowerCase() === category.toLowerCase()));
        }
      }, 300);
    });
  },

  // Wizard recommendations filtering
  recommendSchemes: async (inputs = {}) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const role = inputs.role; // student, farmer, woman, senior, jobseeker
        const age = parseInt(inputs.age || 0);
        const income = parseFloat(inputs.income || 0);
        const category = inputs.category; // OC, BC, SC, ST

        const recommended = MOCK_SCHEMES.map(s => {
          let isEligible = true;
          const reasons = [];

          // 1. Role match
          if (role && !s.eligibilityRules.roles.includes(role)) {
            isEligible = false;
            reasons.push(`Scheme targets other roles like ${s.eligibilityRules.roles.join(', ')}.`);
          }

          // 2. Age boundaries check
          if (age) {
            if (age < s.eligibilityRules.minAge) {
              isEligible = false;
              reasons.push(`Minimum age required is ${s.eligibilityRules.minAge} years.`);
            }
            if (age > s.eligibilityRules.maxAge) {
              isEligible = false;
              reasons.push(`Maximum age limit is ${s.eligibilityRules.maxAge} years.`);
            }
          }

          // 3. Income limits
          if (income && s.eligibilityRules.maxIncome && income > s.eligibilityRules.maxIncome) {
            isEligible = false;
            reasons.push(`Family income exceeds the scheme cap of ₹${s.eligibilityRules.maxIncome.toLocaleString('en-IN')}.`);
          }

          return {
            ...s,
            isEligible,
            reasons: reasons.length > 0 ? reasons : ['Eligible! Scan details below to apply.']
          };
        });

        resolve(recommended);
      }, 400);
    });
  }
};
