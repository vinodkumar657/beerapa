export const surveyData = [
  {
    id: 1,
    title: 'Personal Information',
    titleTe: 'వ్యక్తిగత సమాచారం',
    questions: [
      {
        id: 'fullName',
        text: 'What is your Full Name?',
        textTe: 'మీ పూర్తి పేరు ఏమిటి?',
        type: 'text',
        placeholder: 'Enter name / పేరు రాయండి',
        required: true
      },
      {
        id: 'age',
        text: 'What is your Age group?',
        textTe: 'మీ వయస్సు ఎంత?',
        type: 'select',
        required: true,
        options: [
          { value: 'under18', label: 'Under 18 years', labelTe: '18 సంవత్సరాల లోపు' },
          { value: '18-35', label: '18 - 35 years', labelTe: '18 - 35 సంవత్సరాలు' },
          { value: '36-60', label: '36 - 60 years', labelTe: '36 - 60 సంవత్సరాలు' },
          { value: 'above60', label: 'Above 60 years (Senior)', labelTe: '60 సంవత్సరాల పైబడిన వారు (సీనియర్)' }
        ]
      },
      {
        id: 'persona',
        text: 'Which category fits you best?',
        textTe: 'మీరు ఏ వర్గానికి చెందినవారు?',
        type: 'select',
        required: true,
        options: [
          { value: 'student', label: 'Student', labelTe: '🎓 విద్యార్థి' },
          { value: 'farmer', label: 'Farmer', labelTe: '🌾 రైతు' },
          { value: 'woman', label: 'Woman (General / Homemaker)', labelTe: '👩 మహిళ' },
          { value: 'senior', label: 'Senior Citizen', labelTe: '👴 పెద్ద వయస్సు వారు' }
        ]
      }
    ]
  },
  {
    id: 2,
    title: 'Smartphone Usage',
    titleTe: 'స్మార్ట్‌ఫోన్ వాడకం',
    questions: [
      {
        id: 'ownsPhone',
        text: 'Do you own or have daily access to a smartphone?',
        textTe: 'మీకు స్మార్ట్‌ఫోన్ ఉందా లేదా ప్రతిరోజూ వాడుకోగలరా?',
        type: 'radio',
        required: true,
        options: [
          { value: 'yes', label: 'Yes, my own phone', labelTe: 'అవును, నా సొంత ఫోన్', points: 15 },
          { value: 'family', label: 'Yes, family member\'s phone', labelTe: 'అవును, మా కుటుంబ సభ్యుల ఫోన్', points: 10 },
          { value: 'no', label: 'No, I use a basic keypad phone', labelTe: 'లేదు, నేను కీప్యాడ్ ఫోన్ వాడుతాను', points: 2 }
        ]
      },
      {
        id: 'phoneHours',
        text: 'How many hours do you spend on the smartphone daily?',
        textTe: 'మీరు రోజుకు ఎన్ని గంటలు ఫోన్ వాడుతారు?',
        type: 'select',
        required: true,
        options: [
          { value: 'none', label: 'None / 0 hours', labelTe: 'అసలు వాడను', points: 0 },
          { value: 'less_1', label: 'Less than 1 hour', labelTe: '1 గంట కంటే తక్కువ', points: 5 },
          { value: '1-3', label: '1 to 3 hours', labelTe: '1 నుండి 3 గంటలు', points: 12 },
          { value: 'more_3', label: 'More than 3 hours', labelTe: '3 గంటల కంటే ఎక్కువ', points: 15 }
        ]
      }
    ]
  },
  {
    id: 3,
    title: 'Internet Usage',
    titleTe: 'ఇంటర్నెట్ వాడకం',
    questions: [
      {
        id: 'internetAccess',
        text: 'How do you connect to the internet?',
        textTe: 'మీరు ఇంటర్నెట్‌ను ఎలా కనెక్ట్ చేస్తారు?',
        type: 'radio',
        required: true,
        options: [
          { value: 'mobile_data', label: 'Mobile 4G/5G Data', labelTe: 'మొబైల్ డేటా (4G/5G)', points: 15 },
          { value: 'wifi', label: 'Home Wi-Fi / Government Fiber', labelTe: 'వై-ఫై లేదా ఫైబర్ కనెక్షన్', points: 15 },
          { value: 'no_internet', label: 'No internet access', labelTe: 'ఇంటర్నెట్ సౌకర్యం లేదు', points: 0 }
        ]
      },
      {
        id: 'internetPurpose',
        text: 'What is your primary use of the internet?',
        textTe: 'ఇంటర్నెట్ వాడకానికి ప్రధాన కారణం ఏమిటి?',
        type: 'select',
        required: true,
        options: [
          { value: 'entertainment', label: 'Entertainment (YouTube, Reels, Movies)', labelTe: 'వినోదం (యూట్యూబ్, రీల్స్)', points: 5 },
          { value: 'messaging', label: 'Messaging & Calls (WhatsApp)', labelTe: 'చాటింగ్ & ఫోన్లు (వాట్సాప్)', points: 10 },
          { value: 'services', label: 'Online Services (Banking, Schemes, Study)', labelTe: 'సేవలు (బ్యాంకింగ్, చదువు, దరఖాస్తులు)', points: 15 },
          { value: 'none', label: 'I do not use the internet', labelTe: 'నేను ఇంటర్నెట్ వాడను', points: 0 }
        ]
      }
    ]
  },
  {
    id: 4,
    title: 'UPI & Mobile Payments',
    titleTe: 'UPI & మొబైల్ పేమెంట్లు',
    questions: [
      {
        id: 'upiUsage',
        text: 'Do you use apps like PhonePe, GooglePay, Paytm, or BHIM UPI?',
        textTe: 'మీరు PhonePe, GPay, Paytm లేదా BHIM UPI వంటి యాప్‌లను వాడుతున్నారా?',
        type: 'radio',
        required: true,
        options: [
          { value: 'daily', label: 'Yes, regularly for scanning and transfers', labelTe: 'అవును, తరచుగా వాడుతాను', points: 15 },
          { value: 'sometimes', label: 'Yes, but someone else does it for me', labelTe: 'అవును, కానీ ఇతరుల సహాయంతో వాడుతాను', points: 8 },
          { value: 'no', label: 'No, I only use cash or ATM cards', labelTe: 'లేదు, నేను కేవలం నగదు లేదా ATM కార్డే వాడుతాను', points: 0 }
        ]
      },
      {
        id: 'upiPinSafety',
        text: 'When is a UPI PIN required to be entered?',
        textTe: 'UPI పిన్ (PIN) ను ఎప్పుడు నమోదు చేయాల్సి ఉంటుంది?',
        type: 'select',
        required: true,
        options: [
          { value: 'only_sending', label: 'Only while SENDING money to someone', labelTe: 'డబ్బులు పంపేటప్పుడు మాత్రమే (సరియైనది)', points: 15 },
          { value: 'sending_receiving', label: 'Both while sending AND receiving money', labelTe: 'డబ్బులు పంపేటప్పుడు మరియు తీసుకునేటప్పుడు', points: 5 },
          { value: 'only_receiving', label: 'Only while RECEIVING money', labelTe: 'డబ్బులు తీసుకునేటప్పుడు మాత్రమే', points: 0 }
        ]
      }
    ]
  },
  {
    id: 5,
    title: 'DigiLocker Services',
    titleTe: 'డిజిలాకర్ అవగాహన',
    questions: [
      {
        id: 'digilockerAware',
        text: 'Do you know about government DigiLocker to store certificates online?',
        textTe: 'సర్టిఫికేట్లు ఆన్‌లైన్ లో దాచుకోవడానికి డిజిలాకర్ ఉపయోగపడుతుందని తెలుసా?',
        type: 'radio',
        required: true,
        options: [
          { value: 'active', label: 'Yes, I have an account and use it', labelTe: 'అవును, నాకు ఖాతా ఉంది మరియు వాడుతున్నాను', points: 15 },
          { value: 'heard', label: 'I have heard of it but do not use it', labelTe: 'విన్నాను కానీ ఖాతా లేదు', points: 8 },
          { value: 'no', label: 'No, I do not know about it', labelTe: 'లేదు, నాకేమీ తెలియదు', points: 0 }
        ]
      }
    ]
  },
  {
    id: 6,
    title: 'Government Scheme Awareness',
    titleTe: 'ప్రభుత్వ పథకాల అవగాహన',
    questions: [
      {
        id: 'schemeAwareness',
        text: 'How do you check eligibility and apply for government schemes?',
        textTe: 'ప్రభుత్వ పథకాలకు అర్హతలు మరియు దరఖాస్తులను ఎలా తనిఖీ చేస్తారు?',
        type: 'select',
        required: true,
        options: [
          { value: 'online_self', label: 'I search online directly on official portals', labelTe: 'నేనే స్వయంగా వెబ్‌సైట్లలో చూస్తాను', points: 15 },
          { value: 'service_center', label: 'I go to a MeeSeva / internet center', labelTe: 'మీసేవ లేదా ఇంటర్నెట్ సెంటర్‌కు వెళ్తాను', points: 10 },
          { value: 'village_volunteer', label: 'I rely on village volunteers or relatives', labelTe: 'గ్రామ వాలంటీర్లు లేదా బంధువులపై ఆధారపడతాను', points: 5 },
          { value: 'no_check', label: 'I do not know how to check schemes', labelTe: 'నాకు పథకాలు తనిఖీ చేయడం తెలియదు', points: 0 }
        ]
      }
    ]
  },
  {
    id: 7,
    title: 'Cyber Safety Awareness',
    titleTe: 'సైబర్ భద్రత అవగాహన',
    questions: [
      {
        id: 'shareOtp',
        text: 'Will you share a bank OTP with a bank manager calling on phone?',
        textTe: 'ఫోన్ చేసి బ్యాంక్ మేనేజర్‌నని చెప్తే మీరు OTP షేర్ చేస్తారా?',
        type: 'radio',
        required: true,
        options: [
          { value: 'never', label: 'Never share OTP with anyone under any circumstances', labelTe: 'ఎట్టి పరిస్థితుల్లోనూ OTP షేర్ చేయకూడదు (సరియైనది)', points: 15 },
          { value: 'manager_only', label: 'Yes, but only if they prove they are from the bank', labelTe: 'అవును, కానీ బ్యాంక్ మేనేజర్ అయితేనే చెప్తాను', points: 2 },
          { value: 'yes', label: 'Yes, to avoid account blockage immediately', labelTe: 'అవును, ఖాతా బ్లాక్ కాకుండా ఉండటానికి చెప్తాను', points: 0 }
        ]
      },
      {
        id: 'fakeLinkClick',
        text: 'If you receive an SMS saying you won a lottery with a link, what will you do?',
        textTe: 'లాటరీ తగిలిందని ఒక లింక్ ఉన్న SMS వస్తే మీరు ఏం చేస్తారు?',
        type: 'select',
        required: true,
        options: [
          { value: 'delete', label: 'Delete the message immediately and do not click', labelTe: 'వెంటనే మెసేజ్ డిలీట్ చేస్తాను, క్లిక్ చేయను (సరియైనది)', points: 15 },
          { value: 'check', label: 'Click the link just to verify if it is real', labelTe: 'నిజమో కాదో చూడటానికి క్లిక్ చేస్తాను', points: 2 },
          { value: 'forward', label: 'Forward to friends to verify', labelTe: 'నిజమో కాదో కనుక్కోవడానికి స్నేహితులకు పంపుతాను', points: 0 }
        ]
      }
    ]
  },
  {
    id: 8,
    title: 'Digital Confidence Level',
    titleTe: 'డిజిటల్ విశ్వాస స్థాయి',
    questions: [
      {
        id: 'confidence',
        text: 'How confident do you feel using online services independently (1 to 10)?',
        textTe: 'ఆన్‌లైన్ సేవలను స్వయంగా ఉపయోగించడానికి మీ విశ్వాస స్థాయి ఎంత (1 నుండి 10)?',
        type: 'slider',
        min: 1,
        max: 10,
        required: true,
        defaultValue: 5
      }
    ]
  }
];
