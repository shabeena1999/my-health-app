import {
  AgeGroup,
  FamilyProfile,
  GuidanceLevel,
  HealthRecord,
  RecordWarningAlert,
  RedFlagOption,
  SymptomDuration,
  SymptomOption,
} from '../types';

export const SYMPTOM_OPTIONS: SymptomOption[] = [
  {
    id: 'mild_fever',
    category: 'general',
    en: 'Feverish or warm body',
    te: 'జ్వరం లేదా శరీరం వేడిగా ఉండటం',
    hi: 'बुखार या शरीर गर्म लगना',
  },
  {
    id: 'fatigue',
    category: 'general',
    en: 'Low energy or tiredness',
    te: 'నీరసం లేదా అలసట',
    hi: 'कमज़ोरी या थकान महसूस होना',
  },
  {
    id: 'body_ache',
    category: 'general',
    en: 'Muscle or joint ache',
    te: 'కండరాలు లేదా కీళ్ల నొప్పి',
    hi: 'मांसपेशियों या जोड़ों में दर्द',
  },
  {
    id: 'cough',
    category: 'breathing',
    en: 'Dry or wet cough',
    te: 'దగ్గు',
    hi: 'सूखी या बलगम वाली खांसी',
  },
  {
    id: 'sore_throat',
    category: 'breathing',
    en: 'Sore or scratchy throat',
    te: 'గొంతు నొప్పి లేదా గరగర',
    hi: 'गले में दर्द या खराश',
  },
  {
    id: 'runny_nose',
    category: 'breathing',
    en: 'Blocked or runny nose',
    te: 'ముక్కు కారడం లేదా మూసుకుపోవడం',
    hi: 'नाक बहना या बंद होना',
  },
  {
    id: 'stomach_upset',
    category: 'stomach',
    en: 'Stomach discomfort or cramps',
    te: 'కడుపు నొప్పి లేదా అసౌకర్యం',
    hi: 'पेट में दर्द या मरोड़',
  },
  {
    id: 'nausea',
    category: 'stomach',
    en: 'Nausea or loss of appetite',
    te: 'వికారం లేదా ఆకలి లేకపోవడం',
    hi: 'मतली या भूख न लगना',
  },
  {
    id: 'loose_stools',
    category: 'stomach',
    en: 'Loose stools',
    te: 'విరేచనాలు',
    hi: 'दस्त लगना',
  },
  {
    id: 'headache',
    category: 'head',
    en: 'Mild headache',
    te: 'తలనొప్పి',
    hi: 'हल्का सिरदर्द',
  },
  {
    id: 'dizziness',
    category: 'head',
    en: 'Feeling lightheaded or dizzy',
    te: 'తల తిరగడం',
    hi: 'चक्कर आना या सिर हल्का लगना',
  },
  {
    id: 'skin_rash',
    category: 'skin',
    en: 'Mild skin itch or redness',
    te: 'చర్మంపై దురద లేదా ఎర్రబడటం',
    hi: 'त्वचा पर खुजली या लालिमा',
  },
];

export const RED_FLAG_OPTIONS: RedFlagOption[] = [
  {
    id: 'breathing_difficulty',
    en: 'Difficulty breathing, fast breathing, or gasping',
    te: 'శ్వాస తీసుకోవడం కష్టంగా ఉండటం లేదా వేగంగా శ్వాస తీసుకోవడం',
    hi: 'सांस लेने में कठिनाई या तेज़ सांस चलना',
  },
  {
    id: 'chest_pain',
    en: 'Chest pain, tightness, or heaviness',
    te: 'ఛాతీలో నొప్పి, బిగుతుగా లేదా బరువుగా అనిపించడం',
    hi: 'सीने में दर्द, जकड़न या भारीपन',
  },
  {
    id: 'unresponsive',
    en: 'Extreme drowsiness, confusion, or hard to wake up',
    te: 'అతిగా మగతగా ఉండటం, గందరగోళం లేదా లేవడానికి కష్టపడటం',
    hi: 'अत्यधिक सुस्ती, भ्रम या जागने में कठिनाई',
  },
  {
    id: 'no_fluids',
    en: 'Unable to drink fluids or repeated vomiting',
    te: 'నీరు తాగలేకపోవడం లేదా ఆగకుండా వాంతులు అవడం',
    hi: 'पानी न पी पाना या लगातार उल्टी होना',
  },
  {
    id: 'high_fever_persistent',
    en: 'Very high fever (above 103°F / 39.4°C) or fever in a baby',
    te: 'తీవ్రమైన జ్వరం (103°F పైన) లేదా చిన్న శిశువుకు జ్వరం',
    hi: 'बहुत तेज़ बुखार (103°F से ऊपर) या छोटे शिशु को बुखार',
  },
  {
    id: 'sudden_weakness',
    en: 'Sudden weakness on one side, slurred speech, or fainting',
    te: 'అకస్మాత్తుగా ఒకవైపు బలహీనత, మాట తడబాటు లేదా మూర్ఛ',
    hi: 'अचानक एक तरफ कमज़ोरी, बोलने में दिक्कत या बेहोशी',
  },
];

export interface GuidanceResult {
  level: GuidanceLevel;
  headlineEn: string;
  headlineTe: string;
  headlineHi: string;
  summaryEn: string;
  summaryTe: string;
  summaryHi: string;
  safeStepsEn: string[];
  safeStepsTe: string[];
  safeStepsHi: string[];
  seeDoctorWhenEn: string[];
  seeDoctorWhenTe: string[];
  seeDoctorWhenHi: string[];
}

export function evaluateSymptomGuidance(
  ageGroup: AgeGroup,
  selectedSymptoms: string[],
  selectedRedFlags: string[],
  duration: SymptomDuration
): GuidanceResult {
  if (selectedRedFlags.length > 0) {
    return {
      level: 'urgent_care',
      headlineEn: 'Seek Urgent Medical Attention Right Away',
      headlineTe: 'వెంటనే అత్యవసర వైద్య సహాయం తీసుకోండి',
      headlineHi: 'तुरंत आपातकालीन चिकित्सा सहायता लें',
      summaryEn:
        'You selected warning signs that require prompt evaluation by a qualified doctor or hospital emergency team. Do not wait at home.',
      summaryTe:
        'మీరు ఎంచుకున్న లక్షణాలలో తక్షణ వైద్య పరీక్ష అవసరమయ్యే హెచ్చరిక సంకేతాలు ఉన్నాయి. ఆలస్యం చేయకుండా వెంటనే డాక్టర్ లేదా ఆసుపత్రిని సంప్రదించండి.',
      summaryHi:
        'आपके द्वारा चुने गए लक्षणों में ऐसे चेतावनी संकेत हैं जिनके लिए तुरंत डॉक्टर या अस्पताल की जांच आवश्यक है। घर पर प्रतीक्षा न करें।',
      safeStepsEn: [
        'Visit the nearest hospital emergency department or call emergency services (108 / 112) immediately.',
        'Keep the person sitting or resting comfortably while traveling or waiting for help.',
        'Carry current medicines, recent temperature/BP readings, and allergy details.',
        'Do not give unprescribed medicines or force food/drink if the person is very drowsy.',
      ],
      safeStepsTe: [
        'దగ్గరలోని ఆసుపత్రికి వెంటనే వెళ్లండి లేదా అత్యవసర సేవలకు (108 / 112) కాల్ చేయండి.',
        'సహాయం వచ్చే వరకు వ్యక్తిని ప్రశాంతంగా విశ్రాంతిగా కూర్చోబెట్టండి లేదా పడుకోబెట్టండి.',
        'ప్రస్తుతం వాడుతున్న మందుల వివరాలు, ఇటీవలి జ్వరం/బీపీ రికార్డులు వెంట తీసుకెళ్లండి.',
        'శ్వాస తీసుకోవడంలో ఇబ్బంది లేదా అతి మగత ఉన్నప్పుడు డాక్టర్ సలహా లేకుండా మందులు ఇవ్వవద్దు.',
      ],
      safeStepsHi: [
        'नजदीकी अस्पताल के आपातकालीन विभाग में जाएं या तुरंत 108 / 112 पर कॉल करें।',
        'मदद आने तक व्यक्ति को आरामदायक स्थिति में बैठाएं या लिटाएं।',
        'वर्तमान दवाओं की सूची, तापमान/बीपी रिकॉर्ड और एलर्जी की जानकारी साथ रखें।',
        'यदि व्यक्ति बहुत सुस्त है या सांस लेने में तकलीफ है, तो बिना सलाह के दवा या भोजन न दें।',
      ],
      seeDoctorWhenEn: [
        'Immediate in-person medical evaluation is strongly advised right now.',
      ],
      seeDoctorWhenTe: [
        'ఇప్పుడే నేరుగా డాక్టర్ పరీక్ష చేయించుకోవడం చాలా అవసరం.',
      ],
      seeDoctorWhenHi: [
        'अभी तुरंत डॉक्टर से प्रत्यक्ष जांच कराना अत्यंत आवश्यक है।',
      ],
    };
  }

  const hasFeverOrBreathing =
    selectedSymptoms.includes('mild_fever') ||
    selectedSymptoms.includes('cough') ||
    selectedSymptoms.includes('dizziness');

  const needsDoctorSoon =
    duration === '4plusdays' ||
    (duration === '2to3days' && (ageGroup === 'child' || ageGroup === 'elderly')) ||
    (ageGroup === 'elderly' && hasFeverOrBreathing) ||
    (ageGroup === 'child' && selectedSymptoms.includes('loose_stools')) ||
    selectedSymptoms.length >= 4;

  if (needsDoctorSoon) {
    const ageContextEn =
      ageGroup === 'child'
        ? 'Children can tire or dehydrate faster, so a pediatrician check is the safest step.'
        : ageGroup === 'elderly'
        ? 'For older adults, timely medical review helps prevent discomfort from worsening.'
        : 'Symptoms lasting several days or affecting multiple areas should be checked by a doctor.';

    const ageContextTe =
      ageGroup === 'child'
        ? 'పిల్లలు త్వరగా నీరసపడే అవకాశం ఉన్నందున పిల్లల డాక్టర్‌ను సంప్రదించడం సురక్షితం.'
        : ageGroup === 'elderly'
        ? 'వృద్ధుల విషయంలో లక్షణాలు పెరగకముందే డాక్టర్ సలహా తీసుకోవడం మంచిది.'
        : 'చాలా రోజులుగా ఉన్న లేదా ఎక్కువ లక్షణాల కోసం డాక్టర్‌ను సంప్రదించడం ఉత్తమం.';

    const ageContextHi =
      ageGroup === 'child'
        ? 'बच्चों में कमज़ोरी या पानी की कमी जल्दी हो सकती है, इसलिए बाल रोग विशेषज्ञ से जांच सबसे सुरक्षित है।'
        : ageGroup === 'elderly'
        ? 'बुजुर्गों के लिए समय पर डॉक्टर की सलाह लेना तकलीफ बढ़ने से रोकता है।'
        : 'कई दिनों से बने हुए लक्षणों के लिए डॉक्टर से जांच कराना सबसे अच्छा है।';

    return {
      level: 'consult_doctor',
      headlineEn: 'Consult a Qualified Doctor Soon',
      headlineTe: 'త్వరలో అర్హత కలిగిన డాక్టర్‌ను సంప్రదించండి',
      headlineHi: 'जल्द ही किसी योग्य डॉक्टर से सलाह लें',
      summaryEn: `This awareness guide does not diagnose conditions. ${ageContextEn}`,
      summaryTe: `ఇది వ్యాధి నిర్ధారణ కాదు. ${ageContextTe}`,
      summaryHi: `यह जानकारी रोग निदान नहीं है। ${ageContextHi}`,
      safeStepsEn: [
        'Schedule a visit with your family doctor or nearby clinic today or tomorrow.',
        'Offer frequent sips of clean water, warm soup, or ORS if experiencing fluid loss.',
        'Ensure peaceful rest in a well-ventilated room and monitor temperature every 4–6 hours.',
        ageGroup === 'child'
          ? 'Never give adult medicines or leftover syrups to children without a doctor’s exact dose.'
          : 'Continue any regular prescribed medications unless your doctor advises otherwise.',
      ],
      safeStepsTe: [
        'ఈ రోజు లేదా రేపు మీ కుటుంబ డాక్టర్ లేదా దగ్గరలోని క్లినిక్‌లో పరీక్ష చేయించుకోండి.',
        'శుభ్రమైన నీరు, గోరువెచ్చని సూప్ లేదా అవసరమైతే ఓఆర్ఎస్ (ORS) కొద్దికొద్దిగా తాగండి.',
        'గాలి బాగా వచ్చే గదిలో విశ్రాంతి తీసుకోండి మరియు ప్రతి 4–6 గంటలకు ఉష్ణోగ్రతను గమనించండి.',
        ageGroup === 'child'
          ? 'డాక్టర్ సలహా లేకుండా పిల్లలకు పెద్దల మందులు లేదా పాత సిరప్‌లు అస్సలు ఇవ్వవద్దు.'
          : 'మీరు రోజూ వాడే డాక్టర్ సూచించిన మందులను డాక్టర్ చెప్పే వరకు ఆపవద్దు.',
      ],
      safeStepsHi: [
        'आज या कल अपने पारिवारिक डॉक्टर या नजदीकी क्लिनिक में जांच कराएं।',
        'साफ पानी, गुनगुना सूप या आवश्यकतानुसार ओआरएस (ORS) के छोटे घूंट लेते रहें।',
        'हवादार कमरे में शांत आराम करें और हर 4–6 घंटे में तापमान जांचें।',
        ageGroup === 'child'
          ? 'डॉक्टर की सटीक सलाह के बिना बच्चों को बड़ों की दवा या पुराना सिरप कभी न दें।'
          : 'जब तक डॉक्टर न कहें, अपनी नियमित निर्धारित दवाएं बंद न करें।',
      ],
      seeDoctorWhenEn: [
        'Seek urgent care earlier if breathing feels hard, fever crosses 102°F, or drowsiness increases.',
        'Watch closely for dry mouth, fewer bathroom visits, or inability to drink fluids.',
      ],
      seeDoctorWhenTe: [
        'శ్వాస తీసుకోవడం కష్టమైతే, జ్వరం 102°F దాటితే లేదా అతిగా మగతగా ఉంటే వెంటనే ఆసుపత్రికి వెళ్లండి.',
        'నోరు ఎండిపోవడం, మూత్ర విసర్జన తగ్గడం లేదా నీరు తాగలేకపోవడం గమనిస్తే తక్షణం డాక్టర్‌ను కలవండి.',
      ],
      seeDoctorWhenHi: [
        'सांस लेने में तकलीफ हो, बुखार 102°F से ऊपर जाए या अत्यधिक सुस्ती बढ़े तो तुरंत अस्पताल जाएं।',
        'मुंह सूखना, पेशाब कम होना या तरल पदार्थ न पी पाने पर तुरंत डॉक्टर से मिलें।',
      ],
    };
  }

  const ageSafeTipsEn =
    ageGroup === 'child'
      ? [
          'Keep the child hydrated with small, frequent sips of water, milk, or fresh coconut water.',
          'Dress the child in light, breathable cotton clothes and ensure calm rest.',
          'Never give adult painkillers or leftover medicines without a pediatrician’s advice.',
        ]
      : ageGroup === 'elderly'
      ? [
          'Stand up slowly to avoid dizziness and prevent falls.',
          'Drink warm water regularly even if not feeling thirsty, and eat soft, light food.',
          'Keep regular prescribed medicines on schedule and inform a family member how you feel.',
        ]
      : [
          'Rest well and drink plenty of water or warm fluids throughout the day.',
          'Eat simple, light, home-cooked meals and avoid skipping meals.',
          'Monitor how you feel over the next 24–48 hours using Health Records.',
        ];

  const ageSafeTipsTe =
    ageGroup === 'child'
      ? [
          'పిల్లలకు కొద్దికొద్దిగా తరచుగా నీరు, పాలు లేదా కొబ్బరి నీరు తాగించండి.',
          'తేలికపాటి కాటన్ దుస్తులు వేసి ప్రశాంతంగా విశ్రాంతి తీసుకోనివ్వండి.',
          'పిల్లల డాక్టర్ సలహా లేకుండా ఏ మందులు లేదా పెద్దల మాత్రలు ఇవ్వవద్దు.',
        ]
      : ageGroup === 'elderly'
      ? [
          'కళ్ళు తిరగకుండా మరియు పడిపోకుండా ఉండటానికి లేచేటప్పుడు నెమ్మదిగా లేవండి.',
          'దాహం వేయకపోయినా రోజంతా గోరువెచ్చని నీరు తాగండి మరియు సులభంగా జీర్ణమయ్యే ఆహారం తీసుకోండి.',
          'మీ సాధారణ మందులను సమయానికి వేసుకోండి మరియు కుటుంబ సభ్యులకు మీ ఆరోగ్య పరిస్థితి తెలియజేయండి.',
        ]
      : [
          'తగినంత విశ్రాంతి తీసుకోండి మరియు రోజంతా నీరు లేదా గోరువెచ్చని ద్రవాలు ఎక్కువగా తాగండి.',
          'తేలికపాటి ఇంటి భోజనం తీసుకోండి మరియు సమయానికి తినండి.',
          'రాబోయే 24–48 గంటలలో మీ మార్పులను ఆరోగ్య రికార్డులలో నమోదు చేస్తూ గమనించండి.',
        ];

  const ageSafeTipsHi =
    ageGroup === 'child'
      ? [
          'बच्चे को थोड़ी-थोड़ी देर में पानी, दूध या नारियल पानी पिलाते रहें।',
          'हल्के सूती कपड़े पहनाएं और शांत माहौल में आराम करने दें।',
          'बाल रोग विशेषज्ञ की सलाह के बिना बड़ों की दवा कभी न दें।',
        ]
      : ageGroup === 'elderly'
      ? [
          'चक्कर आने और गिरने से बचने के लिए बिस्तर या कुर्सी से धीरे उठें।',
          'प्यास न लगने पर भी नियमित गुनगुना पानी पिएं और हल्का सुपाच्य भोजन लें।',
          'नियमित दवाएं समय पर लें और परिवार के सदस्य को अपनी स्थिति बताएं।',
        ]
      : [
          'पर्याप्त आराम करें और दिन भर भरपूर पानी या गुनगुने तरल पदार्थ लें।',
          'सादा, हल्का और घर का बना भोजन समय पर करें।',
          'अगले 24–48 घंटों तक हेल्थ रिकॉर्ड्स में अपनी स्थिति दर्ज करके ध्यान रखें।',
        ];

  return {
    level: 'home_care',
    headlineEn: 'Comfort Care & Safe Observation',
    headlineTe: 'ఇంటి వద్ద జాగ్రత్త & సురక్షిత పర్యవేక్షణ',
    headlineHi: 'घर पर देखभाल और सुरक्षित निगरानी',
    summaryEn:
      'No urgent warning signs were selected. Focus on rest, hydration, and observing any changes. This is general wellness awareness, not a medical diagnosis.',
    summaryTe:
      'ప్రస్తుతం మీరు ఎంచుకున్న వివరాలలో అత్యవసర హెచ్చరిక సంకేతాలు లేవు. విశ్రాంతి, నీరు తాగడం మరియు మార్పులను గమనించడంపై దృష్టి పెట్టండి. ఇది సాధారణ ఆరోగ్య అవగాహన మాత్రమే.',
    summaryHi:
      'अभी कोई गंभीर चेतावनी संकेत नहीं चुने गए हैं। आराम, पानी और बदलावों पर ध्यान दें। यह केवल सामान्य स्वास्थ्य जानकारी है, रोग निदान नहीं।',
    safeStepsEn: ageSafeTipsEn,
    safeStepsTe: ageSafeTipsTe,
    safeStepsHi: ageSafeTipsHi,
    seeDoctorWhenEn: [
      'If symptoms do not improve after 2–3 days or start getting worse.',
      'If fever rises, breathing becomes uncomfortable, or fluids cannot be kept down.',
    ],
    seeDoctorWhenTe: [
      '2–3 రోజుల తర్వాత కూడా తగ్గకపోతే లేదా లక్షణాలు పెరిగితే డాక్టర్‌ను కలవండి.',
      'జ్వరం పెరిగినా, శ్వాస ఇబ్బందిగా ఉన్నా లేదా నీరు తాగలేకపోయినా వెంటనే వైద్యుడిని సంప్రదించండి.',
    ],
    seeDoctorWhenHi: [
      'यदि 2–3 दिनों में सुधार न हो या लक्षण बढ़ने लगें तो डॉक्टर से मिलें।',
      'यदि बुखार बढ़े, सांस में तकलीफ हो या पानी न पिया जाए तो तुरंत डॉक्टर को दिखाएं।',
    ],
  };
}

export function deriveRecordAlerts(
  records: HealthRecord[],
  profiles: FamilyProfile[]
): RecordWarningAlert[] {
  const profileMap = new Map(profiles.map((p) => [p.id, p]));
  const alerts: RecordWarningAlert[] = [];

  for (const rec of records) {
    const profile = profileMap.get(rec.profileId);
    if (!profile) continue;

    if (typeof rec.temperatureF === 'number' && rec.temperatureF >= 100.4) {
      const isUrgent =
        rec.temperatureF >= 103 || (profile.age <= 1 && rec.temperatureF >= 100.4);
      alerts.push({
        id: `alert_temp_${rec.id}`,
        profileId: profile.id,
        profileName: profile.name,
        ageGroup: profile.ageGroup,
        date: rec.date,
        severity: isUrgent ? 'urgent' : 'caution',
        titleEn: `Elevated Temperature Recorded (${rec.temperatureF}°F)`,
        titleTe: `అధిక శరీర ఉష్ణోగ్రత నమోదైంది (${rec.temperatureF}°F)`,
        titleHi: `अधिक तापमान दर्ज किया गया (${rec.temperatureF}°F)`,
        guidanceEn: isUrgent
          ? 'High temperature reading logged. Please contact a doctor promptly for safe evaluation.'
          : 'Body temperature is above typical comfort level. Keep hydrated, rest, and consult a doctor if it continues.',
        guidanceTe: isUrgent
          ? 'అధిక ఉష్ణోగ్రత నమోదైంది. సురక్షితమైన పరీక్ష కోసం వెంటనే డాక్టర్‌ను సంప్రదించండి.'
          : 'శరీర ఉష్ణోగ్రత సాధారణం కంటే ఎక్కువగా ఉంది. నీరు తాగుతూ విశ్రాంతి తీసుకోండి, తగ్గకపోతే డాక్టర్‌ను కలవండి.',
        guidanceHi: isUrgent
          ? 'बहुत अधिक तापमान दर्ज हुआ है। सुरक्षित जांच के लिए तुरंत डॉक्टर से संपर्क करें।'
          : 'शरीर का तापमान सामान्य से अधिक है। पानी पिएं, आराम करें और बने रहने पर डॉक्टर को दिखाएं।',
      });
    }

    if (
      typeof rec.bpSystolic === 'number' &&
      typeof rec.bpDiastolic === 'number' &&
      (rec.bpSystolic >= 140 || rec.bpDiastolic >= 90 || rec.bpSystolic < 90)
    ) {
      const isUrgent =
        rec.bpSystolic >= 160 || rec.bpDiastolic >= 100 || rec.bpSystolic < 85;
      alerts.push({
        id: `alert_bp_${rec.id}`,
        profileId: profile.id,
        profileName: profile.name,
        ageGroup: profile.ageGroup,
        date: rec.date,
        severity: isUrgent ? 'urgent' : 'caution',
        titleEn: `Blood Pressure Outside Typical Range (${rec.bpSystolic}/${rec.bpDiastolic})`,
        titleTe: `రక్తపోటు సాధారణ స్థాయికి భిన్నంగా ఉంది (${rec.bpSystolic}/${rec.bpDiastolic})`,
        titleHi: `रक्तचाप सामान्य सीमा से बाहर है (${rec.bpSystolic}/${rec.bpDiastolic})`,
        guidanceEn: isUrgent
          ? 'Notable blood pressure reading recorded. Rest quietly and seek prompt medical advice.'
          : 'Reading is outside the typical comfort range. Re-check after 15 minutes of calm rest and share with your doctor.',
        guidanceTe: isUrgent
          ? 'రక్తపోటు రీడింగ్ ఎక్కువగా లేదా తక్కువగా ఉంది. ప్రశాంతంగా విశ్రాంతి తీసుకొని వెంటనే డాక్టర్ సలహా తీసుకోండి.'
          : 'రీడింగ్ సాధారణ స్థాయి కంటే భిన్నంగా ఉంది. 15 నిమిషాలు విశ్రాంతి తీసుకుని మళ్ళీ చెక్ చేసి డాక్టర్‌కు చూపించండి.',
        guidanceHi: isUrgent
          ? 'बीपी रीडिंग अधिक या कम है। शांत आराम करें और तुरंत डॉक्टर की सलाह लें।'
          : 'रीडिंग सामान्य सीमा से अलग है। 15 मिनट आराम के बाद दोबारा जांचें और डॉक्टर को दिखाएं।',
      });
    }

    if (
      typeof rec.bloodSugar === 'number' &&
      (rec.bloodSugar >= 220 || rec.bloodSugar < 70)
    ) {
      const isUrgent = rec.bloodSugar >= 280 || rec.bloodSugar < 65;
      alerts.push({
        id: `alert_sugar_${rec.id}`,
        profileId: profile.id,
        profileName: profile.name,
        ageGroup: profile.ageGroup,
        date: rec.date,
        severity: isUrgent ? 'urgent' : 'caution',
        titleEn: `Blood Sugar Reading Needs Attention (${rec.bloodSugar} mg/dL)`,
        titleTe: `రక్తంలో చక్కెర స్థాయిపై శ్రద్ధ అవసరం (${rec.bloodSugar} mg/dL)`,
        titleHi: `ब्लड शुगर स्तर पर ध्यान दें (${rec.bloodSugar} mg/dL)`,
        guidanceEn:
          rec.bloodSugar < 70
            ? 'Low sugar reading logged. If awake and able to swallow, offer quick sugar/juice and contact a doctor.'
            : 'Elevated blood sugar reading logged. Stay hydrated and consult your doctor for guidance.',
        guidanceTe:
          rec.bloodSugar < 70
            ? 'తక్కువ చక్కెర స్థాయి నమోదైంది. స్పృహలో ఉంటే వెంటనే గ్లూకోజ్ లేదా పండ్ల రసం ఇచ్చి డాక్టర్‌ను సంప్రదించండి.'
            : 'అధిక చక్కెర స్థాయి నమోదైంది. నీరు ఎక్కువగా తాగుతూ మీ డాక్టర్ సలహా తీసుకోండి.',
        guidanceHi:
          rec.bloodSugar < 70
            ? 'शुगर कम दर्ज हुई है। होश में होने पर मीठा/जूस दें और डॉक्टर से संपर्क करें।'
            : 'शुगर अधिक दर्ज हुई है। पानी पिएं और अपने डॉक्टर से सलाह लें।',
      });
    }
  }

  return alerts.sort((a, b) => b.date.localeCompare(a.date));
}
