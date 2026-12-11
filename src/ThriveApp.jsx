import React from "react";

const {useState,useRef,useEffect,useCallback}=React;

// ── DATA ─────────────────────────────────────────────────
const DAILY_PROMPTS=[
  {text:"What is one thing you accomplished today that you're proud of?",modality:"Adapted CBT",color:"#0C7A6A"},
  {text:"What's a small step you can take toward a goal you've been putting off?",modality:"Motivational Interviewing",color:"#1D4ED8"},
  {text:"Think about a challenging situation. How might a more balanced perspective help you?",modality:"REBT",color:"#5B21B6"},
  {text:"Describe what you see, hear, and feel in this moment.",modality:"Mindfulness-Based (MBSR)",color:"#047857"},
  {text:"Write three things you're grateful for today.",modality:"Positive Psychology",color:"#92400E"},
  {text:"Describe an emotion you're feeling. What might it be trying to tell you?",modality:"Emotion-Focused Therapy",color:"#B91C1C"},
  {text:"What strengths have helped you overcome challenges recently?",modality:"Strengths-Based Approach",color:"#0C7A6A"},
  {text:"What's one small thing you can do today to make tomorrow better?",modality:"Solution-Focused Brief Therapy",color:"#1D4ED8"},
  {text:"What sensations do you notice in your body right now?",modality:"Somatic Experiencing",color:"#047857"},
  {text:"Rewrite a negative thought you've had today into a more positive one.",modality:"CBT — Cognitive Restructuring",color:"#5B21B6"},
  {text:"What's one thing you can do today to take care of yourself, no matter how small?",modality:"Trauma-Informed Care",color:"#92400E"},
  {text:"What does a healthy relationship look like to you? How can you prioritize your safety?",modality:"Partner Violence — Safety Planning",color:"#B91C1C"},
  {text:"What are your dreams for the future? How can you take a step toward them today?",modality:"Hope-Centered Therapy",color:"#0C7A6A"},
  {text:"What's one thing that helps you feel safe and grounded when overwhelmed?",modality:"DBT — Distress Tolerance",color:"#1D4ED8"},
  {text:"Draw or describe an image that represents how you feel today.",modality:"Art Therapy-Inspired",color:"#5B21B6"},
  {text:"What's a challenge you've faced? How would you describe your strength in overcoming it?",modality:"Narrative Therapy",color:"#047857"},
  {text:"What would you say to validate a friend's feelings right now? Apply that to yourself.",modality:"DBT — Interpersonal Effectiveness",color:"#92400E"},
  {text:"What is your body telling you it needs today — rest, movement, connection?",modality:"Somatic Awareness",color:"#0C7A6A"},
];

const MOOD_HISTORY={
  weekly:[
    {day:"Mon",score:7,emoji:"😊",note:"Good day at school"},
    {day:"Tue",score:6,emoji:"🙂",note:"A bit tired"},
    {day:"Wed",score:4,emoji:"😔",note:"Anxious before test"},
    {day:"Thu",score:8,emoji:"😊",note:"Therapy session helped"},
    {day:"Fri",score:7,emoji:"🙂",note:"Weekend is coming!"},
    {day:"Sat",score:9,emoji:"😄",note:"Went running with friends"},
    {day:"Sun",score:6,emoji:"🙂",note:"Sunday anxiety a bit"},
  ],
  monthly:[
    {week:"Wk 1",avg:5.2},{week:"Wk 2",avg:6.1},{week:"Wk 3",avg:5.8},{week:"Wk 4",avg:6.8},
  ],
};

const EHR_CRITERIA=[
  {id:1,label:"Legal Name",fhir:"Patient.name",required:true},
  {id:2,label:"Date of Birth",fhir:"Patient.birthDate",required:true},
  {id:3,label:"Gender Identity",fhir:"Patient.gender / extension",required:true},
  {id:4,label:"Race / Ethnicity",fhir:"Patient.extension (US Core)",required:false},
  {id:5,label:"Primary Language",fhir:"Patient.communication.language",required:false},
  {id:6,label:"Home Address",fhir:"Patient.address",required:true},
  {id:7,label:"Phone / Contact",fhir:"Patient.telecom",required:true},
  {id:8,label:"Insurance / Payer ID",fhir:"Coverage.identifier",required:true},
  {id:9,label:"Medicaid / ALL Kids ID",fhir:"Coverage.identifier (Medicaid)",required:false},
  {id:10,label:"Primary Care Provider",fhir:"Patient.generalPractitioner",required:false},
  {id:11,label:"Referring Provider NPI",fhir:"ServiceRequest.requester",required:true},
  {id:12,label:"Diagnosis / ICD-10 Code",fhir:"Condition.code",required:true},
  {id:13,label:"Current Medications",fhir:"MedicationStatement / Request",required:false},
  {id:14,label:"Allergies",fhir:"AllergyIntolerance",required:false},
  {id:15,label:"Prior Mental Health History",fhir:"Condition (MH category)",required:false},
  {id:16,label:"Suicidality Screening (CSSR)",fhir:"Observation (LOINC 68792-1)",required:false},
  {id:17,label:"Trauma Screening Score",fhir:"Observation (trauma screen)",required:false},
  {id:18,label:"Substance Use History",fhir:"Condition / Observation",required:false},
  {id:19,label:"School / Grade Level",fhir:"Patient.extension (school)",required:false},
  {id:20,label:"Emergency Contact",fhir:"Patient.contact",required:true},
  {id:21,label:"Consent / Authorization Date",fhir:"Consent.dateTime",required:true},
];

const CSSRS_QUESTIONS=[
  {id:1,label:"Passive suicidal ideation",text:"Have you wished you were dead or wished you could go to sleep and not wake up?",severity:1},
  {id:2,label:"Active ideation (no plan)",text:"Have you had any thoughts of killing yourself?",severity:2},
  {id:3,label:"Active ideation with method",text:"Have you been thinking about how you might do this?",severity:3},
  {id:4,label:"Active ideation with intent",text:"Have you had these thoughts and had some intention of acting on them?",severity:4},
  {id:5,label:"Active ideation with plan",text:"Have you started to work out or worked out the details of how to kill yourself?",severity:5},
  {id:6,label:"Preparatory behavior",text:"Have you done anything, started to do anything, or prepared to do anything to end your life?",severity:6},
];

const TRAUMA_QUESTIONS=[
  {id:1,text:"Have you experienced or witnessed something that was very frightening, dangerous, or violent?",domain:"Trauma Exposure"},
  {id:2,text:"Do you have upsetting memories, nightmares, or flashbacks of something that happened to you?",domain:"Re-experiencing"},
  {id:3,text:"Do you try to avoid thinking about or doing things that remind you of an upsetting event?",domain:"Avoidance"},
  {id:4,text:"Do you feel numb, detached from others, or have trouble feeling positive emotions?",domain:"Emotional Numbing"},
  {id:5,text:"Do you feel constantly on guard, jumpy, or easily startled?",domain:"Hyperarousal"},
  {id:6,text:"Have these experiences interfered with your school, work, or relationships?",domain:"Functional Impairment"},
];

// ══════════════════════════════════════════════════════════
// POPULATION CLASSIFICATION ENGINE
// ══════════════════════════════════════════════════════════
const getPopulation=(age,veteran=false)=>{
  // Veteran status assigns ADULT profile — veteran flag is preserved separately
  // All other age categories remain unchanged
  if(age>=10&&age<=14) return "EARLY_YOUTH";
  if(age>=15&&age<=17) return "MIDDLE_YOUTH";
  if(age>=18&&age<=24) return "OLDER_YOUTH";
  if(age>=25) return "ADULT";
  return "ADULT";
};

// Veteran status is tracked as a flag on top of the population category.
// A veteran is always classified as ADULT for profile/workflow purposes,
// but retains a veteran indicator for routing to veteran-specific resources,
// providers, crisis lines, and care coordination workflows.
const getEffectivePop=(age,veteran=false)=>{
  const basePop=getPopulation(age,false);
  // Veteran overrides OLDER_YOUTH and ADULT to ADULT — never changes youth categories
  if(veteran&&age>=18) return "ADULT";
  return basePop;
};

const POPULATION_META={
  EARLY_YOUTH:  {label:"Early Youth",  icon:"🌱",color:"#1D4ED8",bg:"#DBEAFE",border:"#93C5FD",teamLabel:"Your support team",   guardianRule:"required"},
  MIDDLE_YOUTH: {label:"Middle Youth", icon:"🌿",color:"#5B21B6",bg:"#EDE9FE",border:"#C4B5FD",teamLabel:"Your support team",   guardianRule:"required"},
  OLDER_YOUTH:  {label:"Older Youth",  icon:"🌳",color:"#047857",bg:"#D1FAE5",border:"#6EE7B7",teamLabel:"Your care connections",guardianRule:"optional"},
  ADULT:        {label:"Adult",        icon:"👤",color:"#92400E",bg:"#FEF3C7",border:"#FCD34D",teamLabel:"Your care network",    guardianRule:"none"},
  VETERAN:      {label:"Veteran",      icon:"🎖️",color:"#7F1D1D",bg:"#FEE2E2",border:"#FCA5A5",teamLabel:"Your care network",    guardianRule:"none"}, // display/resources only — routing uses ADULT
};

const calcAge=(dob)=>{
  if(!dob) return null;
  const today=new Date(), b=new Date(dob);
  let age=today.getFullYear()-b.getFullYear();
  if(today.getMonth()-b.getMonth()<0||(today.getMonth()===b.getMonth()&&today.getDate()<b.getDate())) age--;
  return age;
};

const PopBadge=({pop,veteran=false,xs})=>{
  const m=POPULATION_META[pop]||POPULATION_META.ADULT;
  return(
    <span style={{display:"inline-flex",alignItems:"center",gap:5,flexWrap:"nowrap"}}>
      <span style={{display:"inline-flex",alignItems:"center",gap:4,borderRadius:99,fontWeight:800,whiteSpace:"nowrap",fontSize:xs?11:13,padding:xs?"3px 9px":"5px 13px",background:m.bg,color:m.color,border:`1px solid ${m.border}`}}>{m.icon} {m.label}</span>
      {veteran&&<span style={{display:"inline-flex",alignItems:"center",gap:3,borderRadius:99,fontWeight:800,fontSize:xs?10:12,padding:xs?"2px 7px":"3px 10px",background:"#FEE2E2",color:"#7F1D1D",border:"1px solid #FCA5A5",whiteSpace:"nowrap"}}>🎖️ Veteran</span>}
    </span>
  );
};

const showSchoolFields=(pop)=>["EARLY_YOUTH","MIDDLE_YOUTH","OLDER_YOUTH"].includes(pop);
const needsGuardian=(pop)=>pop==="EARLY_YOUTH"||pop==="MIDDLE_YOUTH";

// ── Extended REFERRALS with population fields ─────────────
const REFERRALS=[
  {id:"EC-2025-0499",name:"Tyler B.",  age:14,dob:"2011-03-12",population:"EARLY_YOUTH", veteran:false,school:"Vestavia Hills HS",   concern:"Anxiety, panic attacks",      risk:"urgent",  status:"pending",  days:1, provider:"—",                          consent:false,cssrs:4,trauma:3,guardian:"Ms. B. Brooks"},
  {id:"EC-2025-0497",name:"A.M.",      age:15,dob:"2010-08-22",population:"MIDDLE_YOUTH",veteran:false,school:"Jefferson HS",         concern:"Anxiety, school avoidance",   risk:"elevated",status:"triaged",  days:2, provider:"—",                          consent:true, cssrs:2,trauma:2,guardian:"Mr. A. Martinez"},
  {id:"EC-2025-0493",name:"Jordan T.", age:15,dob:"2010-04-15",population:"MIDDLE_YOUTH",veteran:false,school:"Parker HS",            concern:"Generalized anxiety",         risk:"elevated",status:"scheduled",days:22,provider:"Dr. Williams",              consent:true, cssrs:1,trauma:1,guardian:"Ms. Thompson"},
  {id:"EC-2025-0488",name:"K.R.",      age:17,dob:"2008-11-05",population:"MIDDLE_YOUTH",veteran:false,school:"Peer referral",        concern:"Stress, college transitions", risk:"routine", status:"active",   days:31,provider:"S. Chen",                  consent:true, cssrs:0,trauma:0,guardian:"Mr. K. Rhodes"},
  {id:"EC-2025-0479",name:"D.B.",      age:14,dob:"2011-01-30",population:"EARLY_YOUTH", veteran:false,school:"Birmingham City Schools",concern:"Grief, trauma, family loss",risk:"elevated",status:"active",   days:46,provider:"Fictional Provider — JCBH",consent:true, cssrs:2,trauma:4,guardian:"Ms. D. Brown"},
  {id:"EC-2025-0471",name:"Marcus W.", age:22,dob:"2003-06-18",population:"OLDER_YOUTH", veteran:false,school:"UAB — self-referral",  concern:"Depression, isolation",       risk:"elevated",status:"active",   days:12,provider:"Dr. Williams",              consent:true, cssrs:1,trauma:2,guardian:null},
  {id:"EC-2025-0463",name:"R.V.",      age:29,dob:"1996-02-14",population:"ADULT",        veteran:true, school:null,                  concern:"PTSD, reintegration stress",  risk:"elevated",status:"triaged",  days:5, provider:"—",                          consent:true, cssrs:2,trauma:5,guardian:null},
  {id:"EC-2025-0455",name:"T.H.",      age:45,dob:"1980-09-03",population:"ADULT",        veteran:true, school:null,                  concern:"Combat trauma, substance use", risk:"urgent",  status:"pending",  days:1, provider:"—",                          consent:false,cssrs:3,trauma:5,guardian:null},
];

const PROVIDERS=[
  {id:1,name:"Fictional Provider — Dr. Marcus Williams, LPC",photo:"👨‍⚕️",spec:"Anxiety · CBT · Adolescents",org:"Jefferson County BH",slots:3,medicaid:true,telehealth:true,wait:"< 1 week",rating:4.9,reviews:47,languages:"English",insurance:["Medicaid","ALL Kids","Blue Cross"],about:"10+ years working with teens and young adults. Specializes in anxiety, school avoidance, and CBT. Warm, collaborative approach.",match:96,populations:["EARLY_YOUTH","MIDDLE_YOUTH","OLDER_YOUTH"],veteranSpecialist:false},
  {id:2,name:"Fictional Provider — Sarah Chen, LPC-A",photo:"👩‍⚕️",spec:"Trauma · DBT · Teen girls",org:"Thrive Counseling",slots:1,medicaid:true,telehealth:true,wait:"< 1 week",rating:4.8,reviews:31,languages:"English, Mandarin",insurance:["Medicaid","Private"],about:"Certified trauma therapist with expertise in DBT and adolescent girls. Culturally responsive care.",match:88,populations:["MIDDLE_YOUTH","OLDER_YOUTH"],veteranSpecialist:false},
  {id:3,name:"Fictional Provider — JCBH Behavioral Health Services",photo:"🏥",spec:"General BH · Group therapy · All ages",org:"Jefferson County BH",slots:8,medicaid:true,telehealth:true,wait:"This week",rating:4.7,reviews:112,languages:"English, Spanish",insurance:["Medicaid","ALL Kids","Most private"],about:"Community mental health center serving all populations — youth through adult. Large team, short wait times.",match:81,populations:["EARLY_YOUTH","MIDDLE_YOUTH","OLDER_YOUTH","ADULT","VETERAN"],veteranSpecialist:false},
  {id:4,name:"Fictional Provider — Dr. Amara Patel, MD",photo:"👩‍⚕️",spec:"Child psychiatry · Medication",org:"UAB Youth Clinic",slots:0,medicaid:true,telehealth:false,wait:"6–8 wks",rating:4.9,reviews:88,languages:"English, Hindi",insurance:["Medicaid","Most insurance"],about:"Board-certified child psychiatrist. Specializes in medication management for anxiety, ADHD, and mood disorders.",match:74,populations:["EARLY_YOUTH","MIDDLE_YOUTH"],veteranSpecialist:false},
  {id:5,name:"Fictional Provider — Wellstone Adult and Family",photo:"🏢",spec:"Family therapy · ADHD · Adult care",org:"Wellstone BH",slots:5,medicaid:false,telehealth:true,wait:"1–2 weeks",rating:4.6,reviews:55,languages:"English",insurance:["Private","Sliding scale"],about:"Family-systems approach across the lifespan. Adult and adolescent specialists on staff.",match:69,populations:["OLDER_YOUTH","ADULT"],veteranSpecialist:false},
  {id:6,name:"Fictional Provider — VA Community Care Liaison",photo:"🎖️",spec:"PTSD · Combat trauma · Reintegration",org:"Alabama VA Network",slots:4,medicaid:false,telehealth:true,wait:"1–2 weeks",rating:4.8,reviews:63,languages:"English",insurance:["TRICARE","VA Community Care","Most private"],about:"Specialized behavioral health for veterans and active military. Evidence-based PTSD treatment, reintegration support, and peer specialist coordination.",match:98,populations:["VETERAN"],veteranSpecialist:true},
  {id:7,name:"Fictional Provider — Adult Wellness Center",photo:"👤",spec:"Adult BH · Depression · Anxiety",org:"Birmingham Adult MH",slots:6,medicaid:true,telehealth:true,wait:"< 1 week",rating:4.5,reviews:41,languages:"English, Spanish",insurance:["Medicaid","Blue Cross","Aetna"],about:"Dedicated adult behavioral health for clients 25 and older. Specializes in depression, anxiety, and life transitions.",match:85,populations:["ADULT"],veteranSpecialist:false},
];

const RESOURCES=[
  {icon:"🆘",name:"988 Suicide & Crisis Lifeline",type:"Crisis · 24/7 · Free",contact:"Call or text 988",tc:"#B91C1C",bg:"#FEE2E2"},
  {icon:"💬",name:"Crisis Text Line",type:"Text-based Crisis Support",contact:"Text HOME to 741741",tc:"#1D4ED8",bg:"#DBEAFE"},
  {icon:"🏥",name:"Jefferson County Behavioral Health",type:"Outpatient · Birmingham",contact:"[Fictional: contact TBD]",tc:"#0C7A6A",bg:"#C9F5EC"},
  {icon:"👩‍⚕️",name:"UAB Youth Telehealth Clinic",type:"Telehealth · Statewide",contact:"uab.edu/youth-mh",tc:"#047857",bg:"#D1FAE5"},
  {icon:"🤝",name:"NAMI Alabama Teen Peer Connection",type:"Peer Support · Ages 13–19",contact:"namialabama.org",tc:"#92400E",bg:"#FEF3C7"},
  {icon:"🚨",name:"National DV Hotline",type:"Partner Violence · 24/7",contact:"1-800-799-7233",tc:"#B91C1C",bg:"#FEE2E2"},
  {icon:"👊",name:"Gang Intervention — AL",type:"Community Safety Program",contact:"[Fictional: contact TBD]",tc:"#5B21B6",bg:"#EDE9FE"},
  {icon:"🧠",name:"AL Dept. of Mental Health",type:"Statewide Services",contact:"admh.alabama.gov",tc:"#0C7A6A",bg:"#C9F5EC"},
];

const MODALITIES=[
  {name:"Motivational Interviewing",focus:"Self-directed change",use:"Engagement, goal setting",color:"#1D4ED8"},
  {name:"Adapted CBT",focus:"Thought patterns, cognitive distortions",use:"Anxiety, depression",color:"#0C7A6A"},
  {name:"REBT",focus:"Irrational beliefs, reframing",use:"Anger, perfectionism",color:"#5B21B6"},
  {name:"DBT",focus:"Emotional regulation, distress tolerance",use:"Self-harm, BPD traits",color:"#B91C1C"},
  {name:"Mindfulness-Based (MBSR/MBCT)",focus:"Present-moment awareness",use:"Stress, anxiety",color:"#047857"},
  {name:"Positive Psychology",focus:"Strengths, gratitude",use:"Resilience building",color:"#92400E"},
  {name:"Trauma-Informed Care",focus:"Safety, trust, empowerment",use:"Trauma, PTSD",color:"#B91C1C"},
  {name:"Somatic Experiencing",focus:"Mind-body connection",use:"Trauma, anxiety",color:"#0C7A6A"},
  {name:"Narrative Therapy",focus:"Reframing personal stories",use:"Identity, empowerment",color:"#1D4ED8"},
  {name:"Art Therapy-Inspired",focus:"Creative emotional expression",use:"Non-verbal teens",color:"#5B21B6"},
  {name:"SFBT",focus:"Small actionable steps",use:"Goal-oriented work",color:"#047857"},
  {name:"EFT",focus:"Emotional awareness and processing",use:"Grief, relationships",color:"#92400E"},
];

const ONBOARDING={
  // ── Youth populations (keep existing, add new) ──────────
  Youth:[
    {icon:"👋",title:"Welcome to E-Connect!",text:"This is your private safe space. Everything you share here stays between you and your care team — no one else."},
    {icon:"🌡️",title:"Daily check-ins",text:"Check in with your mood and stress level each day. It only takes 2 minutes and helps your care team support you better."},
    {icon:"📓",title:"Journaling prompts",text:"We have 18 different therapeutic prompts to guide your journaling — from mindfulness to strength-building. Try one today!"},
    {icon:"🛠️",title:"Your coping toolkit",text:"Your toolkit has 12 activities — breathing, running, yoga, dancing, singing, drawing, crocheting, and more. Find what works for you."},
    {icon:"💬",title:"Message your care team",text:"Send a secure message to your counselor, therapist, or care coordinator anytime. They typically respond within 24 hours."},
    {icon:"🚨",title:"If you need help NOW",text:"If you are ever in crisis, call or text 988 immediately. It is free, private, and available 24/7. You are never alone."},
  ],
  EARLY_YOUTH:[
    {icon:"🌱",title:"Welcome to E-Connect!",text:"This is your safe place. Your support team — your counselor, therapist, and family — are all here to help you."},
    {icon:"🌡️",title:"Daily mood check-in",text:"Check in with how you are feeling each day. It only takes 2 minutes and helps your support team know how to help you."},
    {icon:"📓",title:"Journaling just for you",text:"We have fun, thoughtful journal prompts to help you express how you feel. You can write, draw ideas, or just make a list."},
    {icon:"🛠️",title:"Your coping toolkit",text:"Your toolkit has 12 activities like breathing exercises, drawing, dancing, and more. Find what makes you feel better."},
    {icon:"🏠",title:"Your family is part of your team",text:"Your parent or guardian can see updates on your care and help make sure you get the support you need."},
    {icon:"🚨",title:"If you need help right now",text:"Call or text 988 anytime. It is free, private, and someone is always there. You are never alone."},
  ],
  MIDDLE_YOUTH:[
    {icon:"🌿",title:"Welcome to E-Connect!",text:"This is your private space. Only your care team can see what you share here."},
    {icon:"🌡️",title:"Mood tracking",text:"Track your mood daily. Your school counselor and therapist review trends to personalize your support."},
    {icon:"📓",title:"Journaling with purpose",text:"18 therapeutic journaling prompts designed for teens — from CBT thought records to mindfulness and strength-building."},
    {icon:"🎯",title:"Goal setting",text:"Set goals with your counselor — school attendance, managing anxiety, building friendships. Track your progress here."},
    {icon:"🏫",title:"Your school counselor is connected",text:"Your school counselor can coordinate directly with your care team. You decide what gets shared."},
    {icon:"🚨",title:"Crisis resources",text:"Call or text 988 anytime — free, private, 24/7. Your safety always comes first."},
  ],
  OLDER_YOUTH:[
    {icon:"🌳",title:"Welcome to E-Connect!",text:"You are in charge of your own care. This platform supports your independence while connecting you to the right help."},
    {icon:"🔄",title:"Transition planning",text:"Whether you are moving from school to work, leaving home, or navigating a major life change — we support that transition."},
    {icon:"💼",title:"Career and education goals",text:"Your care coordinator can connect you to education resources, career counseling, and community supports."},
    {icon:"🩺",title:"Independent care management",text:"Schedule your own appointments, message your provider directly, and manage your own consent settings."},
    {icon:"🤝",title:"Your care connections",text:"You build your care network. Choose who is involved and how much they know."},
    {icon:"🚨",title:"Crisis support",text:"Call or text 988 anytime. Text HOME to 741741. You are never alone."},
  ],
  ADULT:[
    {icon:"👤",title:"Welcome to E-Connect!",text:"E-Connect provides personalized behavioral health coordination for adults. Your care network is here to support you."},
    {icon:"📅",title:"Care coordination",text:"Your care coordinator connects you to the right provider, manages scheduling, and helps navigate insurance and benefits."},
    {icon:"🧘",title:"Wellness planning",text:"Work with your care team to build a personalized wellness plan — mental health, lifestyle, and community supports."},
    {icon:"🌐",title:"Community resources",text:"Access Alabama behavioral health resources, peer support groups, and community services through the platform."},
    {icon:"🔐",title:"You control your information",text:"You decide who sees your information. Consent settings can be updated at any time."},
    {icon:"🚨",title:"Crisis support",text:"Call or text 988 anytime — free, private, and available 24/7."},
  ],
  VETERAN:[
    {icon:"🎖️",title:"Welcome, Veteran!",text:"E-Connect honors your service. This platform connects you to behavioral health care that understands your experience."},
    {icon:"🤝",title:"Veteran-aware care team",text:"Your care coordinator will match you to providers with experience in military trauma, PTSD, and reintegration support."},
    {icon:"🆘",title:"Crisis support — Veterans line",text:"Call or text 988 then press 1 for the Veterans Crisis Line. Free, confidential, and available 24/7."},
    {icon:"🔄",title:"Military transition support",text:"Whether you are transitioning out of service or navigating post-military life, your care coordinator is here to help."},
    {icon:"👥",title:"Peer support options",text:"Connect with veteran peer support specialists who understand what you have been through. You are not alone."},
    {icon:"📋",title:"VA coordination",text:"Your care team can help coordinate with your VA case manager or TRICARE plan to ensure seamless care."},
  ],
  // ── Role-based onboarding (unchanged) ───────────────────
  Parent:[
    {icon:"🏡",title:"Welcome to your family hub!",text:"This is where you manage your child's care, track their referral, and stay connected with their support team."},
    {icon:"📋",title:"Submit a support request",text:"Fill out a brief form to request mental health support for your child. A care coordinator will respond within 1 business day."},
    {icon:"📡",title:"Track the referral",text:"Once submitted, you can track your child's referral through each stage — from submission to active care."},
    {icon:"🔐",title:"You control consent",text:"You decide who sees your child's information and what is shared. You can update these settings at any time."},
    {icon:"👩‍⚕️",title:"Meet the care team",text:"Your child will be matched with a licensed therapist and care coordinator who will support your whole family."},
  ],
  School:[
    {icon:"🏫",title:"Welcome, Counselor!",text:"This portal lets you submit student referrals securely, track outcomes, and coordinate with care teams — all FERPA-compliant."},
    {icon:"📋",title:"Submit referrals easily",text:"Our smart referral form captures the minimum necessary information and automatically requests parental consent."},
    {icon:"⚡",title:"Fast matching",text:"Once consent is confirmed, our system matches students to available providers in days, not weeks."},
    {icon:"📊",title:"Track your referrals",text:"See the status of every referral you have submitted. Get notified when a student is matched or scheduled."},
  ],
  Provider:[
    {icon:"🩺",title:"Welcome, Provider!",text:"Review incoming referrals, manage your caseload, schedule CSSR and trauma screenings, and coordinate care."},
    {icon:"📥",title:"Your referral queue",text:"New referrals appear in your dashboard. Review the client concern, risk level, population type, and consent status before accepting."},
    {icon:"🧪",title:"Clinical screening tools",text:"Conduct C-SSRS and trauma screenings directly in the platform. Results are auto-documented and can be exported to EHR."},
    {icon:"📅",title:"Integrated scheduling",text:"Book telehealth or in-person sessions from your availability. Clients and families receive automatic reminders."},
  ],
  Admin:[
    {icon:"🔗",title:"Welcome, Coordinator!",text:"Manage the full referral pipeline — from submission to active care across all populations."},
    {icon:"📋",title:"Your case queue",text:"Cases are prioritized by urgency and SLA timers. Population type and veteran status are visible on every card."},
    {icon:"🩺",title:"Provider matching",text:"Match clients to available providers based on specialty, population type, insurance, telehealth preference, and location."},
    {icon:"📊",title:"Analytics dashboard",text:"Monitor program-wide outcomes, equity data, and impact metrics by population type. All data is de-identified and aggregated."},
  ],
};

// ── PRIMITIVES ────────────────────────────────────────────
const Badge=({children,v="gray",xs})=>{
  const s={teal:{bg:"#C9F5EC",c:"#0A5E52"},blue:{bg:"#DBEAFE",c:"#1E3A8A"},green:{bg:"#D1FAE5",c:"#064E3B"},amber:{bg:"#FEF3C7",c:"#78350F"},red:{bg:"#FEE2E2",c:"#7F1D1D"},purple:{bg:"#EDE9FE",c:"#4C1D95"},gray:{bg:"#F3F4F6",c:"#1F2937"},pink:{bg:"#FCE7F3",c:"#9D174D"}}[v]||{bg:"#F3F4F6",c:"#1F2937"};
  return <span style={{display:"inline-flex",alignItems:"center",gap:4,borderRadius:99,fontWeight:800,whiteSpace:"nowrap",fontSize:xs?11:13,padding:xs?"3px 8px":"4px 11px",background:s.bg,color:s.c,border:`1px solid ${s.c}25`}}>{children}</span>;
};

const RiskBadge=({level})=>{const m={urgent:["red","🔴 Urgent"],elevated:["amber","⚠ Elevated"],routine:["green","✓ Routine"],low:["green","✓ Low"]};const[vr,label]=m[level]||["gray",level];return <Badge v={vr}>{label}</Badge>;};
const StatusBadge=({status})=>{const m={triaged:"blue",pending:"amber",scheduled:"teal",active:"green",closed:"gray",confirmed:"teal"};const l={triaged:"Triaged",pending:"Pending consent",scheduled:"Scheduled",active:"Active care",closed:"Closed",confirmed:"Confirmed"};return <Badge v={m[status]||"gray"}>{l[status]||status}</Badge>;};

const Btn=({children,onClick,v="sec",sz="md",full,disabled})=>{
  const[hov,setHov]=useState(false);const[prs,setPrs]=useState(false);
  const cfg={pri:{bg:"#0C7A6A",bgH:"#0A6658",bgP:"#085549",c:"#FFF",bdr:"transparent",sh:"0 2px 8px rgba(12,122,106,.30)"},sec:{bg:"var(--card)",bgH:"#EDFAF6",bgP:"#C9F5EC",c:"var(--tx1)",bdr:"var(--bdr)",sh:"0 1px 3px rgba(0,0,0,.08)"},blue:{bg:"#1D4ED8",bgH:"#1A45BF",bgP:"#173AB0",c:"#FFF",bdr:"transparent",sh:"0 2px 8px rgba(29,78,216,.28)"},red:{bg:"#FEE2E2",bgH:"#FECACA",bgP:"#FCA5A5",c:"#7F1D1D",bdr:"#FCA5A5",sh:"none"},ghost:{bg:"transparent",bgH:"#EDFAF6",bgP:"#C9F5EC",c:"#0C7A6A",bdr:"transparent",sh:"none"},purple:{bg:"#5B21B6",bgH:"#4C1D95",bgP:"#3B0E8C",c:"#FFF",bdr:"transparent",sh:"0 2px 8px rgba(91,33,182,.28)"},amber:{bg:"#FEF3C7",bgH:"#FDE68A",bgP:"#FCD34D",c:"#78350F",bdr:"#FCD34D",sh:"none"},dark:{bg:"#1E293B",bgH:"#334155",bgP:"#0F172A",c:"#FFF",bdr:"transparent",sh:"0 2px 8px rgba(30,41,59,.3)"}};
  const c=cfg[v]||cfg.sec;const bg=prs?c.bgP:hov?c.bgH:c.bg;
  const pad={sm:"8px 16px",md:"11px 22px",lg:"14px 28px"}[sz]||"11px 22px";
  const fs={sm:13,md:15,lg:16}[sz]||15;
  return <button onClick={disabled?undefined:onClick} disabled={!!disabled} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>{setHov(false);setPrs(false)}} onMouseDown={()=>setPrs(true)} onMouseUp={()=>setPrs(false)} style={{display:"inline-flex",alignItems:"center",gap:7,padding:pad,borderRadius:"var(--r-sm)",fontSize:fs,fontWeight:700,fontFamily:"inherit",cursor:disabled?"not-allowed":"pointer",border:`2px solid ${c.bdr==="transparent"?"transparent":c.bdr}`,background:bg,color:c.c,opacity:disabled?.5:1,transition:"background .14s,transform .1s",transform:prs?"scale(.97)":hov?"scale(1.01)":"scale(1)",boxShadow:hov&&!prs?c.sh:"none",width:full?"100%":undefined,justifyContent:full?"center":undefined,whiteSpace:"nowrap",userSelect:"none",minHeight:44}}>{children}</button>;
};

const Card=({children,sx={},accent,onClick})=>{
  const[h,setH]=useState(false);
  return <div onClick={onClick} role={onClick?"button":undefined} tabIndex={onClick?0:undefined} onMouseEnter={()=>onClick&&setH(true)} onMouseLeave={()=>setH(false)} style={{background:"var(--card)",borderRadius:"var(--r)",padding:"24px 28px",border:`1.5px solid ${h?"var(--teal-mid)":"var(--bdr)"}`,boxShadow:h?"var(--sh)":"var(--sh-xs)",transition:"all .18s",transform:h?"translateY(-2px)":"none",cursor:onClick?"pointer":undefined,...(accent?{borderTop:`4px solid ${accent}`,paddingTop:20}:{}),...sx}}>{children}</div>;
};

const Stat=({value,label,delta,up,icon,accent="#0C7A6A",bg})=>(
  <Card sx={{padding:"20px 22px",background:bg||"var(--card)"}} accent={accent}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
      <div style={{fontSize:12,fontWeight:800,textTransform:"uppercase",letterSpacing:".09em",color:"var(--tx4)"}}>{label}</div>
      {icon&&<span style={{fontSize:24}}>{icon}</span>}
    </div>
    <div style={{fontSize:38,fontWeight:900,color:accent,lineHeight:1,marginBottom:6}}>{value}</div>
    {delta&&<div style={{fontSize:13,fontWeight:700,color:up?"var(--green)":"var(--red)",display:"flex",alignItems:"center",gap:4}}>{up?"↑":"↓"} {delta}</div>}
  </Card>
);

const Bar=({pct,color="var(--teal)",h=8})=>(
  <div style={{height:h,background:"var(--bg2)",borderRadius:99,overflow:"hidden"}}>
    <div style={{height:"100%",width:`${Math.min(100,pct)}%`,background:color,borderRadius:99,transition:"width .5s ease"}}/>
  </div>
);

const HR=({my=14})=><div style={{height:1,background:"var(--bdr-lt)",margin:`${my}px 0`}}/>;

const Alert=({type="info",children})=>{
  const cfg={info:{bg:"#EFF6FF",bdr:"#93C5FD",bdrl:"#1D4ED8",c:"#1E3A8A",icon:"ℹ️"},warning:{bg:"#FFFBEB",bdr:"#FCD34D",bdrl:"#92400E",c:"#78350F",icon:"⚠️"},danger:{bg:"#FFF5F5",bdr:"#FCA5A5",bdrl:"#B91C1C",c:"#7F1D1D",icon:"🚨"},success:{bg:"#ECFDF5",bdr:"#6EE7B7",bdrl:"#047857",c:"#064E3B",icon:"✅"},mint:{bg:"#EDFAF6",bdr:"#4DB8A4",bdrl:"#0C7A6A",c:"#0A5E52",icon:"💡"},purple:{bg:"#F5F3FF",bdr:"#C4B5FD",bdrl:"#5B21B6",c:"#4C1D95",icon:"🔐"}};
  const s=cfg[type]||cfg.info;
  return <div role={type==="danger"?"alert":"status"} style={{background:s.bg,border:`1px solid ${s.bdr}`,borderLeft:`5px solid ${s.bdrl}`,borderRadius:"var(--r-sm)",padding:"13px 16px",display:"flex",gap:11,fontSize:14.5,color:s.c,lineHeight:1.6}}><span style={{flexShrink:0,fontSize:17}}>{s.icon}</span><div>{children}</div></div>;
};

const EW=({children,color})=><div style={{fontSize:12,fontWeight:800,textTransform:"uppercase",letterSpacing:".1em",color:color||"var(--teal)",marginBottom:8}}>{children}</div>;
const SH=({title,sub,action,mb=18})=>(
  <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-between",marginBottom:mb}}>
    <div><h2 style={{fontSize:19,fontWeight:800,color:"var(--tx1)",marginBottom:sub?4:0}}>{title}</h2>{sub&&<p style={{fontSize:14.5,color:"var(--tx4)"}}>{sub}</p>}</div>
    {action}
  </div>
);

const Steps=({steps,cur})=>(
  <div style={{display:"flex",alignItems:"center",margin:"6px 0"}}>
    {steps.map((s,i)=>{
      const done=i<cur,active=i===cur;
      return <div key={s} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",position:"relative"}}>
        {i<steps.length-1&&<div style={{position:"absolute",left:"50%",top:17,width:"100%",height:2,background:done?"var(--teal)":"var(--bdr)",zIndex:0}}/>}
        <div style={{width:34,height:34,borderRadius:"50%",fontSize:14,fontWeight:800,display:"flex",alignItems:"center",justifyContent:"center",position:"relative",zIndex:1,background:done?"var(--teal)":"var(--card)",border:`2.5px solid ${done?"var(--teal)":active?"var(--teal)":"var(--bdr)"}`,color:done?"white":active?"var(--teal)":"var(--tx5)",boxShadow:active?"0 0 0 5px rgba(12,122,106,.18)":"none",transition:"all .2s"}}>{done?"✓":active?"→":i+1}</div>
        <div style={{fontSize:11,fontWeight:done||active?700:500,color:done||active?"var(--tx2)":"var(--tx5)",textAlign:"center",marginTop:7,maxWidth:72,lineHeight:1.35}}>{s}</div>
      </div>;
    })}
  </div>
);

const Toggle=({on,onChange})=>(
  <button onClick={()=>onChange(!on)} role="switch" aria-checked={on} style={{width:44,height:24,borderRadius:99,border:`2px solid ${on?"var(--teal)":"var(--bdr)"}`,cursor:"pointer",background:on?"var(--teal)":"#E5E7EB",position:"relative",transition:"all .2s",flexShrink:0,boxShadow:on?"0 0 0 3px rgba(12,122,106,.2)":"none"}}>
    <div style={{position:"absolute",top:2,left:on?22:2,width:16,height:16,borderRadius:"50%",background:"white",transition:"left .2s",boxShadow:"0 1px 4px rgba(0,0,0,.2)"}}/>
  </button>
);

const iSt={width:"100%",padding:"11px 14px",border:"2px solid var(--bdr)",borderRadius:"var(--r-sm)",fontSize:15,fontFamily:"inherit",color:"var(--tx2)",background:"var(--card)",outline:"none",transition:"border .15s",minHeight:46};
const iFoc=e=>{e.target.style.borderColor="var(--teal)";e.target.style.boxShadow="0 0 0 3px rgba(12,122,106,.2)"};
const iBlr=e=>{e.target.style.borderColor="var(--bdr)";e.target.style.boxShadow="none"};
const TH=({children})=><th style={{textAlign:"left",fontSize:12,fontWeight:800,textTransform:"uppercase",letterSpacing:".07em",color:"var(--tx4)",padding:"9px 13px",borderBottom:"2px solid var(--bdr)",background:"var(--bg2)",whiteSpace:"nowrap"}}>{children}</th>;

// ── STAR RATING ───────────────────────────────────────────
const Stars=({rating})=>(
  <span style={{color:"#F59E0B",fontSize:14}}>
    {"★".repeat(Math.floor(rating))}{"☆".repeat(5-Math.floor(rating))}
    <span style={{color:"var(--tx4)",fontSize:12,marginLeft:4}}>{rating}</span>
  </span>
);

// ── MOOD SPARKLINE ────────────────────────────────────────
const MoodChart=({data,height=80})=>{
  const max=Math.max(...data.map(d=>d.score));
  return(
    <div style={{display:"flex",alignItems:"flex-end",gap:6,height}}>
      {data.map((d,i)=>(
        <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
          <div style={{fontSize:11,fontWeight:700,color:"var(--tx4)"}}>{d.score}</div>
          <div title={d.note} style={{width:"100%",height:`${(d.score/max)*(height-28)}px`,background:d.score>=7?"#0C7A6A":d.score>=5?"#1D4ED8":"#F59E0B",borderRadius:"4px 4px 0 0",minHeight:4,cursor:"help",transition:"opacity .2s"}} onMouseEnter={e=>e.target.style.opacity=".7"} onMouseLeave={e=>e.target.style.opacity="1"}/>
          <div style={{fontSize:10,color:"var(--tx5)"}}>{d.day||d.week}</div>
        </div>
      ))}
    </div>
  );
};

// ── ONBOARDING MODAL ──────────────────────────────────────
const OnboardingModal=({role,onClose})=>{
  const[step,setStep]=useState(0);
  // Map role → population onboarding key
  const popKey={"Youth":"EARLY_YOUTH","MIDDLE_YOUTH":"MIDDLE_YOUTH","OLDER_YOUTH":"OLDER_YOUTH","ADULT":"ADULT","VETERAN":"VETERAN"}[role];
  const steps=ONBOARDING[popKey]||ONBOARDING[role]||ONBOARDING.Admin;
  const isLast=step===steps.length-1;
  const s=steps[step];
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.5)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:9999,padding:20}}>
      <div style={{background:"var(--card)",borderRadius:"var(--r-lg)",padding:"48px 44px",maxWidth:500,width:"100%",boxShadow:"var(--sh-lg)",position:"relative",textAlign:"center"}}>
        <div style={{fontSize:56,marginBottom:16}}>{s.icon}</div>
        <div style={{fontSize:12,fontWeight:800,textTransform:"uppercase",letterSpacing:".1em",color:"var(--teal)",marginBottom:8}}>Step {step+1} of {steps.length}</div>
        <h2 style={{fontSize:24,fontWeight:900,marginBottom:12,color:"var(--tx1)"}}>{s.title}</h2>
        <p style={{fontSize:15.5,color:"var(--tx3)",lineHeight:1.7,marginBottom:28}}>{s.text}</p>
        <div style={{display:"flex",gap:6,justifyContent:"center",marginBottom:28}}>
          {steps.map((_,i)=><div key={i} style={{width:i===step?24:8,height:8,borderRadius:99,background:i===step?"var(--teal)":i<step?"var(--teal-mid)":"var(--bdr)",transition:"all .2s"}}/>)}
        </div>
        <div style={{display:"flex",gap:10,justifyContent:"center"}}>
          {step>0&&<Btn v="sec" onClick={()=>setStep(s=>s-1)}>← Back</Btn>}
          {!isLast?<Btn v="pri" onClick={()=>setStep(s=>s+1)}>Next →</Btn>:<Btn v="pri" onClick={onClose}>Let's get started! 🎉</Btn>}
        </div>
        <button onClick={onClose} style={{position:"absolute",top:16,right:16,background:"none",border:"none",cursor:"pointer",fontSize:20,color:"var(--tx5)",fontFamily:"inherit"}}>✕</button>
      </div>
    </div>
  );
};


// ══════════════════════════════════════════════════════════
// PROTOTYPE DISCLAIMER MODAL — shown on every page load
// ══════════════════════════════════════════════════════════
const DisclaimerModal=({onAccept})=>{
  const[checked,setChecked]=useState(false);
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.65)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:99999,padding:20,backdropFilter:"blur(4px)"}}>
      <div style={{background:"var(--card)",borderRadius:"var(--r-lg)",padding:"44px 48px",maxWidth:620,width:"100%",boxShadow:"0 24px 64px rgba(0,0,0,.4)",position:"relative",maxHeight:"90vh",overflowY:"auto"}}>

        {/* Header */}
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{width:64,height:64,borderRadius:18,background:"linear-gradient(135deg,#2F3E9E,#00B8A9)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:30,margin:"0 auto 16px",boxShadow:"0 4px 16px rgba(12,122,106,.35)"}}>🔗</div>
          <h1 style={{fontSize:22,fontWeight:900,color:"var(--tx1)",marginBottom:6}}>EPSE-Thrive — Prototype</h1>
          <div style={{display:"inline-flex",alignItems:"center",gap:7,background:"#FEF3C7",border:"1.5px solid #FCD34D",borderRadius:99,padding:"5px 14px",fontSize:12,fontWeight:800,color:"#92400E"}}>
            ⚠️ PROTOTYPE · FOR DEMONSTRATION ONLY
          </div>
        </div>

        {/* Main disclaimer */}
        <div style={{background:"#FFF5F5",border:"2px solid #FCA5A5",borderRadius:"var(--r)",padding:"18px 20px",marginBottom:20}}>
          <div style={{fontSize:14,fontWeight:900,color:"#B91C1C",marginBottom:10}}>🚨 Important — please read before continuing</div>
          <div style={{fontSize:14,color:"#7F1D1D",lineHeight:1.75}}>
            <strong>This is a non-functional prototype</strong> built for demonstration, investor, and grant purposes only.
            <br/><br/>
            ✗ &nbsp;<strong>No real data is collected, stored, or transmitted.</strong><br/>
            ✗ &nbsp;<strong>All names, providers, referral IDs, and clinical data are entirely fictional.</strong><br/>
            ✗ &nbsp;<strong>This platform is not HIPAA-compliant in its current form.</strong><br/>
            ✗ &nbsp;<strong>Clinical screening tools (C-SSRS, PHQ-A, GAD-7) are for demonstration only.</strong><br/>
            ✗ &nbsp;<strong>This is not a crisis service or substitute for professional mental health care.</strong>
          </div>
        </div>

        {/* Crisis box */}
        <div style={{background:"#B91C1C",borderRadius:"var(--r-sm)",padding:"14px 18px",marginBottom:20,display:"flex",alignItems:"center",gap:12}}>
          <span style={{fontSize:24,flexShrink:0}}>🆘</span>
          <div>
            <div style={{fontSize:14,fontWeight:900,color:"white",marginBottom:2}}>If you or someone you know is in crisis right now:</div>
            <div style={{fontSize:14,color:"rgba(255,255,255,.9)"}}>Call or text <strong>988</strong> (Suicide & Crisis Lifeline) · Text HOME to <strong>741741</strong> · Call <strong>911</strong></div>
            <div style={{fontSize:12,color:"rgba(255,255,255,.72)",marginTop:3}}>Free · Private · Available 24 hours a day, 7 days a week</div>
          </div>
        </div>

        {/* IP notice */}
        <div style={{background:"var(--bg2)",border:"1px solid var(--bdr)",borderRadius:"var(--r-sm)",padding:"13px 16px",marginBottom:20}}>
          <div style={{fontSize:13,color:"var(--tx3)",lineHeight:1.65}}>
            🔐 <strong>Intellectual Property Notice:</strong> EPSE-Thrive is a patent-pending platform developed by EPSE Enterprises LLC (Patent Application No. 63875629, filed 09/17/2025). This prototype contains proprietary information. Unauthorized reproduction or distribution is prohibited.
          </div>
          <div style={{marginTop:8,fontSize:13,color:"var(--tx4)"}}>
            Contact: <strong>feliciasoodeen@epse2021.org</strong> · <a href="https://www.epse2021.org" target="_blank" rel="noopener noreferrer" style={{color:"var(--teal)",fontWeight:700}}>epse2021.org</a> · (205) 675-0169
          </div>
        </div>

        {/* Checkbox confirmation */}
        <label style={{display:"flex",alignItems:"flex-start",gap:13,marginBottom:22,cursor:"pointer",padding:"14px 16px",background:checked?"#ECFDF5":"var(--bg2)",border:`2px solid ${checked?"#6EE7B7":"var(--bdr)"}`,borderRadius:"var(--r-sm)",transition:"all .2s"}}>
          <input type="checkbox" checked={checked} onChange={e=>setChecked(e.target.checked)} style={{accentColor:"var(--teal)",width:20,height:20,marginTop:2,flexShrink:0,cursor:"pointer"}}/>
          <span style={{fontSize:14.5,fontWeight:700,color:checked?"#047857":"var(--tx2)",lineHeight:1.6}}>
            I understand this is a prototype for demonstration purposes only. I will not enter real personal health information, and I acknowledge that this platform is not a clinical service.
          </span>
        </label>

        <Btn v="pri" full sz="lg" disabled={!checked} onClick={onAccept}>
          I understand — enter the prototype →
        </Btn>
        {!checked&&<p style={{fontSize:13,color:"var(--tx5)",textAlign:"center",marginTop:10}}>Please check the box above to continue.</p>}
      </div>
    </div>
  );
};


// ══════════════════════════════════════════════════════════
// REC 6 — GLOBAL SEARCH BAR
// ══════════════════════════════════════════════════════════
const SEARCH_INDEX=[
  {id:"home",label:"Home",desc:"Platform overview and portal selection",emoji:"🏠"},
  {id:"youth",label:"Dashboard",desc:"Wellness check-in, mood, care team",emoji:"🌱"},
  {id:"youth",label:"Early Dashboard",desc:"Ages 10-14 · Mood check-in · Journaling · Parent support · School team · Coping toolkit",emoji:"🌱"},
  {id:"youth",label:"Middle Dashboard",desc:"Ages 15-17 · Mood tracking · Journaling · Counselor support · Goal setting",emoji:"🌿"},
  {id:"youth",label:"Older Dashboard",desc:"Ages 18-24 · Transition planning · Independent care · Career goals",emoji:"🌳"},
  {id:"youth",label:"Adult Dashboard",desc:"Ages 25+ · Care coordination · Appointments · Wellness plans · Community resources",emoji:"👤"},
  {id:"youth",label:"Veteran Dashboard",desc:"Veterans · Care coordination · Crisis support · Military transition · Peer support",emoji:"🎖️"},
  {id:"journal",label:"Wellness Journal",desc:"18 therapeutic prompts and mood tracking",emoji:"📓"},
  {id:"mood",label:"Mood History",desc:"Weekly and monthly mood charts and insights",emoji:"📈"},
  {id:"family",label:"Family / Caregiver",desc:"Support request, consent, referral tracking",emoji:"🏡"},
  {id:"school",label:"School Referral",desc:"FERPA-aware referral submission form",emoji:"🏫"},
  {id:"provider",label:"Provider Dashboard",desc:"Referral queue, caseload, scheduling",emoji:"🩺"},
  {id:"coordinator",label:"Care Coordination",desc:"Case queue, provider matching, activity feed",emoji:"🔗"},
  {id:"cssrs",label:"C-SSRS Screening",desc:"Columbia Suicide Severity Rating Scale",emoji:"🧪"},
  {id:"trauma",label:"Trauma Screening",desc:"Standardized trauma assessment tool",emoji:"🔬"},
  {id:"safety",label:"Safety Plan Builder",desc:"Co-build personalized crisis safety plans",emoji:"🛡️"},
  {id:"treatment",label:"Treatment Plan",desc:"Goals, interventions, progress documentation",emoji:"📋"},
  {id:"notes",label:"Session Notes",desc:"SOAP notes with CPT billing codes and time",emoji:"📝"},
  {id:"screening",label:"More Screenings",desc:"PHQ-A, GAD-7, CRAFFT screening tools",emoji:"🧠"},
  {id:"providers",label:"Provider Matching",desc:"AI-assisted provider profiles and selection",emoji:"👩‍⚕️"},
  {id:"messages",label:"Family Messages",desc:"Secure messaging between family and care team",emoji:"💬"},
  {id:"progress",label:"Progress Tracker",desc:"Care journey timeline and goal milestones",emoji:"🎯"},
  {id:"ehr",label:"EHR Matching",desc:"21-criteria FHIR-based health record matching",emoji:"🏥"},
  {id:"consent",label:"Consent Center",desc:"Manage who sees your child's information",emoji:"🔐"},
  {id:"tracker",label:"Referral Tracker",desc:"Real-time referral status and history",emoji:"📡"},
  {id:"resources",label:"Crisis Resources",desc:"988, crisis lines, Alabama mental health services",emoji:"🔍"},
  {id:"appointments",label:"Appointments",desc:"Schedule sessions, telehealth, billing records",emoji:"📅"},
  {id:"telehealth",label:"Telehealth",desc:"Zoom and Microsoft Teams session management",emoji:"📹"},
  {id:"school_dash",label:"School District",desc:"Aggregate referral data by school — de-identified",emoji:"🏫"},
  {id:"analytics",label:"Analytics",desc:"Program-wide outcomes and equity data",emoji:"📊"},
  {id:"impact",label:"Impact Report",desc:"Funder and investor metrics — confidential",emoji:"💼"},
];

const GlobalSearch=({nav,onClose})=>{
  const[q,setQ]=useState("");
  const[sel,setSel]=useState(0);
  const inputRef=useRef(null);
  useEffect(()=>{inputRef.current&&inputRef.current.focus();},[]);
  const results=q.trim().length>0
    ? SEARCH_INDEX.filter(x=>x.label.toLowerCase().includes(q.toLowerCase())||x.desc.toLowerCase().includes(q.toLowerCase()))
    : SEARCH_INDEX;
  const handleKey=e=>{
    if(e.key==="ArrowDown"){setSel(s=>Math.min(s+1,results.length-1));e.preventDefault();}
    else if(e.key==="ArrowUp"){setSel(s=>Math.max(s-1,0));e.preventDefault();}
    else if(e.key==="Enter"&&results[sel]){nav(results[sel].id);onClose();}
    else if(e.key==="Escape"){onClose();}
  };
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.5)",zIndex:9998,display:"flex",alignItems:"flex-start",justifyContent:"center",paddingTop:80,padding:"80px 20px 20px"}} onClick={onClose}>
      <div style={{background:"var(--card)",borderRadius:"var(--r-lg)",width:"100%",maxWidth:580,boxShadow:"var(--sh-lg)",overflow:"hidden"}} onClick={e=>e.stopPropagation()}>
        <div style={{padding:"16px 18px",borderBottom:"1px solid var(--bdr)",display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:18}}>🔍</span>
          <input ref={inputRef} value={q} onChange={e=>{setQ(e.target.value);setSel(0);}} onKeyDown={handleKey} placeholder="Search pages, features, tools..." style={{flex:1,border:"none",outline:"none",fontSize:16,background:"transparent",color:"var(--tx1)",fontFamily:"inherit"}} aria-label="Search"/>
          <button onClick={onClose} style={{background:"var(--bg2)",border:"1px solid var(--bdr)",borderRadius:"var(--r-xs)",padding:"3px 9px",cursor:"pointer",fontSize:13,color:"var(--tx5)",fontFamily:"inherit"}}>Esc</button>
        </div>
        <div style={{maxHeight:400,overflowY:"auto"}}>
          {results.length===0&&<div style={{padding:"28px 20px",textAlign:"center",color:"var(--tx5)",fontSize:15}}>No results for "{q}"</div>}
          {results.map((r,i)=>(
            <div key={r.id} onClick={()=>{nav(r.id);onClose();}} onMouseEnter={()=>setSel(i)}
              style={{display:"flex",alignItems:"center",gap:13,padding:"12px 18px",cursor:"pointer",background:sel===i?"var(--teal-ltt)":"transparent",borderLeft:`3px solid ${sel===i?"var(--teal)":"transparent"}`,transition:"background .1s"}}>
              <span style={{fontSize:20,width:28,textAlign:"center",flexShrink:0}}>{r.emoji}</span>
              <div style={{flex:1}}>
                <div style={{fontSize:14.5,fontWeight:700,color:sel===i?"var(--teal-h)":"var(--tx1)"}}>{r.label}</div>
                <div style={{fontSize:12.5,color:"var(--tx5)"}}>{r.desc}</div>
              </div>
              {sel===i&&<span style={{fontSize:12,color:"var(--teal)",fontWeight:700}}>Enter ↵</span>}
            </div>
          ))}
        </div>
        <div style={{padding:"10px 18px",borderTop:"1px solid var(--bdr)",display:"flex",gap:16,fontSize:12,color:"var(--tx5)"}}>
          <span>↑↓ navigate</span><span>↵ select</span><span>Esc close</span>
          <span style={{marginLeft:"auto"}}>{results.length} results</span>
        </div>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════
// REC 7 — BREADCRUMB NAVIGATION
// ══════════════════════════════════════════════════════════
const PAGE_META={
  home:{label:"Home",parent:null},
  youth:{label:"Dashboard",parent:"home"},
  wellness:{label:"My Wellness Toolkit",parent:"youth"},
  explore:{label:"Explore & Create",parent:"home"},
  journal:{label:"Wellness Journal",parent:"youth"},
  mood:{label:"Mood History",parent:"youth"},
  veteran:{label:"Veteran Hub",parent:"home"},
  family:{label:"Family / Caregiver",parent:"home"},
  school:{label:"School Referral",parent:"home"},
  provider:{label:"Provider Dashboard",parent:"home"},
  coordinator:{label:"Care Coordination",parent:"home"},
  cssrs:{label:"C-SSRS Screening",parent:"coordinator"},
  trauma:{label:"Trauma Screening",parent:"coordinator"},
  safety:{label:"Safety Plan Builder",parent:"youth"},
  treatment:{label:"Treatment Plan",parent:"provider"},
  notes:{label:"Session Notes",parent:"provider"},
  screening:{label:"More Screenings",parent:"provider"},
  providers:{label:"Provider Matching",parent:"coordinator"},
  messages:{label:"Family Messages",parent:"family"},
  progress:{label:"Progress Tracker",parent:"youth"},
  ehr:{label:"EHR Matching",parent:"coordinator"},
  consent:{label:"Consent Center",parent:"family"},
  tracker:{label:"Referral Tracker",parent:"coordinator"},
  resources:{label:"Crisis Resources",parent:"home"},
  appointments:{label:"Appointments",parent:"youth"},
  telehealth:{label:"Telehealth",parent:"appointments"},
  school_dash:{label:"School District",parent:"coordinator"},
  analytics:{label:"Analytics",parent:"coordinator"},
  impact:{label:"Impact Report",parent:"analytics"},
};

const Breadcrumb=({page,nav})=>{
  const buildCrumbs=(p)=>{
    const crumbs=[];
    let current=p;
    while(current&&PAGE_META[current]){
      crumbs.unshift({id:current,...PAGE_META[current]});
      current=PAGE_META[current].parent;
    }
    if(crumbs.length===0||crumbs[0].id!=="home") crumbs.unshift({id:"home",label:"Home",parent:null});
    return crumbs;
  };
  const crumbs=buildCrumbs(page);
  if(crumbs.length<=1) return null;
  return(
    <div style={{display:"flex",alignItems:"center",gap:6,padding:"8px 32px",background:"var(--card)",borderBottom:"1px solid var(--bdr-lt)",fontSize:13,color:"var(--tx5)",flexShrink:0}}>
      {crumbs.map((c,i)=>(
        <React.Fragment key={c.id}>
          {i>0&&<span style={{color:"var(--bdr)",fontSize:14}}>›</span>}
          {i<crumbs.length-1
            ? <button onClick={()=>nav(c.id)} style={{background:"none",border:"none",cursor:"pointer",color:"var(--teal)",fontWeight:600,fontSize:13,fontFamily:"inherit",padding:"2px 4px",borderRadius:"var(--r-xs)"}} onMouseEnter={e=>e.target.style.textDecoration="underline"} onMouseLeave={e=>e.target.style.textDecoration="none"}>{c.label}</button>
            : <span style={{color:"var(--tx3)",fontWeight:700}}>{c.label}</span>
          }
        </React.Fragment>
      ))}
    </div>
  );
};

// ══════════════════════════════════════════════════════════
// REC 8 — NOTIFICATIONS CENTER
// ══════════════════════════════════════════════════════════
const NOTIFICATIONS=[
  {id:1,type:"referral",icon:"📋",title:"New referral matched",body:"Jordan T. matched to Fictional Provider — Dr. Marcus Williams, LPC",time:"2 min ago",unread:true,page:"tracker"},
  {id:2,type:"appointment",icon:"📅",title:"Appointment reminder",body:"Session tomorrow: Jordan T. — Thursday May 22 at 3:30 PM",time:"1 hr ago",unread:true,page:"appointments"},
  {id:3,type:"message",icon:"💬",title:"New message from Ms. Rivera",body:"Hi Jordan — how did the breathing exercises go this week?",time:"3 hrs ago",unread:true,page:"messages"},
  {id:4,type:"screening",icon:"🧪",title:"C-SSRS screening due",body:"Tyler B. (EC-2025-0499) — urgent risk level, screening recommended",time:"Today",unread:true,page:"cssrs"},
  {id:5,type:"consent",icon:"🔐",title:"Consent review due",body:"Jordan T. — 90-day consent review scheduled for Aug 20, 2025",time:"Yesterday",unread:false,page:"consent"},
  {id:6,type:"referral",icon:"📡",title:"Referral EC-2025-0497 triaged",body:"A.M., age 15 — elevated risk, awaiting provider match",time:"2 days ago",unread:false,page:"tracker"},
];

const NotificationsPanel=({onClose,nav})=>{
  const[notifs,setNotifs]=useState(NOTIFICATIONS);
  const unreadCount=notifs.filter(n=>n.unread).length;
  const markAllRead=()=>setNotifs(n=>n.map(x=>({...x,unread:false})));
  const dismiss=(id)=>setNotifs(n=>n.filter(x=>x.id!==id));
  const typeColors={referral:"#0C7A6A",appointment:"#1D4ED8",message:"#5B21B6",screening:"#B91C1C",consent:"#92400E"};
  return(
    <div style={{position:"fixed",top:0,right:0,bottom:0,width:380,background:"var(--card)",boxShadow:"-4px 0 24px rgba(0,0,0,.15)",zIndex:9997,display:"flex",flexDirection:"column",borderLeft:"1.5px solid var(--bdr)"}}>
      <div style={{padding:"18px 20px",borderBottom:"1px solid var(--bdr)",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
        <div>
          <div style={{fontSize:17,fontWeight:800}}>🔔 Notifications</div>
          <div style={{fontSize:13,color:"var(--tx5)"}}>{unreadCount} unread</div>
        </div>
        <div style={{display:"flex",gap:9}}>
          {unreadCount>0&&<button onClick={markAllRead} style={{background:"none",border:"1px solid var(--bdr)",borderRadius:"var(--r-sm)",padding:"5px 12px",cursor:"pointer",fontSize:12.5,color:"var(--teal)",fontWeight:700,fontFamily:"inherit"}}>Mark all read</button>}
          <button onClick={onClose} style={{background:"var(--bg2)",border:"1px solid var(--bdr)",borderRadius:"var(--r-sm)",padding:"5px 11px",cursor:"pointer",fontSize:15,fontFamily:"inherit"}}>✕</button>
        </div>
      </div>
      <div style={{flex:1,overflowY:"auto"}}>
        {notifs.length===0&&<div style={{padding:40,textAlign:"center",color:"var(--tx5)"}}>No notifications</div>}
        {notifs.map(n=>(
          <div key={n.id} style={{padding:"14px 20px",borderBottom:"1px solid var(--bdr-lt)",background:n.unread?"var(--teal-ltt)":"var(--card)",cursor:"pointer",transition:"background .15s"}}
            onMouseEnter={e=>e.currentTarget.style.background="var(--bg2)"}
            onMouseLeave={e=>e.currentTarget.style.background=n.unread?"var(--teal-ltt)":"var(--card)"}>
            <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
              <div style={{width:38,height:38,borderRadius:10,background:`${typeColors[n.type]}15`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0,border:`1px solid ${typeColors[n.type]}30`}}>{n.icon}</div>
              <div style={{flex:1,minWidth:0}} onClick={()=>{nav(n.page);onClose();}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:3}}>
                  <div style={{fontSize:14,fontWeight:n.unread?800:600,color:"var(--tx1)"}}>{n.title}</div>
                  {n.unread&&<div style={{width:8,height:8,borderRadius:"50%",background:"var(--teal)",flexShrink:0,marginTop:4,marginLeft:6}}/>}
                </div>
                <div style={{fontSize:13,color:"var(--tx4)",lineHeight:1.5,marginBottom:4}}>{n.body}</div>
                <div style={{fontSize:12,color:"var(--tx5)"}}>{n.time}</div>
              </div>
              <button onClick={e=>{e.stopPropagation();dismiss(n.id);}} style={{background:"none",border:"none",cursor:"pointer",color:"var(--tx5)",fontSize:14,padding:"2px 4px",flexShrink:0}}>✕</button>
            </div>
          </div>
        ))}
      </div>
      <div style={{padding:"14px 20px",borderTop:"1px solid var(--bdr)",flexShrink:0}}>
        <div style={{fontSize:12.5,color:"var(--tx5)",textAlign:"center"}}>Notifications update in real-time in the full platform</div>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════
// REC 9 — COLLAPSIBLE SIDEBAR (handled in Sidebar component)
// REC 10 — PRINT BUTTON (handled inline per page)
// These are added directly to the Sidebar and RoleBar below
// ══════════════════════════════════════════════════════════


// ══════════════════════════════════════════════════════════
// SIGN-IN PAGE — Microsoft Entra + Google OAuth
// Demo version simulates auth flow for prototype
// Real integration: see auth-integration.js reference file
// ══════════════════════════════════════════════════════════
const DEMO_USERS = [
  {id:"u1", name:"Jordan Thompson",    email:"jordan.t@student.jcs.edu",        role:"Youth",    population:"MIDDLE_YOUTH", org:"Parker High School",       avatar:"JT", color:"#0C7A6A", bg:"#EDFAF6", provider:"microsoft", dob:"2010-04-15", veteran:false},
  {id:"u2", name:"Marcus Williams",    email:"m.williams22@gmail.com",           role:"Youth",    population:"OLDER_YOUTH",  org:"UAB — self-referral",      avatar:"MW", color:"#047857", bg:"#ECFDF5", provider:"google",    dob:"2003-06-18", veteran:false},
  {id:"u3", name:"Robert V.",          email:"r.vasquez@gmail.com",              role:"Youth",    population:"ADULT",        org:"Self-referral",            avatar:"RV", color:"#92400E", bg:"#FEF3C7", provider:"microsoft", dob:"1998-05-29", veteran:true,  branch:"Army", era:"Post-9/11", roleLabel:"Adult · Veteran"},
  {id:"u4", name:"Ms. Sarah Thompson", email:"s.thompson@gmail.com",             role:"Family",   population:null,           org:"Family / Guardian",        avatar:"ST", color:"#1D4ED8", bg:"#EFF6FF", provider:"google",    dob:null,         veteran:false},
  {id:"u5", name:"Tamara Johnson",     email:"tjohnson@jeffersonhigh.k12.al.us", role:"School",   population:null,           org:"Jefferson High School",    avatar:"TJ", color:"#92400E", bg:"#FFFBEB", provider:"microsoft", dob:null,         veteran:false},
  {id:"u6", name:"Fictional Provider — Dr. Marcus Williams",email:"mwilliams@jcbh.org",role:"Provider",population:null,   org:"Jefferson County BH",      avatar:"FP", color:"#047857", bg:"#ECFDF5", provider:"microsoft", dob:null,         veteran:false},
  {id:"u7", name:"Maria Lopez",        email:"m.lopez@econnectyouth.org",        role:"Admin",    population:null,           org:"EPSE Enterprises LLC",     avatar:"ML", color:"#5B21B6", bg:"#F5F3FF", provider:"microsoft", dob:null,         veteran:false},
];

const ROLE_DESCRIPTIONS = {
  Youth:    {icon:"🌱", desc:"Access your wellness check-ins, journaling, care team, and coping toolkit."},
  Parent:   {icon:"🏡", desc:"Manage your child's referral, consent settings, and stay connected with their care team."},
  School:   {icon:"🏫", desc:"Submit referrals, track student progress, and coordinate with care providers."},
  Provider: {icon:"🩺", desc:"Review referrals, conduct screenings, manage your caseload, and document sessions."},
  Admin:    {icon:"🔗", desc:"Manage cases, match clients to providers, and monitor program analytics."},
};

// Population labels for sign-in display
const POP_SIGN_IN_LABEL = {
  EARLY_YOUTH:  {label:"Early Youth",  icon:"🌱", sub:"Ages 10–14"},
  MIDDLE_YOUTH: {label:"Middle Youth", icon:"🌿", sub:"Ages 15–17"},
  OLDER_YOUTH:  {label:"Older Youth",  icon:"🌳", sub:"Ages 18–24"},
  ADULT:        {label:"Adult",        icon:"👤", sub:"Ages 25+"},
  VETERAN:      {label:"Veteran",      icon:"🎖️", sub:"Military / Veteran"},
};

const SignInPage = ({onSignIn, onAccountSignIn, busy, error}) => {
  const[step, setStep] = useState(onAccountSignIn ? "choose" : "demo");
  const[loading, setLoading] = useState(false);
  const[loadingText, setLoadingText] = useState("");

  const handleDemoLogin = (user) => {
    setLoading(true);
    setLoadingText(`Signing in as ${user.name}...`);
    setTimeout(()=>{
      setLoading(false);
      onSignIn({...user, accountMode:"demo"});
    }, 1200);
  };

  return(
    <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#2F3E9E 0%,#00B8A9 60%,#7BE0D6 100%)",display:"flex",alignItems:"center",justifyContent:"center",padding:20,fontFamily:"Nunito,system-ui,sans-serif"}}>
      <div style={{width:"100%",maxWidth:480}}>

        {/* Brand */}
        <div style={{textAlign:"center",marginBottom:32}}>
          <div style={{width:64,height:64,borderRadius:18,background:"rgba(255,255,255,.2)",border:"2px solid rgba(255,255,255,.4)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:30,margin:"0 auto 16px",boxShadow:"0 4px 20px rgba(0,0,0,.2)"}}>🔗</div>
          <div style={{fontSize:26,fontWeight:900,color:"white",marginBottom:4}}>EPSE-Thrive</div>
          <div style={{fontSize:14,color:"rgba(255,255,255,.75)"}}>Resilience & Support Coordination</div>
        </div>

        {/* Loading overlay */}
        {loading&&(
          <div style={{background:"white",borderRadius:"var(--r-lg)",padding:"48px 40px",textAlign:"center",boxShadow:"0 24px 64px rgba(0,0,0,.3)"}}>
            <div style={{width:52,height:52,borderRadius:"50%",border:"4px solid var(--teal-lt)",borderTop:"4px solid var(--teal)",margin:"0 auto 20px",animation:"spin 1s linear infinite"}}/>
            <div style={{fontSize:16,fontWeight:700,color:"var(--tx2)",marginBottom:4}}>{loadingText}</div>
            <div style={{fontSize:13,color:"var(--tx5)"}}>Opening fictional demonstration data.</div>
          </div>
        )}

        {/* Step: Choose provider — CLEAN enterprise login, no demo accounts */}
        {!loading&&step==="choose"&&(
          <div style={{background:"white",borderRadius:"var(--r-lg)",padding:"44px 40px",boxShadow:"0 24px 64px rgba(0,0,0,.28)"}}>
            <h1 style={{fontSize:23,fontWeight:900,color:"#111827",marginBottom:6,textAlign:"center"}}>Sign in to EPSE-Thrive</h1>
            <p style={{fontSize:14,color:"#6B7280",textAlign:"center",marginBottom:32,lineHeight:1.6}}>Choose how you sign in to EPSE-Thrive.</p>

            {error&&<p role="alert" style={{color:"#B91C1C",marginBottom:16}}>{error}</p>}
            {/* Microsoft button */}
            <button disabled={busy} onClick={()=>onAccountSignIn("microsoft")}
              style={{width:"100%",display:"flex",alignItems:"center",gap:14,padding:"15px 20px",borderRadius:"var(--r-sm)",border:"2px solid #E5E7EB",background:"white",cursor:"pointer",marginBottom:12,fontFamily:"inherit",transition:"all .15s",minHeight:58}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor="#2F3E9E";e.currentTarget.style.background="#ECEEFF";}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor="#E5E7EB";e.currentTarget.style.background="white";}}>
              <svg width="22" height="22" viewBox="0 0 21 21" fill="none">
                <rect x="1" y="1" width="9" height="9" fill="#F25022"/>
                <rect x="11" y="1" width="9" height="9" fill="#7FBA00"/>
                <rect x="1" y="11" width="9" height="9" fill="#00A4EF"/>
                <rect x="11" y="11" width="9" height="9" fill="#FFB900"/>
              </svg>
              <div style={{textAlign:"left",flex:1}}>
                <div style={{fontSize:15,fontWeight:700,color:"#111827"}}>Continue with Microsoft</div>
                <div style={{fontSize:12,color:"#6B7280"}}>Microsoft Entra ID · Azure · Microsoft 365</div>
              </div>
            </button>

            {/* Google button */}
            <button disabled={busy} onClick={()=>onAccountSignIn("google")}
              style={{width:"100%",display:"flex",alignItems:"center",gap:14,padding:"15px 20px",borderRadius:"var(--r-sm)",border:"2px solid #E5E7EB",background:"white",cursor:"pointer",marginBottom:32,fontFamily:"inherit",transition:"all .15s",minHeight:58}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor="#DB4437";e.currentTarget.style.background="#FFF5F5";}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor="#E5E7EB";e.currentTarget.style.background="white";}}>
              <svg width="22" height="22" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <div style={{textAlign:"left",flex:1}}>
                <div style={{fontSize:15,fontWeight:700,color:"#111827"}}>Continue with Google</div>
                <div style={{fontSize:12,color:"#6B7280"}}>Choose Google on the secure sign-in page</div>
              </div>
            </button>

            <div style={{textAlign:"center",marginBottom:16}}>
              <button disabled={busy} onClick={()=>onAccountSignIn("email")}>Sign in with an email code</button>
            </div>
            <div style={{textAlign:"center",marginBottom:12}}>
              <button disabled={busy} onClick={()=>setStep("demo")} style={{background:"none",border:"none",cursor:"pointer",fontSize:13.5,color:"#6B7280",fontFamily:"inherit",textDecoration:"underline",textDecorationColor:"#D1D5DB"}}>
                Exploring the prototype? Try a demo experience →
              </button>
            </div>

            <p style={{fontSize:11.5,color:"#9CA3AF",textAlign:"center",lineHeight:1.6}}>
              🔒 HIPAA-informed · Consent-based · Patent App. 63875629
            </p>
          </div>
        )}

        {/* Step: Demo Experience — post-login role selector */}
        {!loading&&step==="demo"&&(
          <div style={{background:"white",borderRadius:"var(--r-lg)",padding:"40px",boxShadow:"0 24px 64px rgba(0,0,0,.28)"}}>
            {onAccountSignIn&&<button onClick={()=>setStep("choose")} style={{background:"none",border:"none",cursor:"pointer",fontSize:13,color:"#6B7280",fontFamily:"inherit",marginBottom:20,display:"flex",alignItems:"center",gap:6}}>← Back</button>}
            <h1 style={{fontSize:22,fontWeight:900,color:"#111827",marginBottom:6,textAlign:"center"}}>Demo Experience</h1>
            <p style={{fontSize:14,color:"#6B7280",textAlign:"center",marginBottom:28,lineHeight:1.6}}>Choose a role to explore the platform.<br/>All data is fictional — this is a prototype demonstration.</p>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:20}}>
              {[
                {icon:"🌱",label:"Youth",sub:"Wellness journal, goals, resources",color:"#00B8A9",bg:"#E8FAF9",user:{...DEMO_USERS[0],role:"Youth"}},
                {icon:"🏡",label:"Family",sub:"Support requests, consent, referral tracking",color:"#2F3E9E",bg:"#ECEEFF",user:DEMO_USERS[3]},
                {icon:"🎖️",label:"Veteran",sub:"Benefits, housing, employment, wellness",color:"#7F1D1D",bg:"#FEE2E2",user:{...DEMO_USERS[2],role:"Veteran"}},
                {icon:"🏫",label:"School",sub:"FERPA-aware referral submission",color:"#92400E",bg:"#FEF3C7",user:{...DEMO_USERS[4],role:"School"}},
                {icon:"🩺",label:"Provider",sub:"Referral queue, caseload, outcomes",color:"#047857",bg:"#ECFDF5",user:{...DEMO_USERS[5],role:"Provider"}},
                {icon:"🔗",label:"Admin",sub:"Command center, matching, analytics",color:"#5B21B6",bg:"#F5F3FF",user:{...DEMO_USERS[6],role:"Admin"}},
              ].map(({icon,label,sub,color,bg,user})=>(
                <button key={label} onClick={()=>handleDemoLogin(user||DEMO_USERS[0])}
                  style={{display:"flex",flexDirection:"column",alignItems:"flex-start",gap:6,padding:"16px",borderRadius:"var(--r-sm)",border:`2px solid ${color}25`,background:bg,cursor:"pointer",fontFamily:"inherit",transition:"all .15s",textAlign:"left"}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=color;e.currentTarget.style.transform="translateY(-2px)";}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor=`${color}25`;e.currentTarget.style.transform="translateY(0)";}}>
                  <div style={{fontSize:26}}>{icon}</div>
                  <div style={{fontSize:14,fontWeight:800,color:"#111827"}}>{label}</div>
                  <div style={{fontSize:12,color:"#6B7280",lineHeight:1.4}}>{sub}</div>
                </button>
              ))}
            </div>
            <p style={{fontSize:11.5,color:"#9CA3AF",textAlign:"center"}}>
              Prototype — all accounts fictional · Patent App. 63875629
            </p>
          </div>
        )}

        <p style={{textAlign:"center",fontSize:12,color:"rgba(255,255,255,.6)",marginTop:20}}>
          EPSE Enterprises LLC · Resilience & Support Coordination<br/>
          Patent Application No. 63875629 · All data fictional · EPSE Enterprises LLC
        </p>
      </div>
    </div>
  );
};

// ── SIDEBAR ───────────────────────────────────────────────

// ══════════════════════════════════════════════════════════
// ROLE BANNER — shows active workspace at top of every page
// ══════════════════════════════════════════════════════════
const ROLE_BANNER_META = {
  Youth:    {icon:"🌱", label:"Youth Dashboard",          sub:"Currently Viewing: Youth Workspace",           color:"#00B8A9", bg:"#E8FAF9", border:"#7BE0D6"},
  Family:   {icon:"🏡", label:"Family Dashboard",         sub:"Currently Viewing: Family & Caregiver Workspace", color:"#2F3E9E", bg:"#ECEEFF", border:"#A5B4FC"},
  Veteran:  {icon:"🎖️", label:"Veteran Dashboard",       sub:"Currently Viewing: Veteran Workspace",         color:"#7F1D1D", bg:"#FEE2E2", border:"#FCA5A5"},
  School:   {icon:"🏫", label:"School Counselor Dashboard",sub:"Currently Viewing: School Workspace",          color:"#92400E", bg:"#FEF3C7", border:"#FCD34D"},
  Provider: {icon:"🩺", label:"Provider Dashboard",       sub:"Currently Viewing: Provider Workspace",        color:"#047857", bg:"#ECFDF5", border:"#6EE7B7"},
  Admin:    {icon:"🔗", label:"Administrative Dashboard", sub:"Currently Viewing: Admin Workspace",           color:"#5B21B6", bg:"#F5F3FF", border:"#C4B5FD"},
};

const RoleBanner = ({role, page}) => {
  // Don't show on home page
  if (page === "home") return null;
  const meta = ROLE_BANNER_META[role] || ROLE_BANNER_META.Youth;
  return (
    <div style={{
      display:"flex", alignItems:"center", gap:12,
      padding:"8px 32px",
      background:meta.bg,
      borderBottom:`2px solid ${meta.border}`,
      flexShrink:0,
    }}>
      <span style={{fontSize:18}}>{meta.icon}</span>
      <div>
        <span style={{fontSize:13.5, fontWeight:800, color:meta.color}}>{meta.label}</span>
        <span style={{fontSize:12, color:"var(--tx5)", marginLeft:12}}>{meta.sub}</span>
      </div>
    </div>
  );
};

const Sidebar=({page,nav,role,dark,setDark,collapsed,setCollapsed,onSearch,currentUser,onSignOut})=>{
  const users={Youth:{init:"JT",name:"Jordan T.",role:"Youth",bg:"#EDFAF6",c:"#0C7A6A"},Family:{init:"ST",name:"Ms. Thompson",role:"Family / Guardian",bg:"#ECEEFF",c:"#2F3E9E"},Parent:{init:"ST",name:"Ms. Thompson",role:"Family / Guardian",bg:"#ECEEFF",c:"#2F3E9E"},Veteran:{init:"RV",name:"Robert V.",role:"Veteran",bg:"#FEE2E2",c:"#7F1D1D"},School:{init:"TJ",name:"T. Johnson",role:"School Counselor",bg:"#FFFBEB",c:"#92400E"},Provider:{init:"MW",name:"Dr. Williams",role:"Provider",bg:"#ECFDF5",c:"#047857"},Admin:{init:"ML",name:"Fictional Provider — Maria Lopez",role:"Care Coordinator",bg:"#EDFAF6",c:"#0C7A6A"}};
  const baseUser=users[role]||users.Admin;
  const u=currentUser?{init:currentUser.avatar||currentUser.name[0],name:currentUser.name,role:`${currentUser.role} · ${currentUser.org||""}`,bg:currentUser.bg||"#EDFAF6",c:currentUser.color||"#00B8A9"}:baseUser;
  // ── Role-specific navigation ──────────────────────────
  const NAV_BY_ROLE = {
    Youth: [
      {label:"Main", items:[
        {id:"home",    e:"🏠", label:"Home"},
        {id:"youth",   e:"🌱", label:"Dashboard"},
        {id:"journal", e:"📓", label:"Wellness Journal"},
        {id:"resources",e:"🔍",label:"Crisis Resources"},
        {id:"messages",e:"💬", label:"Messages"},
        {id:"appointments",e:"📅",label:"Support Team"},
      ]},
      {label:"Wellness Tools", items:[
        {id:"explore",e:"🎨",label:"Explore & Create"},
        {id:"wellness",e:"🌿",label:"My Wellness Toolkit"},
        {id:"safety",  e:"🛡️", label:"Safety Plan"},
        {id:"progress",e:"🎯", label:"Goal Tracker"},
        {id:"telehealth",e:"📹",label:"Telehealth"},
      ]},
    ],
    Family: [
      {label:"Main", items:[
        {id:"explore",e:"🎨",label:"Explore & Create"},
        {id:"wellness",e:"🌿",label:"My Wellness Toolkit"},
        {id:"home",       e:"🏠", label:"Home"},
        {id:"family",     e:"🏡", label:"Family Dashboard"},
        {id:"journal",    e:"📓", label:"Wellness Journal"},
        {id:"consent",    e:"🔐", label:"Consents"},
        {id:"appointments",e:"📅",label:"Appointments"},
        {id:"resources",  e:"🔍", label:"Resources"},
        {id:"messages",   e:"💬", label:"Messages"},
      ]},
    ],
    Veteran: [
      {label:"Main", items:[
        {id:"explore",e:"🎨",label:"Explore & Create"},
        {id:"wellness",e:"🌿",label:"My Wellness Toolkit"},
        {id:"home",        e:"🏠", label:"Home"},
        {id:"veteran",     e:"🎖️", label:"Veteran Dashboard"},
        {id:"journal",     e:"📓", label:"Wellness Journal"},
        {id:"resources",   e:"🔍", label:"Resources"},
        {id:"messages",    e:"💬", label:"Messages"},
        {id:"appointments",e:"📅", label:"Appointments"},
      ]},
      {label:"Veteran Resources", items:[
        {id:"safety",    e:"🛡️", label:"Safety Plan"},
        {id:"telehealth",e:"📹", label:"Telehealth"},
      ]},
    ],
    School: [
      {label:"Main", items:[
        {id:"home",         e:"🏠", label:"Home"},
        {id:"school",       e:"🏫", label:"School Referral"},
        {id:"quick_referral",e:"⚡",label:"Quick Referral"},
        {id:"tracker",      e:"📡", label:"Referral Tracker"},
        {id:"school_dash",  e:"📊", label:"School Dashboard"},
        {id:"resources",    e:"🔍", label:"Resources"},
        {id:"messages",     e:"💬", label:"Messages"},
      ]},
    ],
    Provider: [
      {label:"Main", items:[
        {id:"home",        e:"🏠",  label:"Home"},
        {id:"provider",    e:"🩺",  label:"Provider Dashboard", badge:"4"},
        {id:"tracker",     e:"📡",  label:"Referrals"},
        {id:"providers",   e:"👥",  label:"Caseload"},
        {id:"appointments",e:"📅",  label:"Appointments"},
        {id:"analytics",   e:"📊",  label:"Outcomes"},
        {id:"impact",      e:"💼",  label:"Reports"},
      ]},
      {label:"Clinical Tools", items:[
        {id:"cssrs",    e:"🧪", label:"C-SSRS Screening"},
        {id:"trauma",   e:"🔬", label:"Trauma Screening"},
        {id:"screening",e:"🧠", label:"More Screenings"},
        {id:"notes",    e:"📝", label:"Session Notes"},
        {id:"treatment",e:"📋", label:"Care Plans"},
        {id:"telehealth",e:"📹",label:"Telehealth"},
        {id:"ehr",      e:"🏥", label:"EHR Matching"},
      ]},
    ],
    Admin: [
      {label:"Main", items:[
        {id:"home",        e:"🏠", label:"Home"},
        {id:"coordinator", e:"🔗", label:"Admin Dashboard"},
        {id:"analytics",   e:"📊", label:"Analytics"},
        {id:"tracker",     e:"📡", label:"Referrals"},
        {id:"providers",   e:"👩‍⚕️",label:"Providers"},
        {id:"resources",   e:"🔍", label:"Resources"},
        {id:"consent",     e:"🔐", label:"Compliance"},
        {id:"intake",      e:"📋", label:"Client Intake"},
      ]},
      {label:"System", items:[
        {id:"impact",     e:"💼", label:"Impact Report"},
        {id:"school_dash",e:"🏫", label:"School District"},
        {id:"ehr",        e:"🏥", label:"EHR Matching"},
        {id:"calendar",   e:"📆", label:"Availability Calendar"},
      ]},
    ],
  };
  // Normalize role key — Family maps to Family, etc.
  const navRole = role === "Family" ? "Family"
    : role === "Veteran" ? "Veteran"
    : role === "School" ? "School"
    : role === "Provider" ? "Provider"
    : role === "Admin" ? "Admin"
    : "Youth";
  const secs = NAV_BY_ROLE[navRole] || NAV_BY_ROLE.Youth;
  return(
    <aside className="sidebar-desktop" style={{width:collapsed?"60px":"var(--sb-w)",flexShrink:0,background:"var(--sb)",borderRight:"1.5px solid var(--sb-bdr)",display:"flex",flexDirection:"column",height:"100vh",overflow:"hidden",transition:"width .22s ease"}}>
      <div style={{padding:"20px 20px 16px",borderBottom:"1px solid var(--sb-bdr)"}}>
        <div style={{display:"flex",alignItems:"center",gap:11,marginBottom:10}}>
          <div style={{width:40,height:40,borderRadius:12,flexShrink:0,background:"linear-gradient(135deg,#2F3E9E,#00B8A9)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:19,boxShadow:"0 2px 8px rgba(12,122,106,.35)"}}>🔗</div>
          <div>
            <div style={{fontSize:14.5,fontWeight:900,color:"var(--tx1)",lineHeight:1.2}}>EPSE-Thrive</div>
            <div style={{fontSize:10.5,color:"var(--tx5)",fontWeight:600}}>EPSE Enterprises LLC</div>
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:6}}>
          <div style={{display:"inline-flex",alignItems:"center",gap:6,background:"var(--teal-ltt)",border:"1.5px solid var(--teal-mid)",borderRadius:99,padding:"4px 10px",flex:1}}>
            <div style={{width:7,height:7,borderRadius:"50%",background:"var(--green)"}}/>
            <span style={{fontSize:11,fontWeight:800,color:"var(--teal-h)"}}>Platform active</span>
          </div>
          <button onClick={()=>setDark(d=>!d)} title="Toggle dark mode" style={{background:"none",border:"none",cursor:"pointer",fontSize:15,padding:"4px 5px",borderRadius:"var(--r-xs)"}}>{dark?"☀️":"🌙"}</button>
          <button onClick={()=>setCollapsed(c=>!c)} title={collapsed?"Expand sidebar":"Collapse sidebar"} style={{background:"none",border:"none",cursor:"pointer",fontSize:15,padding:"4px 5px",borderRadius:"var(--r-xs)",color:"var(--tx5)"}}>{"⇤"}</button>
        </div>
        <button onClick={onSearch} style={{display:"flex",alignItems:"center",gap:8,width:"100%",marginTop:10,background:"var(--bg2)",border:"1.5px solid var(--bdr)",borderRadius:"var(--r-sm)",padding:"8px 12px",cursor:"pointer",fontFamily:"inherit",transition:"all .15s",textAlign:"left"}} onMouseEnter={e=>{e.currentTarget.style.borderColor="var(--teal)";e.currentTarget.style.background="var(--teal-ltt)";}} onMouseLeave={e=>{e.currentTarget.style.borderColor="var(--bdr)";e.currentTarget.style.background="var(--bg2)";}}>
          <span style={{fontSize:14}}>🔍</span>
          <span style={{fontSize:13,color:"var(--tx5)",flex:1}}>Search pages... </span>
          <span style={{fontSize:11,background:"var(--card)",border:"1px solid var(--bdr)",borderRadius:"var(--r-xs)",padding:"1px 6px",color:"var(--tx5)"}}>Ctrl K</span>
        </button>
      </div>
      <nav style={{flex:1,overflowY:"auto",padding:"6px 0 10px"}}>
        {secs.map(sec=>(
          <div key={sec.label}>
            <div style={{fontSize:10,fontWeight:800,textTransform:"uppercase",letterSpacing:".12em",color:"var(--tx5)",padding:"13px 20px 5px"}}>{sec.label}</div>
            {sec.items.map(item=>{
              const active=page===item.id;
              return <button key={item.id} onClick={()=>nav(item.id)} aria-current={active?"page":undefined} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 20px",width:"100%",border:"none",fontFamily:"inherit",cursor:"pointer",background:active?"var(--sb-active)":"transparent",borderLeft:`4px solid ${active?"var(--teal)":"transparent"}`,color:active?"var(--teal-p)":"var(--tx4)",fontSize:13.5,fontWeight:active?800:500,textAlign:"left",transition:"all .14s",minHeight:42,outline:"none"}} onMouseEnter={e=>{if(!active)e.currentTarget.style.background="var(--sb-hover)"}} onMouseLeave={e=>{if(!active)e.currentTarget.style.background="transparent"}}>
                <span style={{fontSize:16,width:20,textAlign:"center",flexShrink:0}}>{item.e}</span>
                {!collapsed&&<><span style={{flex:1}}>{item.label}</span>{item.badge&&<span style={{fontSize:11,fontWeight:800,background:"#B91C1C",color:"white",borderRadius:99,padding:"2px 7px"}}>{item.badge}</span>}</>}
              </button>;
            })}
          </div>
        ))}
      </nav>
      {/* 988 Crisis button — always visible on every page */}
      <div style={{padding:"10px 14px",background:"#FFF5F5",borderTop:"2px solid #FCA5A5",flexShrink:0}}>
        <a href="tel:988" style={{display:"flex",alignItems:"center",gap:9,padding:"10px 13px",background:"#B91C1C",borderRadius:"var(--r-sm)",textDecoration:"none",transition:"opacity .15s"}} onMouseEnter={e=>e.currentTarget.style.opacity=".85"} onMouseLeave={e=>e.currentTarget.style.opacity="1"}>
          <span style={{fontSize:18,flexShrink:0}}>🆘</span>
          <div>
            <div style={{fontSize:13,fontWeight:900,color:"white",lineHeight:1.2}}>Crisis? Call or text 988</div>
            <div style={{fontSize:11,color:"rgba(255,255,255,.78)"}}>Free · Private · 24/7 · Confidential</div>
          </div>
        </a>
      </div>

      {/* User info + sign out */}
      <div style={{padding:"12px 16px",borderTop:"1px solid var(--sb-bdr)"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:currentUser?8:0}}>
          <div style={{width:34,height:34,borderRadius:"50%",flexShrink:0,background:u.bg,color:u.c,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:900,border:`2px solid ${u.c}40`}}>{u.init}</div>
          {!collapsed&&<div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:13,fontWeight:700,color:"var(--tx1)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{u.name}</div>
            <div style={{fontSize:11,color:"var(--tx4)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{u.role}</div>
          </div>}
        </div>
        {!collapsed&&currentUser&&(
          <button onClick={onSignOut} style={{width:"100%",padding:"7px",background:"var(--bg2)",border:"1px solid var(--bdr)",borderRadius:"var(--r-sm)",color:"var(--tx4)",fontSize:12.5,fontWeight:600,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:6,transition:"all .15s"}} onMouseEnter={e=>{e.currentTarget.style.background="#FEE2E2";e.currentTarget.style.color="#B91C1C";e.currentTarget.style.borderColor="#FCA5A5";}} onMouseLeave={e=>{e.currentTarget.style.background="var(--bg2)";e.currentTarget.style.color="var(--tx4)";e.currentTarget.style.borderColor="var(--bdr)";}}>
            <span>⎋</span> Sign out
          </button>
        )}
      </div>
    </aside>
  );
};

const RoleBar=({role,setRole,nav,onNotif,lang,setLang,simpleMode,setSimpleMode,signedIn,currentUser})=>{
  const roles=[{r:"Youth",e:"🌱",page:"youth"},{r:"Family",e:"🏡",page:"family"},{r:"Veteran",e:"🎖️",page:"veteran"},{r:"School",e:"🏫",page:"school"},{r:"Provider",e:"🩺",page:"provider"},{r:"Admin",e:"🔗",page:"coordinator"}];
  const[showDemoSwitch,setShowDemoSwitch]=useState(false);
  // After real sign-in, derive role info from currentUser
  const signedInRole=currentUser?.role==="Parent"?"Family":(currentUser?.role||null);
  const signedInPop=currentUser?.population;
  const popMeta=signedInPop?POPULATION_META[signedInPop]:null;
  return(
    <div style={{background:"var(--card)",borderBottom:"1px solid var(--bdr)",padding:"9px 26px",display:"flex",alignItems:"center",gap:12,flexShrink:0,flexWrap:"wrap"}}>
      {signedIn&&signedInRole&&!showDemoSwitch?(
        // ── Signed-in: show current role + population, hide role switcher ──
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{display:"inline-flex",alignItems:"center",gap:6,padding:"5px 13px",borderRadius:99,background:"var(--teal)",color:"white",fontSize:13,fontWeight:800}}>
            {roles.find(r=>r.r===signedInRole)?.e||"👤"} {signedInRole}
          </div>
          {popMeta&&<div style={{display:"inline-flex",alignItems:"center",gap:5,padding:"5px 12px",borderRadius:99,background:popMeta.bg,color:popMeta.color,border:`1.5px solid ${popMeta.border}`,fontSize:12.5,fontWeight:800}}>{popMeta.icon} {popMeta.label}</div>}
          {currentUser?.veteran&&<Badge v="red" xs>🎖️ Veteran</Badge>}
          <button onClick={()=>setShowDemoSwitch(true)} style={{background:"none",border:"1px dashed var(--bdr)",borderRadius:99,padding:"4px 10px",cursor:"pointer",fontSize:11.5,color:"var(--tx5)",fontFamily:"inherit"}}>Demo: switch role</button>
        </div>
      ):(
        // ── Demo mode: full role switcher visible ──
        <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
          <span style={{fontSize:12,fontWeight:700,color:"var(--tx5)",whiteSpace:"nowrap"}}>Viewing as:</span>
          <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
            {roles.map(({r,e,page})=>(
              <button key={r} onClick={()=>{setRole(r);nav(page);setShowDemoSwitch(false);}} aria-pressed={role===r} style={{display:"inline-flex",alignItems:"center",gap:5,padding:"5px 14px",borderRadius:99,fontSize:13,fontWeight:700,fontFamily:"inherit",cursor:"pointer",transition:"all .14s",border:"1.5px solid",borderColor:role===r?"var(--teal)":"var(--bdr)",background:role===r?"var(--teal)":"var(--card)",color:role===r?"white":"var(--tx2)",boxShadow:role===r?"0 2px 8px rgba(12,122,106,.28)":"none",minHeight:36}}>
                {e} {r}
              </button>
            ))}
          </div>
          {signedIn&&<button onClick={()=>setShowDemoSwitch(false)} style={{background:"none",border:"1px solid var(--bdr)",borderRadius:99,padding:"4px 10px",cursor:"pointer",fontSize:11.5,color:"var(--tx5)",fontFamily:"inherit"}}>✕ Close</button>}
        </div>
      )}
      <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:10}}>
        <div style={{display:"flex",alignItems:"center",gap:6}}>
          <div style={{width:7,height:7,borderRadius:"50%",background:"var(--green)"}}/>
          <span style={{fontSize:12,color:"var(--tx4)",fontWeight:500}}>Prototype · All data fictional</span>
        </div>
        {/* Rec 14: Language toggle */}
        <button onClick={()=>setLang(l=>l==="en"?"es":"en")} title="Toggle Spanish / English" style={{background:lang==="es"?"#DBEAFE":"var(--bg2)",border:`1px solid ${lang==="es"?"#93C5FD":"var(--bdr)"}`,borderRadius:"var(--r-sm)",padding:"5px 10px",cursor:"pointer",fontSize:12.5,fontWeight:700,color:lang==="es"?"#1D4ED8":"var(--tx4)",fontFamily:"inherit",minHeight:34,transition:"all .15s"}}>
          🌐 {lang==="en"?"Español":"English"}
        </button>
        {/* Rec 15: Low-literacy reading mode */}
        <button onClick={()=>setSimpleMode(s=>!s)} title="Toggle simple reading mode" style={{background:simpleMode?"#FEF3C7":"var(--bg2)",border:`1px solid ${simpleMode?"#FCD34D":"var(--bdr)"}`,borderRadius:"var(--r-sm)",padding:"5px 10px",cursor:"pointer",fontSize:12.5,fontWeight:700,color:simpleMode?"#92400E":"var(--tx4)",fontFamily:"inherit",minHeight:34,transition:"all .15s"}}>
          📖 {simpleMode?"Standard":"Simple"}
        </button>
        {/* Print button */}
        <button onClick={()=>window.print()} title="Print this page" style={{background:"var(--bg2)",border:"1px solid var(--bdr)",borderRadius:"var(--r-sm)",padding:"6px 12px",cursor:"pointer",fontSize:12.5,fontWeight:600,color:"var(--tx4)",fontFamily:"inherit",display:"flex",alignItems:"center",gap:5,minHeight:36,transition:"all .15s"}} onMouseEnter={e=>{e.currentTarget.style.borderColor="var(--teal)";e.currentTarget.style.color="var(--teal)";}} onMouseLeave={e=>{e.currentTarget.style.borderColor="var(--bdr)";e.currentTarget.style.color="var(--tx4)";}}>
          🖨️ Print
        </button>
        {/* Notifications bell */}
        <button onClick={onNotif} title="Notifications" style={{position:"relative",background:"var(--bg2)",border:"1px solid var(--bdr)",borderRadius:"var(--r-sm)",padding:"6px 12px",cursor:"pointer",fontSize:15,fontFamily:"inherit",minHeight:36,transition:"all .15s"}} onMouseEnter={e=>{e.currentTarget.style.borderColor="var(--teal)";}} onMouseLeave={e=>{e.currentTarget.style.borderColor="var(--bdr)";}}>
          🔔
          <span style={{position:"absolute",top:-4,right:-4,width:18,height:18,borderRadius:"50%",background:"#B91C1C",color:"white",fontSize:10,fontWeight:900,display:"flex",alignItems:"center",justifyContent:"center",border:"2px solid var(--card)"}}>4</span>
        </button>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════
// A — YOUTH DASHBOARD (teen-friendly, bright, encouraging)
// ══════════════════════════════════════════════════════════
const YouthDash=({nav,currentUser})=>{
  // Dynamic identity from signed-in user
  const firstName=currentUser?.name?.split(" ")[0]||"there";
  const isVeteran=currentUser?.veteran||false;
  const age=currentUser?.calculatedAge||(currentUser?.dob?calcAge(currentUser.dob):null);
  const pop=(isVeteran&&age>=18)?"ADULT":(currentUser?.population||"MIDDLE_YOUTH");
  // If veteran lands on youth dashboard, send them to Veteran Hub
  React.useEffect(()=>{if(isVeteran){nav("veteran");}}, [isVeteran]);
  if(isVeteran) return null;
  const meta=POPULATION_META[pop]||POPULATION_META.MIDDLE_YOUTH;
  const teamLabel=meta.teamLabel;
  // Population-aware greeting
  const greeting=(pop==="EARLY_YOUTH"||pop==="MIDDLE_YOUTH")?`👋 Hey ${firstName}, you showed up today!`:isVeteran?`👋 Welcome back, ${firstName}.`:`👋 Welcome back, ${firstName}.`;
  const greetingSub=(pop==="EARLY_YOUTH"||pop==="MIDDLE_YOUTH")?"That takes courage. This is your safe space — share only what you are comfortable with.":isVeteran?"Your care network is ready. Connect with your VA coordinator, manage appointments, and access veteran resources.":"Your care network is here. Check in, review appointments, and connect with your team.";
  // Population-aware default messages
  const defaultMsgs=isVeteran?[
    {from:"VA Care Coordinator",time:"9:15 AM",text:`Hi ${firstName} — your next appointment with the VA Community Care team is confirmed. How are you feeling this week?`,mine:false},
    {from:"Me",time:"9:40 AM",text:"Better this week. The breathing exercises have been helping.",mine:true},
  ]:(pop==="ADULT"||pop==="OLDER_YOUTH")?[
    {from:"Care Coordinator",time:"9:15 AM",text:`Hi ${firstName} — checking in before your upcoming appointment. Any updates on how you have been feeling?`,mine:false},
    {from:"Me",time:"9:32 AM",text:"Doing better this week. Looking forward to the session.",mine:true},
  ]:[
    {from:"Fictional Provider — Ms. Rivera",time:"9:15 AM",text:`Hi ${firstName} — how did the breathing exercises go this week?`,mine:false},
    {from:"Me",time:"9:32 AM",text:"They really helped! The 4-7-8 one especially before school.",mine:true},
    {from:"Fictional Provider — Ms. Rivera",time:"9:35 AM",text:"Wonderful! Your care team will love hearing that. Keep it up!",mine:false},
  ];
  const[mood,setMood]=useState(4);
  const[stress,setStress]=useState(3);
  const[note,setNote]=useState("");
  const[done,setDone]=useState(false);
  const[msg,setMsg]=useState("");
  const[msgs,setMsgs]=useState(defaultMsgs);
  const send=()=>{if(!msg.trim())return;setMsgs(m=>[...m,{from:"Me",time:"Now",text:msg,mine:true}]);setMsg("");};
  const moods=[{e:"😄",l:"Amazing!",v:5,c:"#059669"},{e:"😊",l:"Good",v:4,c:"#0C7A6A"},{e:"😐",l:"Okay",v:3,c:"#D97706"},{e:"😔",l:"Low",v:2,c:"#DC6B1A"},{e:"😰",l:"Tough",v:1,c:"#DC2626"}];
  const streak=7;

  return(
    <div className="pg">
      {/* Population-aware header bar */}
      {pop&&(
        <div style={{display:"flex",alignItems:"center",gap:12,padding:"11px 16px",borderRadius:"var(--r-sm)",background:POPULATION_META[pop].bg,border:`1.5px solid ${POPULATION_META[pop].border}`,marginBottom:16}}>
          <span style={{fontSize:22}}>{POPULATION_META[pop].icon}</span>
          <div style={{flex:1}}>
            <div style={{fontSize:14,fontWeight:800,color:POPULATION_META[pop].color}}>{POPULATION_META[pop].label} · {teamLabel}</div>
            <div style={{fontSize:12.5,color:"var(--tx5)"}}>
              {pop==="EARLY_YOUTH"&&"Daily check-in · Journaling · Parent support · School team · Coping toolkit"}
              {pop==="MIDDLE_YOUTH"&&"Mood tracking · Journaling · Counselor support · Goal setting · Crisis resources"}
              {pop==="OLDER_YOUTH"&&"Transition planning · Independent care · Career goals · Behavioral health support"}
              {pop==="ADULT"&&"Care coordination · Appointments · Wellness plans · Community resources"}
              {pop==="VETERAN"&&"Care coordination · Crisis support · Veteran resources · Military transition · Peer support"}
            </div>
          </div>
          <PopBadge pop={pop}/>
        </div>
      )}
      {/* Hero */}
      <div style={{background:"linear-gradient(135deg,#2F3E9E,#00B8A9)",borderRadius:"var(--r-lg)",padding:"28px 32px",marginBottom:22,position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",right:-20,top:-20,width:180,height:180,borderRadius:"50%",background:"rgba(255,255,255,.07)"}}/>
        <div style={{position:"relative",zIndex:2}}>
          <div style={{fontSize:26,fontWeight:900,color:"white",marginBottom:6}}>{greeting}</div>
          <p style={{fontSize:15,color:"rgba(255,255,255,.8)",marginBottom:16}}>{greetingSub}</p>
          {isVeteran&&<div style={{display:"inline-flex",alignItems:"center",gap:7,background:"rgba(255,255,255,.18)",border:"1px solid rgba(255,255,255,.3)",borderRadius:99,padding:"4px 12px",fontSize:13,fontWeight:800,color:"white",marginBottom:8}}>🎖️ Veteran · {currentUser?.branch||""} {currentUser?.era||""}</div>}
          <div style={{display:"flex",gap:14,flexWrap:"wrap"}}>
            <div style={{background:"rgba(255,255,255,.15)",borderRadius:"var(--r-sm)",padding:"10px 16px",textAlign:"center"}}>
              <div style={{fontSize:22,fontWeight:900,color:"white"}}>{streak} 🔥</div>
              <div style={{fontSize:11,color:"rgba(255,255,255,.7)"}}>Day streak!</div>
            </div>
            <div style={{background:"rgba(255,255,255,.15)",borderRadius:"var(--r-sm)",padding:"10px 16px",textAlign:"center"}}>
              <div style={{fontSize:22,fontWeight:900,color:"white"}}>6.2 ⭐</div>
              <div style={{fontSize:11,color:"rgba(255,255,255,.7)"}}>Avg mood this week</div>
            </div>
            <div style={{background:"rgba(255,255,255,.15)",borderRadius:"var(--r-sm)",padding:"10px 16px",textAlign:"center"}}>
              <div style={{fontSize:22,fontWeight:900,color:"white"}}>May 22 📅</div>
              <div style={{fontSize:11,color:"rgba(255,255,255,.7)"}}>Next appointment</div>
            </div>
          </div>
        </div>
      </div>

      <div style={{marginBottom:16}}>
        {isVeteran
          ? <Alert type="info">🎖️ Welcome, {firstName}. Your VA care coordinator has been notified. <strong>Veterans Crisis Line:</strong> call or text <strong>988</strong> then press <strong>1</strong>.</Alert>
          : (pop==="ADULT"||pop==="OLDER_YOUTH")
            ? <Alert type="info">💬 Your care coordinator is available. Next session pending scheduling — visit <strong>Appointments</strong> to book.</Alert>
            : <Alert type="info">💬 New message from your care team · Next session: <strong>Thursday, May 22 at 3:30 PM</strong></Alert>
        }
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:22}}>
        <div style={{display:"flex",flexDirection:"column",gap:18}}>
          {/* Check-in card — brighter */}
          <Card sx={{border:"2px solid var(--teal-mid)"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
              <h2 style={{fontSize:17,fontWeight:900}}>🌡️ How are you feeling?</h2>
              <Badge v="teal" xs>Daily check-in</Badge>
            </div>
            <div style={{fontSize:14.5,color:"var(--tx3)",marginBottom:14,fontWeight:600}}>Pick your mood right now 👇</div>
            <div style={{display:"flex",gap:8}}>
              {moods.map(m=>(
                <button key={m.l} onClick={()=>setMood(m.v)} aria-pressed={mood===m.v} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:6,padding:"12px 6px",borderRadius:"var(--r-sm)",cursor:"pointer",border:`2.5px solid ${mood===m.v?m.c:"var(--bdr)"}`,background:mood===m.v?`${m.c}15`:"var(--card)",transition:"all .15s",fontFamily:"inherit",boxShadow:mood===m.v?`0 0 0 3px ${m.c}20`:"none"}}>
                  <span style={{fontSize:28}}>{m.e}</span>
                  <span style={{fontSize:11,fontWeight:800,color:mood===m.v?m.c:"var(--tx4)"}}>{m.l}</span>
                </button>
              ))}
            </div>
            <div style={{height:16}}/>
            <div style={{fontSize:14.5,color:"var(--tx3)",marginBottom:10,fontWeight:600}}>Stress? <span style={{fontSize:13,fontWeight:400,color:"var(--tx5)"}}>(1 = chill 🧊 · 10 = overwhelmed 🌊)</span></div>
            <div style={{display:"flex",gap:5,alignItems:"center",flexWrap:"wrap"}}>
              {[1,2,3,4,5,6,7,8,9,10].map(n=>(
                <button key={n} onClick={()=>setStress(n)} aria-pressed={stress===n} style={{width:34,height:34,borderRadius:"50%",border:`2.5px solid ${stress===n?"var(--teal)":"var(--bdr)"}`,background:stress===n?`var(--teal)`:"var(--card)",color:stress===n?"white":"var(--tx3)",fontSize:13,fontWeight:800,cursor:"pointer",transition:"all .13s",fontFamily:"inherit"}}>{n}</button>
              ))}
            </div>
            <div style={{height:14}}/>
            <label style={{display:"block",fontSize:14,fontWeight:700,color:"var(--tx3)",marginBottom:6}}>Anything on your mind? <span style={{fontWeight:400,color:"var(--tx5)"}}>(totally optional)</span></label>
            <textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="This is your private space — write anything you want to share with your care team..." onFocus={iFoc} onBlur={iBlr} style={{...iSt,minHeight:72,resize:"vertical"}}/>
            <div style={{height:12}}/>
            {!done
              ?<Btn v="pri" full sz="lg" onClick={()=>setDone(true)}>✓ Submit today's check-in</Btn>
              :<div style={{background:"linear-gradient(135deg,#ECFDF5,#EFF6FF)",borderRadius:"var(--r-sm)",padding:"16px 18px",textAlign:"center",border:"2px solid #6EE7B7"}}>
                <div style={{fontSize:24,marginBottom:6}}>🎉</div>
                <div style={{fontSize:15,fontWeight:800,color:"var(--green)",marginBottom:3}}>Check-in complete! Amazing work!</div>
                <div style={{fontSize:13,color:"var(--tx4)"}}>Your care team has been notified. Keep up that streak! 🔥</div>
              </div>
            }
          </Card>

          {/* Secure messages */}
          <Card>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}><h2 style={{fontSize:15,fontWeight:800}}>💬 Secure messages</h2><Badge v="teal" xs>🔒 Encrypted</Badge></div>
            <div role="log" aria-live="polite" style={{display:"flex",flexDirection:"column",gap:10,maxHeight:190,overflowY:"auto"}}>
              {msgs.map((m,i)=>(
                <div key={i} style={{display:"flex",flexDirection:"column",alignSelf:m.mine?"flex-end":"flex-start",maxWidth:"78%",gap:3}}>
                  <div style={{fontSize:11,color:"var(--tx5)",textAlign:m.mine?"right":"left",fontWeight:600}}>{m.from} · {m.time}</div>
                  <div style={{padding:"10px 14px",fontSize:14.5,lineHeight:1.5,borderRadius:m.mine?"16px 16px 4px 16px":"16px 16px 16px 4px",background:m.mine?"var(--teal)":"var(--bg2)",color:m.mine?"white":"var(--tx2)",border:m.mine?"none":"1px solid var(--bdr)"}}>{m.text}</div>
                </div>
              ))}
            </div>
            <HR my={12}/>
            <div style={{display:"flex",gap:8}}>
              <input value={msg} onChange={e=>setMsg(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Type a message..." onFocus={iFoc} onBlur={iBlr} style={{...iSt,flex:1}} aria-label="Message input"/>
              <Btn v="pri" onClick={send}>Send</Btn>
            </div>
          </Card>
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          <Card>
            <h2 style={{fontSize:15,fontWeight:800,marginBottom:14}}>🩺 {teamLabel}{isVeteran&&" · VA Coordinated"}</h2>
            {(isVeteran?[
              {init:"VA",name:"VA Community Care Coordinator",role:"VA Network · Alabama",bg:"#FEE2E2",c:"#7F1D1D",status:"Available"},
              {init:"FP",name:"Fictional Provider — VA Behavioral Health",role:"PTSD · Trauma · Reintegration",bg:"#FFF5F5",c:"#B91C1C",status:"Telehealth available"},
              {init:"ML",name:"Fictional Provider — Maria Lopez",role:"E-Connect Care Coordinator",bg:"#F5F3FF",c:"#5B21B6",status:"Available"},
            ]:(pop==="ADULT"||pop==="OLDER_YOUTH")?[
              {init:"CC",name:"Fictional Provider — Care Coordinator",role:"E-Connect Care Network",bg:"#EDFAF6",c:"#0C7A6A",status:"Available"},
              {init:"FP",name:"Fictional Provider — Assigned Therapist",role:"Behavioral Health Provider",bg:"#EFF6FF",c:"#1D4ED8",status:"Pending scheduling"},
              {init:"ML",name:"Fictional Provider — Maria Lopez",role:"Care Coordinator",bg:"#F5F3FF",c:"#5B21B6",status:"Available"},
            ]:[
              {init:"SR",name:"Fictional Provider — Ms. Sofia Rivera",role:"School Counselor · Parker HS",bg:"#EDFAF6",c:"#0C7A6A",status:"Online now"},
              {init:"MW",name:"Fictional Provider — Dr. Marcus Williams",role:"Therapist · Jefferson County BH",bg:"#EFF6FF",c:"#1D4ED8",status:"Next: May 22"},
              {init:"ML",name:"Fictional Provider — Maria Lopez",role:"Care Coordinator",bg:"#F5F3FF",c:"#5B21B6",status:"Available"},
            ]).map((p,i,a)=>(
              <div key={p.name}>
                {i>0&&<HR my={10}/>}
                <div style={{display:"flex",alignItems:"center",gap:12}}>
                  <div style={{position:"relative"}}>
                    <div style={{width:42,height:42,borderRadius:"50%",background:p.bg,color:p.c,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:900,border:`2px solid ${p.c}30`,flexShrink:0}}>{p.init}</div>
                    <div style={{position:"absolute",bottom:0,right:0,width:10,height:10,borderRadius:"50%",background:"#10B981",border:"2px solid white"}}/>
                  </div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:14,fontWeight:700}}>{p.name}</div>
                    <div style={{fontSize:12,color:"var(--tx4)"}}>{p.role}</div>
                    <div style={{fontSize:11,color:"var(--green)",fontWeight:600}}>{p.status}</div>
                  </div>
                  <Btn v="ghost" sz="sm">💬</Btn>
                </div>
              </div>
            ))}
          </Card>

          <Card sx={{background:"#EDFAF6",border:"2px solid var(--teal-mid)"}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
              <h2 style={{fontSize:15,fontWeight:800,color:"var(--teal-h)"}}>📅 Next appointment</h2>
              <Badge v="teal">Confirmed ✓</Badge>
            </div>
            <div style={{fontSize:18,fontWeight:900,marginBottom:4}}>
              {isVeteran?"Contact VA coordinator to schedule":"Thursday, May 22 — 3:30 PM"}
            </div>
            <div style={{fontSize:13.5,color:"var(--teal-h)",marginBottom:14}}>
              {isVeteran?"VA Community Care · Telehealth available":(pop==="ADULT"||pop==="OLDER_YOUTH")?"Care coordinator · Pending confirmation":"Fictional Provider — Dr. Marcus Williams · Telehealth · 60 min"}
            </div>
            <div style={{display:"flex",gap:8}}><Btn v="pri" sz="sm">Join session</Btn><Btn v="sec" sz="sm" onClick={()=>nav("appointments")}>Reschedule</Btn></div>
          </Card>

          {/* Expanded coping toolkit */}
          <Card>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <h2 style={{fontSize:15,fontWeight:800}}>🛠️ My coping toolkit</h2>
              <Badge v="teal" xs>12 activities</Badge>
            </div>
            <EW color="#0C7A6A">🧘 Calm my mind & body</EW>
            {[{e:"🌬️",n:"4-7-8 Breathing",s:"Calms nervous system · 2 min",bg:"#EDFAF6"},{e:"🧘",n:"Body scan meditation",s:"Somatic awareness · 5 min",bg:"#EDFAF6"},{e:"📔",n:"Mood journal",s:"Track your thoughts",bg:"#EFF6FF"},{e:"🎵",n:"Calm playlist",s:"Curated by your care team",bg:"#F5F3FF"}].map(t=>(
              <div key={t.n} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 12px",background:t.bg,borderRadius:"var(--r-sm)",marginBottom:6,cursor:"pointer",border:"1px solid var(--bdr)",transition:"all .15s"}} onMouseEnter={e=>e.currentTarget.style.transform="translateX(4px)"} onMouseLeave={e=>e.currentTarget.style.transform="none"}>
                <span style={{fontSize:18,flexShrink:0}}>{t.e}</span>
                <div><div style={{fontSize:13.5,fontWeight:700}}>{t.n}</div><div style={{fontSize:12,color:"var(--tx4)"}}>{t.s}</div></div>
              </div>
            ))}
            <EW color="#1D4ED8" style={{marginTop:12}}>🏃 Physical fitness & movement</EW>
            {[{e:"🏃",n:"Running",s:"Start with a 10-min jog · builds mood & energy",bg:"#EFF6FF"},{e:"💪",n:"Exercise routine",s:"Stretching, strength, or cardio · 15–20 min",bg:"#EDFAF6"},{e:"💃",n:"Dancing",s:"Put on your favorite song and move · any style!",bg:"#F5F3FF"},{e:"🧘",n:"Yoga",s:"Gentle flow for stress relief · beginner friendly",bg:"#ECFDF5"}].map(t=>(
              <div key={t.n} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 12px",background:t.bg,borderRadius:"var(--r-sm)",marginBottom:6,cursor:"pointer",border:"1px solid var(--bdr)",transition:"all .15s"}} onMouseEnter={e=>e.currentTarget.style.transform="translateX(4px)"} onMouseLeave={e=>e.currentTarget.style.transform="none"}>
                <span style={{fontSize:18,flexShrink:0}}>{t.e}</span>
                <div><div style={{fontSize:13.5,fontWeight:700}}>{t.n}</div><div style={{fontSize:12,color:"var(--tx4)"}}>{t.s}</div></div>
              </div>
            ))}
            <EW color="#5B21B6" style={{marginTop:12}}>🎨 Creative expression</EW>
            {[{e:"🎤",n:"Singing",s:"Hum, sing along, or write your own lyrics",bg:"#F5F3FF"},{e:"✏️",n:"Drawing",s:"Sketch, doodle, or paint how you feel today",bg:"#FFF7ED"},{e:"🧶",n:"Crocheting",s:"Repetitive motion calms anxiety · learn a new stitch",bg:"#FEF3C7"},{e:"🪡",n:"Sewing",s:"Focus on creating something beautiful with your hands",bg:"#FFFBEB"}].map(t=>(
              <div key={t.n} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 12px",background:t.bg,borderRadius:"var(--r-sm)",marginBottom:6,cursor:"pointer",border:"1px solid var(--bdr)",transition:"all .15s"}} onMouseEnter={e=>e.currentTarget.style.transform="translateX(4px)"} onMouseLeave={e=>e.currentTarget.style.transform="none"}>
                <span style={{fontSize:18,flexShrink:0}}>{t.e}</span>
                <div><div style={{fontSize:13.5,fontWeight:700}}>{t.n}</div><div style={{fontSize:12,color:"var(--tx4)"}}>{t.s}</div></div>
              </div>
            ))}
          </Card>

          <Btn v="pri" full onClick={()=>nav("journal")}>📓 Go to Journaling & Mood Tracker →</Btn>
          <Alert type="danger"><strong>Need help now?</strong> Call or text <strong>988</strong> — free, private, 24/7.</Alert>
        </div>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════
// D — MOOD HISTORY CHART
// ══════════════════════════════════════════════════════════
const MoodHistoryPage=()=>{
  const streak=7;  // shared wellness data — in production this comes from user session
  const[view,setView]=useState("weekly");
  const data=view==="weekly"?MOOD_HISTORY.weekly:MOOD_HISTORY.monthly;
  const avg=(data.reduce((s,d)=>s+(d.score||d.avg),0)/data.length).toFixed(1);

  return(
    <div className="pg">
      <EW>Mood History & Wellness Trends</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>📈 My mood history</h1>
      <p style={{fontSize:15,color:"var(--tx4)",marginBottom:22}}>Track your emotional wellness over time. Your care team can see these trends to support you better.</p>

      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:22}}>
        <Stat value="6.2" label="This week avg" accent="#0C7A6A" bg="#EDFAF6" icon="😊"/>
        <Stat value="5.4" label="Last week avg" accent="#1D4ED8" bg="#EFF6FF" icon="🙂"/>
        <Stat value={`${streak} days`} label="Check-in streak" accent="#047857" bg="#ECFDF5" icon="🔥"/>
        <Stat value="18/21" label="Check-ins this month" accent="#5B21B6" bg="#F5F3FF" icon="✓"/>
      </div>

      <Card sx={{marginBottom:20}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
          <h2 style={{fontSize:17,fontWeight:800}}>Mood over time</h2>
          <div style={{display:"flex",gap:8}}>
            {["weekly","monthly"].map(v=>(
              <button key={v} onClick={()=>setView(v)} style={{padding:"6px 14px",borderRadius:99,fontSize:13,fontWeight:700,border:"1.5px solid",borderColor:view===v?"var(--teal)":"var(--bdr)",background:view===v?"var(--teal)":"var(--card)",color:view===v?"white":"var(--tx3)",cursor:"pointer",fontFamily:"inherit"}}>{v.charAt(0).toUpperCase()+v.slice(1)}</button>
            ))}
          </div>
        </div>
        <MoodChart data={data} height={120}/>
        <div style={{display:"flex",gap:16,marginTop:14,paddingTop:12,borderTop:"1px solid var(--bdr-lt)"}}>
          <div style={{display:"flex",alignItems:"center",gap:6,fontSize:13}}><div style={{width:12,height:12,borderRadius:3,background:"#0C7A6A"}}/><span style={{color:"var(--tx4)"}}>7–10 Great</span></div>
          <div style={{display:"flex",alignItems:"center",gap:6,fontSize:13}}><div style={{width:12,height:12,borderRadius:3,background:"#1D4ED8"}}/><span style={{color:"var(--tx4)"}}>5–6 Good</span></div>
          <div style={{display:"flex",alignItems:"center",gap:6,fontSize:13}}><div style={{width:12,height:12,borderRadius:3,background:"#F59E0B"}}/><span style={{color:"var(--tx4)"}}>1–4 Low</span></div>
        </div>
      </Card>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20}}>
        <Card>
          <h2 style={{fontSize:15,fontWeight:800,marginBottom:14}}>📋 This week's entries</h2>
          {MOOD_HISTORY.weekly.map((d,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 13px",borderRadius:"var(--r-sm)",border:"1px solid var(--bdr)",marginBottom:8,background:"var(--card)"}}>
              <div style={{width:36,height:36,borderRadius:"50%",background:d.score>=7?"#ECFDF5":d.score>=5?"#EFF6FF":"#FFFBEB",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>{d.emoji}</div>
              <div style={{flex:1}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <span style={{fontSize:14,fontWeight:700}}>{d.day}</span>
                  <Badge v={d.score>=7?"green":d.score>=5?"blue":"amber"} xs>Score: {d.score}/10</Badge>
                </div>
                <div style={{fontSize:12.5,color:"var(--tx4)",marginTop:2}}>{d.note}</div>
              </div>
            </div>
          ))}
        </Card>
        <Card>
          <h2 style={{fontSize:15,fontWeight:800,marginBottom:14}}>💡 Wellness insights</h2>
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={{padding:"13px 15px",borderRadius:"var(--r-sm)",background:"#ECFDF5",border:"1px solid #6EE7B7"}}>
              <div style={{fontSize:13,fontWeight:800,color:"#047857",marginBottom:4}}>📈 Trending upward</div>
              <div style={{fontSize:13,color:"var(--tx3)"}}>Your mood has improved by 0.8 points compared to last week. Keep up the great work!</div>
            </div>
            <div style={{padding:"13px 15px",borderRadius:"var(--r-sm)",background:"#EFF6FF",border:"1px solid #93C5FD"}}>
              <div style={{fontSize:13,fontWeight:800,color:"#1D4ED8",marginBottom:4}}>📅 Best day: Saturday (9/10)</div>
              <div style={{fontSize:13,color:"var(--tx3)"}}>You noted: "Went running with friends." Physical activity really seems to help your mood!</div>
            </div>
            <div style={{padding:"13px 15px",borderRadius:"var(--r-sm)",background:"#FFFBEB",border:"1px solid #FCD34D"}}>
              <div style={{fontSize:13,fontWeight:800,color:"#92400E",marginBottom:4}}>⚠️ Watch: Wednesday & Sunday</div>
              <div style={{fontSize:13,color:"var(--tx3)"}}>These days tend to be lower for you. Plan a coping activity in advance for those days.</div>
            </div>
            <div style={{padding:"13px 15px",borderRadius:"var(--r-sm)",background:"#EDFAF6",border:"1px solid var(--teal-mid)"}}>
              <div style={{fontSize:13,fontWeight:800,color:"#0C7A6A",marginBottom:4}}>🔥 {streak}-day check-in streak!</div>
              <div style={{fontSize:13,color:"var(--tx3)"}}>Consistency is one of the best things you can do for your mental health. You're doing amazing.</div>
            </div>
          </div>
          <HR my={14}/>
          <Alert type="mint">Your care team reviews these trends before each session to personalize your support.</Alert>
        </Card>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════
// E — SAFETY PLAN BUILDER
// ══════════════════════════════════════════════════════════
const SafetyPlanPage=()=>{
  const[plan,setPlan]=useState({
    warningSigns:["I start withdrawing from friends","I feel hopeless about school","I stop doing activities I enjoy"],
    copingStrategies:["Do the 4-7-8 breathing exercise","Go for a run or walk","Call my cousin Maya"],
    socialSupports:["Ms. Rivera (school counselor)","Dr. Williams (therapist)","My mom"],
    professionalContacts:["Dr. Marcus Williams: [Fictional Provider contact — TBD]","Maria Lopez (coordinator): platform message"],
    crisisResources:["988 Suicide & Crisis Lifeline","Crisis Text Line: text HOME to 741741","911 for emergencies"],
    safeEnvironment:"My mom has agreed to store medications locked. I will not keep sharp objects in my room during difficult times.",
    reasonsToLive:["My little sister needs me","I want to go to college and become a nurse","My dog Biscuit","My friends and how much they make me laugh"],
  });
  const[saved,setSaved]=useState(false);
  const updateList=(key,idx,val)=>setPlan(p=>({...p,[key]:p[key].map((x,i)=>i===idx?val:x)}));
  const addItem=(key)=>setPlan(p=>({...p,[key]:[...p[key],""]}));

  const Section=({title,icon,field,color,hint})=>(
    <div style={{marginBottom:20}}>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
        <span style={{fontSize:20}}>{icon}</span>
        <div style={{fontSize:14.5,fontWeight:800,color:color||"var(--tx1)"}}>{title}</div>
      </div>
      {hint&&<p style={{fontSize:13,color:"var(--tx5)",marginBottom:8,fontStyle:"italic"}}>{hint}</p>}
      {plan[field].map((item,i)=>(
        <div key={i} style={{display:"flex",gap:8,marginBottom:7}}>
          <input value={item} onChange={e=>updateList(field,i,e.target.value)} style={{...iSt,flex:1,minHeight:40,padding:"9px 12px"}} onFocus={iFoc} onBlur={iBlr}/>
          <button onClick={()=>setPlan(p=>({...p,[field]:p[field].filter((_,j)=>j!==i)}))} style={{background:"var(--red-lt)",border:"1px solid var(--red-lt)",borderRadius:"var(--r-sm)",padding:"8px 12px",cursor:"pointer",color:"var(--red)",fontFamily:"inherit",fontSize:14}}>✕</button>
        </div>
      ))}
      <button onClick={()=>addItem(field)} style={{background:"none",border:"2px dashed var(--bdr)",borderRadius:"var(--r-sm)",padding:"8px 14px",cursor:"pointer",color:"var(--teal)",fontSize:13,fontWeight:700,fontFamily:"inherit",width:"100%",marginTop:4}}>+ Add item</button>
    </div>
  );

  return(
    <div className="pg">
      <EW>Clinical Tool — Collaboratively Built with Youth & Provider</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>🛡️ My safety plan</h1>
      <p style={{fontSize:15,color:"var(--tx4)",marginBottom:18}}>A personalized safety plan helps you know what to do when things get hard. Build this together with your counselor or therapist.</p>
      <Alert type="danger" style={{marginBottom:20}}><strong>This is not a substitute for emergency care.</strong> If you are in crisis right now, call <strong>988</strong> or <strong>911</strong> immediately.</Alert>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:22}}>
        <div>
          <Card sx={{marginBottom:18}}>
            <Section title="⚠️ Warning signs I notice in myself" icon="⚠️" field="warningSigns" color="#92400E" hint="What thoughts, feelings, or behaviors tell you that a crisis might be coming?"/>
            <HR my={14}/>
            <Section title="🧘 Coping strategies that help me" icon="🧘" field="copingStrategies" color="#0C7A6A" hint="Activities or techniques that help you feel calmer or safer."/>
          </Card>
          <Card>
            <Section title="💪 My reasons to live" icon="💪" field="reasonsToLive" color="#047857" hint="The people, things, and hopes that matter most to you."/>
            <div style={{marginTop:8,padding:"13px 15px",borderRadius:"var(--r-sm)",background:"#ECFDF5",border:"1px solid #6EE7B7"}}>
              <div style={{fontSize:13.5,fontWeight:700,color:"#047857"}}>💚 You matter. These reasons are real and important.</div>
            </div>
          </Card>
        </div>
        <div>
          <Card sx={{marginBottom:18}}>
            <Section title="👥 People I can reach out to" icon="👥" field="socialSupports" color="#1D4ED8" hint="Trusted friends, family members, or peers you can contact."/>
            <HR my={14}/>
            <Section title="👩‍⚕️ Professional contacts" icon="👩‍⚕️" field="professionalContacts" color="#5B21B6" hint="Your counselors, therapists, or other professionals."/>
            <HR my={14}/>
            <Section title="🆘 Crisis resources" icon="🆘" field="crisisResources" color="#B91C1C" hint="Always include 988 and a local crisis line."/>
          </Card>
          <Card sx={{marginBottom:18}}>
            <div style={{fontSize:14.5,fontWeight:800,marginBottom:8}}>🏠 Making my environment safe</div>
            <textarea value={plan.safeEnvironment} onChange={e=>setPlan(p=>({...p,safeEnvironment:e.target.value}))} style={{...iSt,minHeight:80,resize:"vertical"}} onFocus={iFoc} onBlur={iBlr}/>
          </Card>
          <div style={{display:"flex",gap:10}}>
            <Btn v="pri" full sz="lg" onClick={()=>setSaved(true)}>💾 Save safety plan</Btn>
            <Btn v="sec" sz="lg">🖨️ Print</Btn>
          </div>
          {saved&&<div style={{marginTop:12}}><Alert type="success">Safety plan saved and shared with your care team. Dr. Williams will review it before your next session.</Alert></div>}
        </div>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════
// F — FAMILY COMMUNICATION HUB
// ══════════════════════════════════════════════════════════
const FamilyMessagesPage=()=>{
  const[thread,setThread]=useState("coordinator");
  const[msg,setMsg]=useState("");
  const threads={
    coordinator:{name:"Fictional Provider — Maria Lopez",role:"Care Coordinator",init:"ML",color:"#5B21B6",bg:"#F5F3FF",msgs:[
      {from:"Fictional Provider — Maria Lopez",time:"Yesterday 3:00 PM",text:"Hi Ms. Thompson! Jordan's appointment with Dr. Williams is confirmed for May 22 at 3:30 PM via telehealth.",mine:false},
      {from:"Me",time:"Yesterday 3:15 PM",text:"Thank you! Should I be in the room with her or give her privacy?",mine:true},
      {from:"Fictional Provider — Maria Lopez",time:"Yesterday 3:20 PM",text:"Great question! Dr. Williams recommends privacy for 1:1 sessions, but she'll check in with you after. You can wait nearby.",mine:false},
    ]},
    therapist:{name:"Fictional Provider — Dr. Marcus Williams",role:"Therapist · Jefferson County BH",init:"MW",color:"#1D4ED8",bg:"#EFF6FF",msgs:[
      {from:"Dr. Williams",time:"May 18, 2:00 PM",text:"Hello Ms. Thompson. Jordan is making wonderful progress. She's been consistent with her breathing exercises.",mine:false},
      {from:"Me",time:"May 18, 2:30 PM",text:"That's so good to hear! She does seem calmer in the mornings.",mine:true},
    ]},
    school:{name:"Fictional Provider — Ms. Sofia Rivera",role:"School Counselor · Parker HS",init:"SR",color:"#0C7A6A",bg:"#EDFAF6",msgs:[
      {from:"Ms. Rivera",time:"May 15, 10:00 AM",text:"Hi Ms. Thompson, just checking in. Jordan had a great week — she participated in class discussion on Friday!",mine:false},
      {from:"Me",time:"May 15, 11:00 AM",text:"Oh wow, that's huge! She usually avoids that. So encouraging.",mine:true},
    ]},
  };
  const active=threads[thread];
  const[allMsgs,setAllMsgs]=useState(threads);
  const send=()=>{
    if(!msg.trim())return;
    setAllMsgs(t=>({...t,[thread]:{...t[thread],msgs:[...t[thread].msgs,{from:"Me",time:"Now",text:msg,mine:true}]}}));
    setMsg("");
  };

  return(
    <div className="pg">
      <EW>Family Communication Hub — Secure & Encrypted</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>💬 Family messages</h1>
      <p style={{fontSize:15,color:"var(--tx4)",marginBottom:18}}>Secure messaging between parents, youth, and the entire care team. All messages are encrypted and logged.</p>
      <Alert type="purple" style={{marginBottom:20}}>🔐 All messages are encrypted end-to-end. This is not a crisis service — for emergencies call <strong>988</strong> or <strong>911</strong>.</Alert>

      <div style={{display:"grid",gridTemplateColumns:"280px 1fr",gap:18,height:580}}>
        {/* Thread list */}
        <Card sx={{padding:"16px",overflow:"auto"}}>
          <div style={{fontSize:13,fontWeight:800,textTransform:"uppercase",letterSpacing:".08em",color:"var(--tx5)",marginBottom:12}}>Conversations</div>
          {Object.entries(threads).map(([key,t])=>(
            <div key={key} onClick={()=>setThread(key)} style={{display:"flex",gap:10,alignItems:"center",padding:"12px",borderRadius:"var(--r-sm)",border:`1.5px solid ${thread===key?"var(--teal)":"var(--bdr)"}`,background:thread===key?"#EDFAF6":"var(--card)",cursor:"pointer",marginBottom:8,transition:"all .15s"}}>
              <div style={{width:38,height:38,borderRadius:"50%",background:t.bg,color:t.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:900,flexShrink:0}}>{t.init}</div>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:13.5,fontWeight:700,color:"var(--tx1)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.name}</div>
                <div style={{fontSize:11.5,color:"var(--tx5)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.role}</div>
              </div>
            </div>
          ))}
          <HR my={14}/>
          <div style={{fontSize:13,fontWeight:800,textTransform:"uppercase",letterSpacing:".08em",color:"var(--tx5)",marginBottom:8}}>Youth's messages</div>
          <div style={{padding:"10px 12px",borderRadius:"var(--r-sm)",background:"var(--bg2)",border:"1px solid var(--bdr)",fontSize:13,color:"var(--tx4)"}}>
            🔒 Jordan's messages with her care team are private. She may choose to share them with you.
          </div>
        </Card>

        {/* Active thread */}
        <Card sx={{padding:"0",display:"flex",flexDirection:"column",overflow:"hidden"}}>
          <div style={{padding:"16px 20px",borderBottom:"1px solid var(--bdr)",display:"flex",alignItems:"center",gap:12,flexShrink:0}}>
            <div style={{width:40,height:40,borderRadius:"50%",background:active.bg,color:active.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:900}}>{active.init}</div>
            <div>
              <div style={{fontSize:15,fontWeight:800}}>{active.name}</div>
              <div style={{fontSize:12.5,color:"var(--tx4)"}}>{active.role}</div>
            </div>
            <div style={{marginLeft:"auto"}}><Badge v="teal" xs>Secure</Badge></div>
          </div>
          <div style={{flex:1,overflowY:"auto",padding:"20px",display:"flex",flexDirection:"column",gap:12}}>
            {allMsgs[thread].msgs.map((m,i)=>(
              <div key={i} style={{display:"flex",flexDirection:"column",alignSelf:m.mine?"flex-end":"flex-start",maxWidth:"75%",gap:3}}>
                <div style={{fontSize:11,color:"var(--tx5)",textAlign:m.mine?"right":"left"}}>{m.from} · {m.time}</div>
                <div style={{padding:"11px 15px",fontSize:14.5,lineHeight:1.5,borderRadius:m.mine?"16px 16px 4px 16px":"16px 16px 16px 4px",background:m.mine?"var(--teal)":"var(--bg2)",color:m.mine?"white":"var(--tx2)",border:m.mine?"none":"1px solid var(--bdr)"}}>{m.text}</div>
              </div>
            ))}
          </div>
          <div style={{padding:"14px 20px",borderTop:"1px solid var(--bdr)",display:"flex",gap:8,flexShrink:0}}>
            <input value={msg} onChange={e=>setMsg(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder={`Message ${active.name}...`} onFocus={iFoc} onBlur={iBlr} style={{...iSt,flex:1,minHeight:42}}/>
            <Btn v="pri" onClick={send}>Send</Btn>
          </div>
        </Card>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════
// G — PROGRESS TRACKER
// ══════════════════════════════════════════════════════════
const ProgressPage=()=>{
  const milestones=[
    {date:"April 28",title:"Referral submitted",desc:"Submitted by Parker HS counselor Ms. Johnson",icon:"📋",done:true,color:"#0C7A6A"},
    {date:"April 29",title:"Consent received",desc:"Ms. Thompson signed consent within 24 hours",icon:"✅",done:true,color:"#047857"},
    {date:"April 30",title:"Triaged & matched",desc:"Matched to Dr. Marcus Williams, LPC — 96% match score",icon:"⚡",done:true,color:"#1D4ED8"},
    {date:"May 1",title:"Provider accepted",desc:"Dr. Williams accepted the referral and reviewed intake",icon:"🩺",done:true,color:"#0C7A6A"},
    {date:"May 8",title:"First session completed",desc:"60-min individual therapy session via telehealth",icon:"🎉",done:true,color:"#047857"},
    {date:"May 8",title:"Safety screening completed",desc:"C-SSRS Score: 1/6 (low risk). Trauma Score: 1/6",icon:"🧪",done:true,color:"#92400E"},
    {date:"May 15",title:"Second session completed",desc:"Progress noted on anxiety coping skills",icon:"📈",done:true,color:"#0C7A6A"},
    {date:"May 22",title:"Third session — upcoming",desc:"Scheduled: telehealth at 3:30 PM",icon:"📅",done:false,color:"#1D4ED8",upcoming:true},
    {date:"June 1",title:"30-day progress review",desc:"Care team reviews outcomes and adjusts treatment plan",icon:"📊",done:false,color:"#5B21B6"},
    {date:"August 20",title:"Consent renewal",desc:"Annual consent review with Ms. Thompson",icon:"🔐",done:false,color:"#92400E"},
  ];

  return(
    <div className="pg">
      <EW>Care Journey Tracker</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>🎯 Jordan's care journey</h1>
      <p style={{fontSize:15,color:"var(--tx4)",marginBottom:20}}>A visual map of Jordan's complete journey from referral to active care — with upcoming milestones ahead.</p>

      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:24}}>
        <Stat value="22 days" label="Days since referral" accent="#0C7A6A" bg="#EDFAF6" icon="📅"/>
        <Stat value="2 sessions" label="Sessions completed" accent="#1D4ED8" bg="#EFF6FF" icon="✓"/>
        <Stat value="Low risk" label="Current CSSRS status" accent="#047857" bg="#ECFDF5" icon="🛡️"/>
        <Stat value="↑ 0.8" label="Mood improvement" accent="#5B21B6" bg="#F5F3FF" up delta="vs. referral baseline" icon="📈"/>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:22}}>
        <Card>
          <h2 style={{fontSize:17,fontWeight:800,marginBottom:20}}>📍 Care journey timeline</h2>
          <div style={{position:"relative",paddingLeft:32}}>
            <div style={{position:"absolute",left:14,top:0,bottom:0,width:2,background:"linear-gradient(to bottom, var(--teal), var(--blue))",borderRadius:2}}/>
            {milestones.map((m,i)=>(
              <div key={i} style={{position:"relative",marginBottom:20}}>
                <div style={{position:"absolute",left:-25,top:0,width:26,height:26,borderRadius:"50%",background:m.done?m.color:"var(--card)",border:`2.5px solid ${m.done?m.color:"var(--bdr)"}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,boxShadow:m.upcoming?"0 0 0 5px rgba(29,78,216,.15)":"none",transition:"all .2s"}}>
                  {m.done?<span style={{fontSize:11}}>✓</span>:<span style={{fontSize:10,color:"var(--tx5)"}}>○</span>}
                </div>
                <div style={{padding:"12px 15px",borderRadius:"var(--r-sm)",border:`1.5px solid ${m.upcoming?"var(--blue)":m.done?"var(--bdr-lt)":"var(--bdr)"}`,background:m.upcoming?"#EFF6FF":m.done?"var(--card)":"var(--bg2)",opacity:m.done||m.upcoming?1:.7}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:4}}>
                    <div style={{display:"flex",alignItems:"center",gap:7}}>
                      <span style={{fontSize:17}}>{m.icon}</span>
                      <span style={{fontSize:14,fontWeight:800,color:m.done?m.color:m.upcoming?"#1D4ED8":"var(--tx4)"}}>{m.title}</span>
                    </div>
                    <span style={{fontSize:11.5,color:"var(--tx5)",fontWeight:600,flexShrink:0,marginLeft:8}}>{m.date}</span>
                  </div>
                  <p style={{fontSize:13,color:"var(--tx4)",marginLeft:26}}>{m.desc}</p>
                  {m.upcoming&&<div style={{marginTop:6,marginLeft:26}}><Badge v="blue" xs>📅 Upcoming</Badge></div>}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div style={{display:"flex",flexDirection:"column",gap:18}}>
          <Card sx={{background:"#EDFAF6",border:"2px solid var(--teal-mid)"}}>
            <h2 style={{fontSize:15,fontWeight:800,marginBottom:14,color:"var(--teal-h)"}}>🎯 Current goals</h2>
            {[{goal:"Reduce school anxiety",progress:65,color:"#0C7A6A"},{goal:"Build daily coping routine",progress:80,color:"#1D4ED8"},{goal:"Improve Sunday evening mood",progress:40,color:"#92400E"},{goal:"Increase social engagement",progress:55,color:"#5B21B6"}].map(g=>(
              <div key={g.goal} style={{marginBottom:14}}>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:13.5,marginBottom:6}}><span style={{fontWeight:600}}>{g.goal}</span><span style={{fontWeight:800,color:g.color}}>{g.progress}%</span></div>
                <Bar pct={g.progress} color={g.color} h={8}/>
              </div>
            ))}
          </Card>
          <Card>
            <h2 style={{fontSize:15,fontWeight:800,marginBottom:14}}>🏆 Achievements</h2>
            {[{icon:"🔥",title:"7-Day Streak",desc:"Checked in 7 days in a row!"},{icon:"💬",title:"First Message",desc:"Reached out to care team"},{icon:"📓",title:"5 Journal Entries",desc:"Journaling regularly"},{icon:"🧘",title:"Coping Champion",desc:"Used 3 different coping tools"}].map(a=>(
              <div key={a.title} style={{display:"flex",gap:10,alignItems:"center",padding:"9px 11px",borderRadius:"var(--r-sm)",background:"var(--bg2)",marginBottom:7}}>
                <span style={{fontSize:22}}>{a.icon}</span>
                <div><div style={{fontSize:13.5,fontWeight:700}}>{a.title}</div><div style={{fontSize:12,color:"var(--tx4)"}}>{a.desc}</div></div>
              </div>
            ))}
          </Card>
          <Alert type="mint">Progress data is reviewed by Jordan's care team before every session to personalize support.</Alert>
        </div>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════
// H — PROVIDER MATCHING WITH PROFILES
// ══════════════════════════════════════════════════════════
const ProviderMatchingPage=()=>{
  const[selected,setSelected]=useState(null);
  const[filters,setFilters]=useState({medicaid:false,telehealth:false,available:false,veteran:false});
  const[popFilter,setPopFilter]=useState("All");

  const filtered=PROVIDERS.filter(p=>
    (!filters.medicaid||p.medicaid)&&
    (!filters.telehealth||p.telehealth)&&
    (!filters.available||p.slots>0)&&
    (!filters.veteran||p.veteranSpecialist)&&
    (popFilter==="All"||p.populations.includes(popFilter))
  );

  return(
    <div className="pg">
      <EW>Support Coordination — Provider Matching</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>👩‍⚕️ Find the right provider</h1>
      <p style={{fontSize:15,color:"var(--tx4)",marginBottom:18}}>Providers matched by population type, specialty, insurance, availability, and telehealth preference. All matches require care coordinator review before presenting to clients.</p>

      <Card sx={{marginBottom:20,padding:"14px 18px"}}>
        <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap",marginBottom:10}}>
          <span style={{fontSize:13,fontWeight:700,color:"var(--tx4)"}}>Population:</span>
          {["All","EARLY_YOUTH","MIDDLE_YOUTH","OLDER_YOUTH","ADULT","VETERAN"].map(f=>(
            <button key={f} onClick={()=>setPopFilter(f)} style={{padding:"5px 12px",borderRadius:99,fontSize:12.5,fontWeight:700,border:`1.5px solid ${popFilter===f?"var(--teal)":"var(--bdr)"}`,background:popFilter===f?"var(--teal)":"var(--card)",color:popFilter===f?"white":"var(--tx3)",cursor:"pointer",fontFamily:"inherit",transition:"all .14s"}}>
              {f==="All"?"All populations":POPULATION_META[f]?`${POPULATION_META[f].icon} ${POPULATION_META[f].label}`:f}
            </button>
          ))}
        </div>
        <div style={{display:"flex",gap:16,alignItems:"center",flexWrap:"wrap"}}>
          <span style={{fontSize:13,fontWeight:700,color:"var(--tx4)"}}>Filter:</span>
          {[{k:"medicaid",l:"Medicaid"},{k:"telehealth",l:"Telehealth"},{k:"available",l:"Open slots"}].map(f=>(
            <label key={f.k} style={{display:"flex",alignItems:"center",gap:7,fontSize:13.5,cursor:"pointer",fontWeight:600}}>
              <input type="checkbox" checked={filters[f.k]} onChange={e=>setFilters(p=>({...p,[f.k]:e.target.checked}))} style={{accentColor:"var(--teal)",width:15,height:15}}/>
              {f.l}
            </label>
          ))}
          <label style={{display:"flex",alignItems:"center",gap:7,fontSize:13.5,cursor:"pointer",fontWeight:700,color:"#7F1D1D"}}>
            <input type="checkbox" checked={filters.veteran} onChange={e=>setFilters(p=>({...p,veteran:e.target.checked}))} style={{accentColor:"#B91C1C",width:15,height:15}}/>
            🎖️ Veteran specialists only
          </label>
          <div style={{marginLeft:"auto"}}><Badge v="teal">{filtered.length} providers found</Badge></div>
        </div>
      </Card>

      <div style={{display:"grid",gridTemplateColumns:selected?"1fr 1fr":"1fr",gap:20}}>
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          {filtered.map((p,i)=>(
            <div key={p.id} onClick={()=>setSelected(p.id===selected?null:p.id)}
              style={{padding:"18px 20px",borderRadius:"var(--r)",border:`2px solid ${selected===p.id?"var(--teal)":i===0?"var(--teal-mid)":"var(--bdr)"}`,background:selected===p.id?"#EDFAF6":i===0?"#FAFFFE":"var(--card)",cursor:"pointer",transition:"all .18s",boxShadow:selected===p.id?"var(--sh)":"var(--sh-xs)"}}>
              <div style={{display:"flex",gap:14,alignItems:"flex-start"}}>
                <div style={{width:52,height:52,borderRadius:"50%",background:i===0?"#EDFAF6":"var(--bg2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,flexShrink:0,border:`2px solid ${i===0?"var(--teal-mid)":"var(--bdr)"}`}}>{p.photo}</div>
                <div style={{flex:1}}>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4,flexWrap:"wrap"}}>
                    <span style={{fontSize:15,fontWeight:800}}>{p.name}</span>
                    {i===0&&<Badge v="teal">✦ Best match</Badge>}
                    <Badge v={p.slots>2?"green":p.slots>0?"amber":"red"} xs>{p.slots>0?`${p.slots} open slots`:"Waitlist"}</Badge>
                  </div>
                  <div style={{fontSize:13,color:"var(--tx4)",marginBottom:6}}>{p.spec} · {p.org}</div>
                  <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:8}}>
                    {p.medicaid&&<Badge v="teal" xs>✓ Medicaid</Badge>}
                    {p.telehealth&&<Badge v="blue" xs>Telehealth</Badge>}
                    {p.veteranSpecialist&&<Badge v="red" xs>🎖️ Veteran specialist</Badge>}
                    <Badge v="gray" xs>Wait: {p.wait}</Badge>
                    <Badge v="gray" xs>{p.languages}</Badge>
                  </div>
                  <div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:4}}>
                    {p.populations.map(pop=><PopBadge key={pop} pop={pop} xs/>)}
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <Stars rating={p.rating}/>
                    <span style={{fontSize:12.5,color:"var(--tx5)"}}>({p.reviews} reviews)</span>
                    <div style={{marginLeft:"auto"}}><Badge v={p.match>=90?"green":p.match>=80?"teal":"gray"} xs>Match: {p.match}%</Badge></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {selected&&(()=>{
          const p=PROVIDERS.find(x=>x.id===selected);
          if(!p)return null;
          return(
            <Card sx={{position:"sticky",top:16,alignSelf:"flex-start"}}>
              <div style={{textAlign:"center",marginBottom:16}}>
                <div style={{fontSize:52,marginBottom:8}}>{p.photo}</div>
                <h2 style={{fontSize:18,fontWeight:900,marginBottom:4}}>{p.name}</h2>
                <div style={{fontSize:13.5,color:"var(--tx4)",marginBottom:8}}>{p.org}</div>
                <Stars rating={p.rating}/>
                <div style={{marginTop:6}}><Badge v="teal">Match score: {p.match}%</Badge></div>
              </div>
              <HR my={14}/>
              <div style={{fontSize:14,fontWeight:700,marginBottom:6}}>About</div>
              <p style={{fontSize:13.5,color:"var(--tx3)",lineHeight:1.65,marginBottom:14}}>{p.about}</p>
              <div style={{fontSize:14,fontWeight:700,marginBottom:8}}>Details</div>
              {[["Specialty",p.spec],["Wait time",p.wait],["Languages",p.languages],["Open slots",p.slots>0?`${p.slots} available`:"Currently on waitlist"]].map(([l,v])=>(
                <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid var(--bdr-lt)"}}>
                  <span style={{fontSize:13.5,color:"var(--tx4)"}}>{l}</span>
                  <span style={{fontSize:13.5,fontWeight:700,color:"var(--tx2)"}}>{v}</span>
                </div>
              ))}
              <div style={{fontSize:14,fontWeight:700,margin:"14px 0 8px"}}>Populations served</div>
              <div style={{display:"flex",gap:5,flexWrap:"wrap",marginBottom:10}}>
                {p.populations.map(pop=><PopBadge key={pop} pop={pop} xs/>)}
              </div>
              {p.veteranSpecialist&&(
                <div style={{padding:"9px 12px",borderRadius:"var(--r-sm)",background:"#FEE2E2",border:"1px solid #FCA5A5",marginBottom:10}}>
                  <div style={{fontSize:13,fontWeight:800,color:"#7F1D1D"}}>🎖️ Veteran-specialized provider</div>
                  <div style={{fontSize:12,color:"var(--tx4)"}}>Trained in military trauma, PTSD, and reintegration support. Accepts TRICARE and VA Community Care.</div>
                </div>
              )}
              <div style={{fontSize:14,fontWeight:700,margin:"10px 0 8px"}}>Insurance accepted</div>
              <div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:16}}>
                {p.insurance.map(ins=><Badge key={ins} v="teal" xs>{ins}</Badge>)}
              </div>
              <Alert type="warning" style={{marginBottom:14}}>All provider matches require care coordinator review before being shared with families.</Alert>
              <div style={{display:"flex",gap:9}}>
                <Btn v="pri" full onClick={()=>alert(`Referral sent to ${p.name}. Care coordinator will review.`)}>Select this provider</Btn>
              </div>
              <Btn v="ghost" full onClick={()=>setSelected(null)} style={{marginTop:8}}>← Back to list</Btn>
            </Card>
          );
        })()}
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════
// I — MORE SCREENINGS (PHQ-A, GAD-7, CRAFFT)
// ══════════════════════════════════════════════════════════
const MoreScreeningsPage=()=>{
  const[active,setActive]=useState("phqa");
  const[answers,setAnswers]=useState({});
  const[done,setDone]=useState(false);

  const screenings={
    phqa:{
      name:"PHQ-A (Teen Depression)",color:"#1D4ED8",bg:"#EFF6FF",
      intro:"The Patient Health Questionnaire for Adolescents screens for depressive symptoms over the past 2 weeks.",
      scale:["Not at all (0)","Several days (1)","More than half the days (2)","Nearly every day (3)"],
      questions:[
        "Little interest or pleasure in doing things",
        "Feeling down, depressed, irritable, or hopeless",
        "Trouble falling or staying asleep, or sleeping too much",
        "Feeling tired or having little energy",
        "Poor appetite or overeating",
        "Feeling bad about yourself — or that you are a failure or have let yourself or your family down",
        "Trouble concentrating on things, such as reading or watching television",
        "Moving or speaking so slowly that other people could have noticed. Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual",
        "Thoughts that you would be better off dead, or thoughts of hurting yourself in some way",
      ],
      scoreGuide:[["0–4","Minimal"],["5–9","Mild"],["10–14","Moderate"],["15–19","Moderately Severe"],["20–27","Severe"]],
    },
    gad7:{
      name:"GAD-7 (Anxiety)",color:"#0C7A6A",bg:"#EDFAF6",
      intro:"The Generalized Anxiety Disorder 7-item scale measures anxiety symptom severity over the past 2 weeks.",
      scale:["Not at all (0)","Several days (1)","More than half the days (2)","Nearly every day (3)"],
      questions:[
        "Feeling nervous, anxious, or on edge",
        "Not being able to stop or control worrying",
        "Worrying too much about different things",
        "Trouble relaxing",
        "Being so restless that it is hard to sit still",
        "Becoming easily annoyed or irritable",
        "Feeling afraid, as if something awful might happen",
      ],
      scoreGuide:[["0–4","Minimal anxiety"],["5–9","Mild anxiety"],["10–14","Moderate anxiety"],["15–21","Severe anxiety"]],
    },
    crafft:{
      name:"CRAFFT (Substance Use)",color:"#92400E",bg:"#FFFBEB",
      intro:"The CRAFFT screening tool assesses substance use risk in adolescents ages 12–18.",
      scale:["No (0)","Yes (1)"],
      questions:[
        "Have you ever ridden in a CAR driven by someone (including yourself) who was high or had been using alcohol or drugs?",
        "Do you ever use alcohol or drugs to RELAX, feel better about yourself, or fit in?",
        "Do you ever use alcohol or drugs while you are by yourself, ALONE?",
        "Do you ever FORGET things you did while using alcohol or drugs?",
        "Do your FAMILY or FRIENDS ever tell you that you should cut down on your drinking or drug use?",
        "Have you ever gotten into TROUBLE while you were using alcohol or drugs?",
      ],
      scoreGuide:[["0","No risk"],["1","Low risk — brief counseling"],["2+","High risk — further assessment needed"]],
    },
  };

  const s=screenings[active];
  const total=Object.values(answers).reduce((sum,v)=>sum+(v||0),0);

  return(
    <div className="pg">
      <EW>Additional Clinical Screenings — Licensed Professionals Only</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>🧠 More screening tools</h1>
      <p style={{fontSize:15,color:"var(--tx4)",marginBottom:18}}>PHQ-A (depression), GAD-7 (anxiety), and CRAFFT (substance use) screening tools. All must be administered by licensed professionals.</p>
      <Alert type="danger" style={{marginBottom:18}}>For licensed professional use only. Not a self-assessment tool.</Alert>

      <div style={{display:"flex",gap:10,marginBottom:22,flexWrap:"wrap"}}>
        {Object.entries(screenings).map(([k,sc])=>(
          <button key={k} onClick={()=>{setActive(k);setAnswers({});setDone(false);}} style={{display:"flex",alignItems:"center",gap:8,padding:"10px 20px",borderRadius:"var(--r-sm)",border:`2px solid ${active===k?sc.color:"var(--bdr)"}`,background:active===k?sc.bg:"var(--card)",cursor:"pointer",fontFamily:"inherit",fontWeight:700,fontSize:14,color:active===k?sc.color:"var(--tx2)",transition:"all .15s",minHeight:44}}>
            {sc.name}
          </button>
        ))}
      </div>

      {done?(
        <Card sx={{maxWidth:500,margin:"0 auto",textAlign:"center",padding:"48px 44px"}}>
          <div style={{fontSize:50,marginBottom:16}}>📊</div>
          <h2 style={{fontSize:22,fontWeight:900,marginBottom:10}}>{s.name} Complete</h2>
          <div style={{fontSize:36,fontWeight:900,color:s.color,marginBottom:8}}>{total}</div>
          <div style={{marginBottom:16}}>
            {s.scoreGuide.map(([range,label])=>{
              const[lo,hi]=range.split("–").map(Number);
              const inRange=hi?total>=lo&&total<=hi:total>=lo;
              return inRange?<Badge key={range} v={total<=4?"green":total<=9?"amber":"red"}>{range}: {label}</Badge>:null;
            })}
          </div>
          <div style={{display:"flex",gap:9,justifyContent:"center"}}>
            <Btn v="pri" onClick={()=>{setAnswers({});setDone(false);}}>Screen again</Btn>
            <Btn v="sec">Export to EHR</Btn>
          </div>
        </Card>
      ):(
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:22}}>
          <Card>
            <div style={{padding:"14px 16px",borderRadius:"var(--r-sm)",background:s.bg,marginBottom:18}}>
              <div style={{fontSize:14,fontWeight:800,color:s.color,marginBottom:4}}>{s.name}</div>
              <div style={{fontSize:13.5,color:"var(--tx3)"}}>{s.intro}</div>
            </div>
            <div style={{fontSize:13,fontWeight:700,color:"var(--tx4)",marginBottom:12}}>Scale: {s.scale.join(" · ")}</div>
            {s.questions.map((q,i)=>(
              <div key={i} style={{padding:"14px 16px",borderRadius:"var(--r-sm)",border:`1.5px solid ${answers[i]!=null?"var(--teal)":"var(--bdr)"}`,background:answers[i]!=null?s.bg:"var(--card)",marginBottom:10}}>
                <div style={{fontSize:14,color:"var(--tx2)",marginBottom:10,lineHeight:1.5}}><strong>{i+1}.</strong> {q}</div>
                <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                  {s.scale.map((opt,val)=>(
                    <button key={val} onClick={()=>setAnswers(a=>({...a,[i]:val}))} style={{padding:"6px 12px",borderRadius:"var(--r-sm)",border:`2px solid ${answers[i]===val?s.color:"var(--bdr)"}`,background:answers[i]===val?s.bg:"var(--card)",color:answers[i]===val?s.color:"var(--tx3)",fontSize:12.5,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all .13s"}}>{opt}</button>
                  ))}
                </div>
              </div>
            ))}
            <Btn v="pri" full sz="lg" onClick={()=>{if(Object.keys(answers).length<s.questions.length)return alert("Please answer all questions.");setDone(true);}}>Submit screening →</Btn>
          </Card>
          <Card sx={{position:"sticky",top:16,alignSelf:"flex-start"}}>
            <h2 style={{fontSize:15,fontWeight:800,marginBottom:14}}>Score: {total}</h2>
            <Bar pct={(total/(s.questions.length*(s.scale.length-1)))*100} color={s.color} h={10}/>
            <HR my={14}/>
            <div style={{fontSize:13,fontWeight:700,color:"var(--tx4)",marginBottom:8}}>Scoring guide:</div>
            {s.scoreGuide.map(([range,label])=>(
              <div key={range} style={{display:"flex",gap:8,marginBottom:8,alignItems:"center"}}>
                <Badge v="gray" xs>{range}</Badge>
                <span style={{fontSize:13,color:"var(--tx4)"}}>{label}</span>
              </div>
            ))}
          </Card>
        </div>
      )}
    </div>
  );
};

// ══════════════════════════════════════════════════════════
// J — TREATMENT PLAN BUILDER
// ══════════════════════════════════════════════════════════
const TreatmentPlanPage=()=>{
  const[saved,setSaved]=useState(false);
  return(
    <div className="pg">
      <EW>Provider Tool — Treatment Plan Documentation</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>📋 Treatment plan builder</h1>
      <p style={{fontSize:15,color:"var(--tx4)",marginBottom:20}}>Document treatment goals, interventions, and progress for each client. Plans are stored securely and can be exported to EHR systems.</p>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:22}}>
        <div>
          <Card sx={{marginBottom:18}}>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:16,paddingBottom:12,borderBottom:"1px solid var(--bdr-lt)"}}>👤 Client & presenting problem</h2>
            <label style={{display:"block",fontSize:13.5,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Client</label>
            <select style={{...iSt,marginBottom:12}} onFocus={iFoc} onBlur={iBlr}><option>Jordan T. — EC-2025-0493</option></select>
            <label style={{display:"block",fontSize:13.5,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Primary diagnosis (ICD-10)</label>
            <input defaultValue="F41.1 — Generalized Anxiety Disorder" style={{...iSt,marginBottom:12}} onFocus={iFoc} onBlur={iBlr}/>
            <label style={{display:"block",fontSize:13.5,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Presenting problem</label>
            <textarea defaultValue="Client presents with persistent worry, school avoidance on Mondays, sleep difficulty, and somatic complaints (stomach aches before school). Symptoms consistent with GAD. No active suicidal ideation (C-SSRS: 1/6)." style={{...iSt,minHeight:90,resize:"vertical"}} onFocus={iFoc} onBlur={iBlr}/>
          </Card>
          <Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14,paddingBottom:12,borderBottom:"1px solid var(--bdr-lt)"}}>🎯 Treatment goals</h2>
            {[
              {n:1,goal:"Reduce anxiety symptoms",metric:"GAD-7 score decrease from 12 to below 8 within 12 sessions",modality:"CBT",timeframe:"12 weeks"},
              {n:2,goal:"Eliminate school avoidance behavior",metric:"Full attendance for 4 consecutive weeks",modality:"Behavioral activation",timeframe:"8 weeks"},
              {n:3,goal:"Develop independent coping toolkit",metric:"Youth can identify and use 3+ coping strategies independently",modality:"Skills training",timeframe:"6 weeks"},
            ].map(g=>(
              <div key={g.n} style={{padding:"13px 15px",borderRadius:"var(--r-sm)",border:"1.5px solid var(--bdr)",marginBottom:10,background:"var(--card)"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:6}}>
                  <div style={{fontWeight:800,fontSize:14,color:"var(--teal)"}}>Goal {g.n}: {g.goal}</div>
                  <Badge v="blue" xs>{g.timeframe}</Badge>
                </div>
                <div style={{fontSize:13,color:"var(--tx4)",marginBottom:4}}>📊 Metric: {g.metric}</div>
                <div style={{fontSize:13,color:"var(--tx5)"}}>🧠 Modality: {g.modality}</div>
                <div style={{display:"flex",gap:8,marginTop:8}}>
                  <Bar pct={33} color="#0C7A6A" h={5}/>
                </div>
                <div style={{fontSize:11,color:"var(--tx5)",marginTop:3}}>33% progress · 3 of 12 sessions</div>
              </div>
            ))}
            <Btn v="ghost" full>+ Add treatment goal</Btn>
          </Card>
        </div>
        <div>
          <Card sx={{marginBottom:18}}>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14,paddingBottom:12,borderBottom:"1px solid var(--bdr-lt)"}}>🧠 Interventions & modalities</h2>
            {[
              {name:"Cognitive Behavioral Therapy (CBT)",desc:"Thought records, cognitive restructuring, behavioral experiments",freq:"Weekly",status:"Active"},
              {name:"Behavioral Activation",desc:"Activity scheduling, gradual exposure to school situations",freq:"Weekly",status:"Active"},
              {name:"Mindfulness-Based Skills",desc:"4-7-8 breathing, body scan, grounding exercises",freq:"Daily practice",status:"Active"},
              {name:"Parent Consultation",desc:"Monthly check-ins with Ms. Thompson to align home supports",freq:"Monthly",status:"Planned"},
            ].map(intervention=>(
              <div key={intervention.name} style={{padding:"11px 13px",borderRadius:"var(--r-sm)",border:"1px solid var(--bdr)",marginBottom:9}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:4}}>
                  <span style={{fontSize:13.5,fontWeight:700}}>{intervention.name}</span>
                  <Badge v={intervention.status==="Active"?"green":"blue"} xs>{intervention.status}</Badge>
                </div>
                <div style={{fontSize:12.5,color:"var(--tx4)",marginBottom:3}}>{intervention.desc}</div>
                <div style={{fontSize:12,color:"var(--tx5)"}}>Frequency: {intervention.freq}</div>
              </div>
            ))}
          </Card>
          <Card sx={{marginBottom:18}}>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14,paddingBottom:12,borderBottom:"1px solid var(--bdr-lt)"}}>📅 Plan details</h2>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
              <div><label style={{display:"block",fontSize:13.5,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Plan start date</label><input type="date" defaultValue="2025-05-08" style={iSt} onFocus={iFoc} onBlur={iBlr}/></div>
              <div><label style={{display:"block",fontSize:13.5,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Review date</label><input type="date" defaultValue="2025-08-08" style={iSt} onFocus={iFoc} onBlur={iBlr}/></div>
            </div>
            <label style={{display:"block",fontSize:13.5,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Session frequency</label>
            <select style={{...iSt,marginBottom:12}} onFocus={iFoc} onBlur={iBlr}><option>Weekly (60 min)</option><option>Bi-weekly (60 min)</option></select>
          </Card>
          <div style={{display:"flex",gap:9}}>
            <Btn v="pri" full onClick={()=>setSaved(true)}>💾 Save treatment plan</Btn>
            <Btn v="sec">Export to EHR</Btn>
          </div>
          {saved&&<div style={{marginTop:12}}><Alert type="success">Treatment plan saved. Shared with care coordinator Maria Lopez. Ready for EHR export.</Alert></div>}
        </div>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════
// K — SESSION NOTES
// ══════════════════════════════════════════════════════════
const SessionNotesPage=()=>{
  const[saved,setSaved]=useState(false);
  const[noteClient,setNoteClient]=useState("EC-2025-0493");
  const selectedRef=REFERRALS.find(r=>r.id===noteClient)||REFERRALS[2];
  const[startTime,setStartTime]=useState("15:30");
  const[endTime,setEndTime]=useState("16:30");
  const[format,setFormat]=useState("telehealth");
  const[cptCode,setCptCode]=useState("90837");
  const[telehealthModifier,setTelehealthModifier]=useState("95");
  const[placeOfService,setPlaceOfService]=useState("10");
  const[diagCode,setDiagCode]=useState("F41.1");
  const[units,setUnits]=useState("1");

  // Auto-calculate duration from start/end times
  const calcDuration=()=>{
    if(!startTime||!endTime)return "—";
    const[sh,sm]=startTime.split(":").map(Number);
    const[eh,em]=endTime.split(":").map(Number);
    const mins=(eh*60+em)-(sh*60+sm);
    if(mins<=0)return "—";
    return `${mins} min (${(mins/60).toFixed(2)} hrs)`;
  };

  const CPT_CODES=[
    {code:"90837",desc:"Psychotherapy, 60 min",time:"53–60 min",rate:"$134.94"},
    {code:"90834",desc:"Psychotherapy, 45 min",time:"38–52 min",rate:"$102.37"},
    {code:"90832",desc:"Psychotherapy, 30 min",time:"16–37 min",rate:"$72.03"},
    {code:"90847",desc:"Family therapy with patient",time:"50 min",rate:"$122.89"},
    {code:"90846",desc:"Family therapy without patient",time:"50 min",rate:"$106.20"},
    {code:"96130",desc:"Psychological testing, 60 min",time:"60 min",rate:"$95.14"},
    {code:"90791",desc:"Psychiatric diagnostic evaluation",time:"60 min",rate:"$162.11"},
    {code:"99213",desc:"Office visit, established, low",time:"15–29 min",rate:"$76.39"},
  ];

  const TELEHEALTH_MODIFIERS=[
    {code:"95",desc:"Synchronous telehealth — audio/video (GT equivalent)",pos:"10"},
    {code:"GT",desc:"Via interactive audio and video (legacy modifier)",pos:"02"},
    {code:"FQ",desc:"Telehealth using real-time audio-only",pos:"10"},
    {code:"93",desc:"Telehealth — audio-only (Medicaid specific)",pos:"10"},
  ];

  const POS_CODES=[
    {code:"10",desc:"Telehealth — patient in their home"},
    {code:"02",desc:"Telehealth — other than patient home"},
    {code:"11",desc:"Office"},
    {code:"99",desc:"Other / unlisted"},
    {code:"53",desc:"Community mental health center"},
    {code:"57",desc:"Non-residential substance abuse facility"},
  ];

  const noteTemplate=`SESSION DATE: May 22, 2025
SESSION #: 3
FORMAT: Telehealth (Zoom — HIPAA-compliant)
START TIME: 3:30 PM  |  END TIME: 4:30 PM  |  DURATION: 60 min

CPT CODE: 90837 (Psychotherapy, 60 min)
TELEHEALTH MODIFIER: 95 (Synchronous audio/video)
PLACE OF SERVICE: 10 (Patient home — telehealth)
ICD-10 DIAGNOSIS: F41.1 — Generalized Anxiety Disorder

SUBJECTIVE:
Client arrived on time via telehealth. Appeared calm with appropriate affect. Reported completing 4-7-8 breathing exercises 4/7 days this week. Mood self-rating: 7/10. Noted decreased school avoidance — attended all 5 school days this week for the first time since referral. No suicidal ideation reported.

OBJECTIVE:
Client engaged actively in session. Affect brighter than previous session. Demonstrated understanding of cognitive restructuring techniques when identifying and reframing anxious thoughts about Mondays. Eye contact appropriate via video. Speech rate and volume normal. No observable psychomotor agitation.

ASSESSMENT:
Client making meaningful progress toward GAD-7 and behavioral activation goals. GAD-7 score at intake was 12 (moderate); verbal report suggests improvement. School attendance goal exceeded expectation this week. Safety plan remains in effect. No concerns warranting change in level of care.

PLAN:
1. Continue weekly individual CBT — Session 4 focus on thought records
2. Introduce behavioral activation worksheet for Sunday evenings
3. Assign daily mood tracking homework using EPSE-Thrive platform
4. Parent consultation scheduled May 29 — update on school progress
5. Re-administer GAD-7 at Session 5 for formal progress measure

SAFETY:
C-SSRS re-administered: Score 1/6. Passive ideation category only — "sometimes wishes things were easier." No plan, intent, or preparatory behavior. Safety plan reviewed and remains in place. Emergency contacts confirmed active.

MEDICAID BILLING NOTE:
Service delivered via HIPAA-compliant telehealth platform. Patient consent for telehealth on file. Telehealth delivery documented per Alabama Medicaid telehealth policy (Admin Code 560-X-41).`;

  const selectedCPT=CPT_CODES.find(c=>c.code===cptCode)||CPT_CODES[0];
  const selectedMod=TELEHEALTH_MODIFIERS.find(m=>m.code===telehealthModifier)||TELEHEALTH_MODIFIERS[0];

  return(
    <div className="pg">
      <EW>Provider Tool — Session Documentation & Billing</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>📝 Session notes & billing</h1>
      <p style={{fontSize:15,color:"var(--tx4)",marginBottom:18}}>SOAP-format session notes with Medicaid and healthcare billing fields. Start/end time, CPT codes, telehealth modifiers, and place-of-service codes included for compliant billing documentation.</p>
      <Alert type="purple" style={{marginBottom:18}}>🔐 Session notes are encrypted. Visible only to the assigned provider and care coordinator. Not accessible to youth or parents without separate clinical authorization.</Alert>

      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:22}}>
        <div>
          {/* ── Session header ── */}
          <Card sx={{marginBottom:18}}>
            <h2 style={{fontSize:15,fontWeight:800,marginBottom:16,paddingBottom:12,borderBottom:"1px solid var(--bdr-lt)"}}>👤 Session header</h2>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,marginBottom:14}}>
              <div>
                <label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Client</label>
                <select style={iSt} onFocus={iFoc} onBlur={iBlr} onChange={e=>setNoteClient(e.target.value)}>
                  {REFERRALS.map(r=><option key={r.id} value={r.id}>{r.name} — {r.id}</option>)}
                </select>
              </div>
              <div><label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Session date</label><input type="date" defaultValue="2025-05-22" style={iSt} onFocus={iFoc} onBlur={iBlr}/></div>
              <div><label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Session #</label><input defaultValue="3" style={iSt} onFocus={iFoc} onBlur={iBlr}/></div>
            </div>
            {/* Population + veteran indicator */}
            {selectedRef&&(
              <div style={{display:"flex",gap:10,alignItems:"center",padding:"10px 14px",borderRadius:"var(--r-sm)",background:POPULATION_META[selectedRef.population]?.bg||"var(--bg2)",border:`1.5px solid ${POPULATION_META[selectedRef.population]?.border||"var(--bdr)"}`,marginBottom:14}}>
                <PopBadge pop={selectedRef.population} xs/>
                {selectedRef.veteran&&<Badge v="red" xs>🎖️ Veteran</Badge>}
                <span style={{fontSize:12.5,color:"var(--tx4)"}}>Age {selectedRef.age} · {selectedRef.concern}</span>
                {selectedRef.guardian&&<span style={{fontSize:12,color:"var(--tx5)"}}>Guardian: {selectedRef.guardian}</span>}
              </div>
            )}

            {/* ── TIME: start / end / duration ── */}
            <div style={{background:"#EDFAF6",borderRadius:"var(--r-sm)",padding:"14px 16px",marginBottom:14,border:"1.5px solid var(--teal-mid)"}}>
              <div style={{fontSize:12,fontWeight:800,textTransform:"uppercase",letterSpacing:".08em",color:"var(--teal)",marginBottom:10}}>⏱️ Session time — required for billing</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12}}>
                <div>
                  <label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Start time</label>
                  <input type="time" value={startTime} onChange={e=>setStartTime(e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/>
                </div>
                <div>
                  <label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>End time</label>
                  <input type="time" value={endTime} onChange={e=>setEndTime(e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/>
                </div>
                <div>
                  <label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Duration (auto)</label>
                  <div style={{...iSt,display:"flex",alignItems:"center",background:"#F0FAF8",fontWeight:800,color:"var(--teal)",justifyContent:"center",borderColor:"var(--teal-mid)"}}>{calcDuration()}</div>
                </div>
              </div>
            </div>

            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14}}>
              <div>
                <label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Service format</label>
                <select value={format} onChange={e=>setFormat(e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}>
                  <option value="telehealth">Telehealth — audio/video</option>
                  <option value="audio_only">Telehealth — audio-only</option>
                  <option value="in_person">In-person / office</option>
                  <option value="school">School-based</option>
                  <option value="community">Community-based</option>
                  <option value="crisis">Crisis intervention</option>
                </select>
              </div>
              <div>
                <label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Supervising provider (if applicable)</label>
                <input defaultValue="Dr. Marcus Williams, LPC — NPI: 1234567890" style={iSt} onFocus={iFoc} onBlur={iBlr}/>
              </div>
            </div>
          </Card>

          {/* ── Billing codes ── */}
          <Card sx={{marginBottom:18}}>
            <h2 style={{fontSize:15,fontWeight:800,marginBottom:4,paddingBottom:12,borderBottom:"1px solid var(--bdr-lt)"}}>💳 Billing & coding — Medicaid / healthcare</h2>
            <Alert type="info" style={{marginBottom:14}}>Alabama Medicaid requires CPT code, telehealth modifier (if applicable), place-of-service code, ICD-10 diagnosis, NPI, and start/end time for compliant billing. Verify current Alabama Medicaid telehealth policy (Admin Code 560-X-41).</Alert>

            {/* CPT */}
            <div style={{marginBottom:14}}>
              <label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:8}}>CPT procedure code</label>
              <div style={{display:"flex",flexDirection:"column",gap:7}}>
                {CPT_CODES.map(c=>(
                  <label key={c.code} onClick={()=>setCptCode(c.code)} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 13px",borderRadius:"var(--r-sm)",border:`2px solid ${cptCode===c.code?"var(--teal)":"var(--bdr)"}`,background:cptCode===c.code?"#EDFAF6":"var(--card)",cursor:"pointer",transition:"all .15s"}}>
                    <input type="radio" name="cpt" checked={cptCode===c.code} onChange={()=>setCptCode(c.code)} style={{accentColor:"var(--teal)",width:15,height:15}}/>
                    <div style={{display:"flex",alignItems:"center",gap:10,flex:1,flexWrap:"wrap"}}>
                      <span style={{fontSize:14,fontWeight:900,color:cptCode===c.code?"var(--teal)":"var(--tx2)",fontFamily:"monospace",background:cptCode===c.code?"#C9F5EC":"var(--bg2)",padding:"2px 8px",borderRadius:"var(--r-xs)"}}>{c.code}</span>
                      <span style={{fontSize:13.5,fontWeight:600,flex:1}}>{c.desc}</span>
                      <span style={{fontSize:12,color:"var(--tx5)"}}>{c.time}</span>
                      <Badge v={cptCode===c.code?"teal":"gray"} xs>AL Medicaid: {c.rate}</Badge>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Telehealth modifiers — only show if telehealth selected */}
            {(format==="telehealth"||format==="audio_only")&&(
              <div style={{marginBottom:14}}>
                <label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:8}}>Telehealth modifier</label>
                <div style={{display:"flex",flexDirection:"column",gap:7}}>
                  {TELEHEALTH_MODIFIERS.filter(m=>format==="audio_only"?m.code==="FQ"||m.code==="93":m.code==="95"||m.code==="GT").map(m=>(
                    <label key={m.code} onClick={()=>{setTelehealthModifier(m.code);setPlaceOfService(m.pos);}} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 13px",borderRadius:"var(--r-sm)",border:`2px solid ${telehealthModifier===m.code?"var(--blue)":"var(--bdr)"}`,background:telehealthModifier===m.code?"#EFF6FF":"var(--card)",cursor:"pointer",transition:"all .15s"}}>
                      <input type="radio" name="modifier" checked={telehealthModifier===m.code} onChange={()=>{setTelehealthModifier(m.code);setPlaceOfService(m.pos);}} style={{accentColor:"var(--blue)",width:15,height:15}}/>
                      <span style={{fontSize:14,fontWeight:900,color:telehealthModifier===m.code?"var(--blue)":"var(--tx2)",fontFamily:"monospace",background:telehealthModifier===m.code?"#DBEAFE":"var(--bg2)",padding:"2px 8px",borderRadius:"var(--r-xs)"}}>{m.code}</span>
                      <span style={{fontSize:13.5,flex:1}}>{m.desc}</span>
                      <Badge v="blue" xs>POS: {m.pos}</Badge>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Place of service + Diagnosis */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14}}>
              <div>
                <label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:8}}>Place of service (POS)</label>
                <select value={placeOfService} onChange={e=>setPlaceOfService(e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}>
                  {POS_CODES.map(p=><option key={p.code} value={p.code}>{p.code} — {p.desc}</option>)}
                </select>
              </div>
              <div>
                <label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:8}}>ICD-10 diagnosis code</label>
                <select value={diagCode} onChange={e=>setDiagCode(e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}>
                  <option value="F41.1">F41.1 — Generalized Anxiety Disorder</option>
                  <option value="F32.1">F32.1 — Major Depressive Disorder, moderate</option>
                  <option value="F43.10">F43.10 — PTSD, unspecified</option>
                  <option value="F40.10">F40.10 — Social anxiety disorder</option>
                  <option value="F41.0">F41.0 — Panic disorder</option>
                  <option value="F90.0">F90.0 — ADHD, predominantly inattentive</option>
                  <option value="F33.0">F33.0 — MDD, recurrent, mild</option>
                  <option value="Z71.1">Z71.1 — Mental health counseling</option>
                </select>
              </div>
            </div>

            {/* Additional billing fields */}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,marginBottom:14}}>
              <div>
                <label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Units</label>
                <input value={units} onChange={e=>setUnits(e.target.value)} defaultValue="1" style={iSt} onFocus={iFoc} onBlur={iBlr}/>
              </div>
              <div>
                <label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Rendering provider NPI</label>
                <input defaultValue="1234567890" style={iSt} onFocus={iFoc} onBlur={iBlr}/>
              </div>
              <div>
                <label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Insurance / payer</label>
                <select style={iSt} onFocus={iFoc} onBlur={iBlr}>
                  <option>Alabama Medicaid</option>
                  <option>ALL Kids</option>
                  <option>Blue Cross Blue Shield AL</option>
                  <option>Aetna</option>
                  <option>TRICARE (Veteran / Military)</option>
                  <option>VA Community Care</option>
                  <option>Self-pay / sliding scale</option>
                </select>
                {selectedRef?.veteran&&<div style={{fontSize:12,color:"#B91C1C",fontWeight:700,marginTop:4}}>🎖️ Veteran client — verify TRICARE or VA Community Care eligibility before billing Medicaid.</div>}
              </div>
            </div>

            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              <div>
                <label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Authorization number</label>
                <input defaultValue="AUTH-2025-884729" style={iSt} onFocus={iFoc} onBlur={iBlr}/>
              </div>
              <div>
                <label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Referral / prior auth source</label>
                <input defaultValue="EC-2025-0493 — E-Connect referral" style={iSt} onFocus={iFoc} onBlur={iBlr}/>
              </div>
            </div>
          </Card>

          {/* ── SOAP Note ── */}
          <Card>
            <h2 style={{fontSize:15,fontWeight:800,marginBottom:14}}>📋 SOAP note</h2>
            <textarea defaultValue={noteTemplate} style={{...iSt,minHeight:440,resize:"vertical",fontSize:13.5,fontFamily:"'Courier New',monospace",lineHeight:1.7}} onFocus={iFoc} onBlur={iBlr}/>
          </Card>
        </div>

        {/* ── Right panel ── */}
        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          {/* Billing summary */}
          <Card sx={{background:"#EDFAF6",border:"2px solid var(--teal-mid)"}}>
            <h2 style={{fontSize:15,fontWeight:800,marginBottom:14,color:"var(--teal-h)"}}>💳 Billing summary</h2>
            {[
              ["Date of service","May 22, 2025"],
              ["Start time",startTime||"—"],
              ["End time",endTime||"—"],
              ["Duration",calcDuration()],
              ["CPT code",`${cptCode} — ${selectedCPT.desc}`],
              ["Telehealth modifier",(format==="telehealth"||format==="audio_only")?`Mod. ${telehealthModifier}`:"N/A (in-person)"],
              ["Place of service",`POS ${placeOfService}`],
              ["ICD-10 diagnosis",diagCode],
              ["Units",units],
              ["AL Medicaid rate",selectedCPT.rate],
            ].map(([l,v])=>(
              <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:"1px solid var(--teal-lt)"}}>
                <span style={{fontSize:13,color:"var(--tx4)"}}>{l}</span>
                <span style={{fontSize:13,fontWeight:700,color:"var(--teal-h)",textAlign:"right",maxWidth:"55%"}}>{v}</span>
              </div>
            ))}
            <div style={{marginTop:12,padding:"10px 13px",borderRadius:"var(--r-sm)",background:"var(--teal-lt)",border:"1px solid var(--teal-mid)"}}>
              <div style={{fontSize:12,fontWeight:800,color:"var(--teal-p)",marginBottom:2}}>Claim line preview</div>
              <div style={{fontSize:12,fontFamily:"monospace",color:"var(--teal-h)",lineHeight:1.7}}>
                CPT: {cptCode}{(format==="telehealth"||format==="audio_only")?`-${telehealthModifier}`:""}<br/>
                POS: {placeOfService} | DX: {diagCode}<br/>
                Units: {units} | Rate: {selectedCPT.rate}
              </div>
            </div>
          </Card>

          {/* Quick checkboxes */}
          <Card>
            <h2 style={{fontSize:14,fontWeight:800,marginBottom:12}}>✅ Pre-submission checklist</h2>
            {[
              {l:"Start & end time documented",sub:"Required for time-based billing"},
              {l:"CPT code selected",sub:"Matches actual service delivered"},
              {l:"Telehealth modifier added",sub:"Required for all telehealth claims"},
              {l:"POS code correct",sub:"10 = patient home; 02 = other"},
              {l:"ICD-10 diagnosis confirmed",sub:"Must match current clinical record"},
              {l:"NPI number documented",sub:"Rendering and billing NPI"},
              {l:"Auth/prior approval on file",sub:"For Medicaid — verify before billing"},
              {l:"Safety screening completed",sub:"C-SSRS re-administered"},
              {l:"Treatment goals reviewed",sub:"Progress documented toward each goal"},
              {l:"Telehealth consent on file",sub:"Patient consented to video/audio service"},
              {l:"Next session scheduled",sub:"Date and format confirmed"},
            ].map((item,i)=>(
              <label key={i} style={{display:"flex",gap:10,alignItems:"flex-start",padding:"8px 0",borderBottom:"1px solid var(--bdr-lt)",cursor:"pointer"}}>
                <input type="checkbox" defaultChecked={i<6} style={{accentColor:"var(--teal)",width:15,height:15,marginTop:2}}/>
                <div><div style={{fontSize:13,fontWeight:600}}>{item.l}</div><div style={{fontSize:11.5,color:"var(--tx5)"}}>{item.sub}</div></div>
              </label>
            ))}
          </Card>

          {/* Previous sessions */}
          <Card>
            <h2 style={{fontSize:14,fontWeight:800,marginBottom:12}}>📚 Previous sessions</h2>
            {[
              {d:"May 15",n:"#2",cpt:"90837",time:"3:30–4:30 PM",s:"Progress on CBT"},
              {d:"May 8",n:"#1 (initial)",cpt:"90791",time:"2:00–3:00 PM",s:"Diagnostic eval + C-SSRS"},
            ].map(s=>(
              <div key={s.d} style={{padding:"10px 12px",borderRadius:"var(--r-sm)",border:"1px solid var(--bdr)",marginBottom:8,cursor:"pointer"}} onMouseEnter={e=>e.currentTarget.style.background="var(--bg2)"} onMouseLeave={e=>e.currentTarget.style.background="var(--card)"}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
                  <span style={{fontSize:13,fontWeight:700}}>{s.d} — Session {s.n}</span>
                  <Badge v="green" xs>Signed</Badge>
                </div>
                <div style={{fontSize:12,color:"var(--tx5)",marginBottom:2}}>CPT {s.cpt} · {s.time}</div>
                <div style={{fontSize:12.5,color:"var(--tx4)"}}>{s.s}</div>
              </div>
            ))}
          </Card>

          <div style={{display:"flex",gap:9,flexDirection:"column"}}>
            <Btn v="pri" full sz="lg" onClick={()=>setSaved(true)}>💾 Sign & save note</Btn>
            <Btn v="sec" full>📤 Submit to billing</Btn>
            <Btn v="sec" full>📋 Export to EHR / CMS-1500</Btn>
          </div>
          {saved&&<Alert type="success">Note signed by Dr. Marcus Williams, LPC — {new Date().toLocaleString()}. Added to immutable audit log. Ready for billing submission.</Alert>}
        </div>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════
// L — SCHOOL DISTRICT DASHBOARD
// ══════════════════════════════════════════════════════════
const SchoolDistrictPage=()=>(
  <div className="pg">
    <EW>School District Analytics — De-identified & Aggregated</EW>
    <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>🏫 School district dashboard</h1>
    <p style={{fontSize:15,color:"var(--tx4)",marginBottom:20}}>Aggregate referral data by school. No individual student data is visible. All metrics are de-identified per FERPA standards.</p>
    <Alert type="info" style={{marginBottom:22}}>Data shown is de-identified aggregate data only. Individual student records are never visible at this level.</Alert>

    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:24}}>
      <Stat value="12" label="Schools participating" accent="#0C7A6A" bg="#EDFAF6" icon="🏫"/>
      <Stat value="847" label="Referrals YTD" accent="#1D4ED8" bg="#EFF6FF" icon="📋"/>
      <Stat value="3.8 days" label="Avg. time to match" accent="#047857" bg="#ECFDF5" icon="⚡"/>
      <Stat value="91%" label="Consent rate" accent="#5B21B6" bg="#F5F3FF" up delta="↑ vs 84% last year" icon="✓"/>
    </div>

    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:20}}>
      <Card>
        <SH title="📊 Referrals by school" mb={16}/>
        {[{school:"Jefferson High School",n:142,pct:100,trend:"↑"},{school:"Parker HS",n:118,pct:83,trend:"→"},{school:"Vestavia Hills HS",n:97,pct:68,trend:"↑"},{school:"Birmingham City Schools",n:203,pct:100,trend:"↑"},{school:"Huntsville City Schools",n:156,pct:100,trend:"↓"},{school:"Hoover HS",n:84,pct:59,trend:"→"}].map(s=>(
          <div key={s.school} style={{marginBottom:13}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:14,marginBottom:5}}>
              <span style={{fontWeight:600}}>{s.school}</span>
              <span style={{fontWeight:800,color:"var(--teal)"}}>{s.n} referrals {s.trend}</span>
            </div>
            <Bar pct={s.pct} color="var(--teal)" h={8}/>
          </div>
        ))}
      </Card>
      <Card>
        <SH title="📈 Concern areas by school level" mb={16}/>
        {[{label:"Anxiety / Worry",pct:41,c:"#0C7A6A"},{label:"Depression / Mood",pct:22,c:"#1D4ED8"},{label:"Trauma / Adverse experiences",pct:18,c:"#92400E"},{label:"Behavioral / Conduct",pct:11,c:"#5B21B6"},{label:"Substance use concerns",pct:5,c:"#B91C1C"},{label:"Other / General wellness",pct:3,c:"#9CA3AF"}].map(c=>(
          <div key={c.label} style={{marginBottom:13}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:14,marginBottom:5}}>
              <span style={{fontWeight:500}}>{c.label}</span>
              <span style={{fontWeight:800,color:c.c}}>{c.pct}%</span>
            </div>
            <Bar pct={c.pct} color={c.c} h={7}/>
          </div>
        ))}
      </Card>
    </div>

    <Card>
      <SH title="👩‍🏫 Counselor activity" sub="Referral submissions by school counselor — anonymized" mb={16}/>
      <table style={{width:"100%",borderCollapse:"collapse"}}>
        <thead><tr>{["Counselor ID","School","Referrals submitted","Avg. response time","Consent rate","Last activity"].map(h=><TH key={h}>{h}</TH>)}</tr></thead>
        <tbody>
          {[{id:"SC-001",school:"Jefferson HS",refs:42,time:"0.8 days",consent:"98%",last:"Today"},{id:"SC-002",school:"Parker HS",refs:31,time:"1.1 days",consent:"95%",last:"May 20"},{id:"SC-003",school:"Vestavia Hills HS",refs:28,time:"1.4 days",consent:"90%",last:"May 19"},{id:"SC-004",school:"Birmingham City",refs:67,time:"0.6 days",consent:"96%",last:"Today"}].map((r,i)=>(
            <tr key={i} onMouseEnter={e=>e.currentTarget.style.background="var(--bg2)"} onMouseLeave={e=>e.currentTarget.style.background="var(--card)"}>
              <td style={{padding:"12px 13px",fontWeight:700,color:"var(--teal)"}}>{r.id}</td>
              <td style={{padding:"12px 13px",fontSize:14}}>{r.school}</td>
              <td style={{padding:"12px 13px"}}><Badge v="blue" xs>{r.refs}</Badge></td>
              <td style={{padding:"12px 13px",fontSize:13.5}}>{r.time}</td>
              <td style={{padding:"12px 13px"}}><Badge v="green" xs>{r.consent}</Badge></td>
              <td style={{padding:"12px 13px",fontSize:13,color:"var(--tx4)"}}>{r.last}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  </div>
);

// ══════════════════════════════════════════════════════════
// M — FUNDER / INVESTOR IMPACT REPORT
// ══════════════════════════════════════════════════════════
const ImpactReportPage=()=>(
  <div className="pg">
    <div style={{background:"#FFFBEB",border:"2px solid #FCD34D",borderRadius:"var(--r-sm)",padding:"13px 16px",marginBottom:20,display:"flex",gap:10,alignItems:"center"}}>
      <span style={{fontSize:18}}>🔒</span>
      <div style={{fontSize:14,color:"#78350F"}}><strong>Investor & Funder View Only:</strong> This Impact Report contains proprietary financial projections, market data, and the investment ask for EPSE-Thrive. In the full platform, this page is gated behind investor/funder authentication. Do not share this URL publicly.</div>
    </div>
    {/* Cover */}
    <div style={{background:"linear-gradient(135deg,#0C7A6A 0%,#1D4ED8 60%,#5B21B6 100%)",borderRadius:"var(--r-lg)",padding:"52px 54px 48px",marginBottom:28,position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",right:-30,top:-30,width:250,height:250,borderRadius:"50%",background:"rgba(255,255,255,.06)"}}/>
      <div style={{position:"relative",zIndex:2}}>
        <div style={{display:"inline-flex",alignItems:"center",gap:7,background:"rgba(255,255,255,.16)",border:"1.5px solid rgba(255,255,255,.28)",borderRadius:99,padding:"5px 15px",fontSize:11,fontWeight:800,textTransform:"uppercase",letterSpacing:".08em",color:"white",marginBottom:18}}>
          📊 Impact Report · May 2025 · Patent App. 63875629
        </div>
        <h1 style={{fontFamily:"'Lora',serif",fontSize:42,fontWeight:700,color:"white",marginBottom:16,lineHeight:1.12}}>EPSE-Thrive<br/><em style={{fontStyle:"italic",color:"#A7F3D0"}}>Transforming Youth Mental Health Access</em></h1>
        <p style={{fontSize:16,color:"rgba(255,255,255,.82)",maxWidth:520,marginBottom:28,lineHeight:1.7}}>EPSE Enterprises LLC is building the infrastructure layer for youth behavioral health coordination in Alabama — and scaling nationally. EPSE-Thrive is the platform that makes it possible.</p>
        <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:16}}>
          {[["4,280","Youth served YTD"],["3.2 days","Time to first contact"],["$0","Platform cost to families"],["18","Clinical modalities"],["94%","Family satisfaction"]].map(([n,l])=>(
            <div key={l} style={{textAlign:"center"}}>
              <div style={{fontSize:26,fontWeight:900,color:"white",lineHeight:1}}>{n}</div>
              <div style={{fontSize:11.5,color:"rgba(255,255,255,.65)",marginTop:4}}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* Problem / Solution */}
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:22}}>
      <Card sx={{background:"#FFF5F5",border:"1.5px solid #FCA5A5"}}>
        <h2 style={{fontSize:18,fontWeight:800,color:"#B91C1C",marginBottom:14}}>🚨 The Problem</h2>
        {["1 in 5 Alabama youth experience a mental health condition annually","Average wait time for care: 6–8 weeks. E-Connect: 3.2 days","School referrals lost in transit: 38% never reach a provider","Medicaid youth have 4x fewer options than privately insured","Rural Alabama: fewer than 1 provider per 5,000 youth","Fragmented systems: schools, providers, and families can't communicate"].map(p=>(
          <div key={p} style={{display:"flex",gap:9,marginBottom:8,alignItems:"flex-start"}}>
            <span style={{color:"#B91C1C",fontSize:14,flexShrink:0,marginTop:2}}>✗</span>
            <span style={{fontSize:13.5,color:"#374151"}}>{p}</span>
          </div>
        ))}
      </Card>
      <Card sx={{background:"#ECFDF5",border:"1.5px solid #6EE7B7"}}>
        <h2 style={{fontSize:18,fontWeight:800,color:"#047857",marginBottom:14}}>✅ Our Solution</h2>
        {["Consent-aware referral routing from school to matched provider","AI-assisted provider matching: specialty, insurance, availability","Integrated C-SSRS and trauma screening — in platform","18 evidence-based therapeutic modalities in youth journaling","SMART on FHIR: connects to Epic, Alabama OHR, ADMH","Family communication hub keeps everyone aligned and informed"].map(p=>(
          <div key={p} style={{display:"flex",gap:9,marginBottom:8,alignItems:"flex-start"}}>
            <span style={{color:"#047857",fontSize:14,flexShrink:0,marginTop:2}}>✓</span>
            <span style={{fontSize:13.5,color:"#374151"}}>{p}</span>
          </div>
        ))}
      </Card>
    </div>

    {/* KPIs */}
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:22}}>
      <Stat value="4,280" label="Youth served YTD" delta="↑ 34% vs last year" up icon="🌱" accent="#0C7A6A" bg="#EDFAF6"/>
      <Stat value="88%" label="Referrals matched" delta="↑ 12 pts since launch" up icon="✓" accent="#047857" bg="#ECFDF5"/>
      <Stat value="$0" label="Cost to families" icon="💚" accent="#1D4ED8" bg="#EFF6FF"/>
      <Stat value="127" label="Partner organizations" delta="↑ 23 this quarter" up icon="🤝" accent="#5B21B6" bg="#F5F3FF"/>
    </div>

    {/* Outcomes */}
    <Card sx={{marginBottom:22}}>
      <SH title="🎯 Outcome data — January–May 2025" sub="All data de-identified. HIPAA Safe Harbor standards applied." mb={18}/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20}}>
        {[
          {title:"Clinical outcomes",items:[["Completed initial session","79%","#0C7A6A"],["Engaged at 90 days","68%","#1D4ED8"],["Improved wellness score","74%","#047857"],["Safety plan completion","91%","#92400E"]]},
          {title:"Equity & access",items:[["Medicaid / ALL Kids served","61%","#0C7A6A"],["Rural zip codes reached","38%","#1D4ED8"],["First-gen help-seekers","44%","#047857"],["Uninsured / sliding scale","9%","#92400E"]]},
          {title:"Platform efficiency",items:[["Referrals matched < 5 days","88%","#0C7A6A"],["Consent obtained < 48 hrs","84%","#1D4ED8"],["Provider acceptance rate","91%","#047857"],["Crisis escalations handled","100%","#92400E"]]},
        ].map(col=>(
          <div key={col.title}>
            <div style={{fontSize:14,fontWeight:800,marginBottom:12,color:"var(--tx1)"}}>{col.title}</div>
            {col.items.map(([l,v,c])=>(
              <div key={l} style={{marginBottom:11}}>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:13.5,marginBottom:5}}><span>{l}</span><span style={{fontWeight:800,color:c}}>{v}</span></div>
                <Bar pct={parseInt(v)} color={c} h={7}/>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Card>

    {/* Market + Ask */}
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:22}}>
      <Card>
        <h2 style={{fontSize:17,fontWeight:800,marginBottom:14}}>📈 Market opportunity</h2>
        {[{label:"Alabama youth (10–21)",n:"820,000",sub:"Target population"},{"label":"Currently underserved",n:"~340,000",sub:"No access to care"},{"label":"National market (TAM)",n:"$4.2B",sub:"Youth behavioral health coordination"},{"label":"Southeast expansion (SAM)",n:"$680M",sub:"5-state near-term target"}].map(m=>(
          <div key={m.label} style={{padding:"11px 13px",borderRadius:"var(--r-sm)",background:"var(--bg2)",marginBottom:8,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div><div style={{fontSize:13.5,fontWeight:700}}>{m.label}</div><div style={{fontSize:12,color:"var(--tx5)"}}>{m.sub}</div></div>
            <div style={{fontSize:17,fontWeight:900,color:"var(--teal)"}}>{m.n}</div>
          </div>
        ))}
      </Card>
      <Card sx={{background:"#EDFAF6",border:"2px solid var(--teal-mid)"}}>
        <h2 style={{fontSize:17,fontWeight:800,marginBottom:14,color:"var(--teal-h)"}}>💼 Investment & grant ask</h2>
        <div style={{fontSize:32,fontWeight:900,color:"var(--teal)",marginBottom:4}}>$2.5M</div>
        <div style={{fontSize:14,color:"var(--tx4)",marginBottom:16}}>Seed round / Phase 2 grant funding</div>
        {[["$900K","Technology platform development & EHR integration"],["$600K","Clinical team expansion & training"],["$500K","Alabama market expansion (12 → 50 schools)"],["$400K","Operations, compliance & legal"],["$100K","Research & outcomes evaluation"]].map(([amt,use])=>(
          <div key={amt} style={{display:"flex",gap:10,marginBottom:9,alignItems:"flex-start"}}>
            <span style={{fontSize:13,fontWeight:800,color:"var(--teal-h)",flexShrink:0,minWidth:60}}>{amt}</span>
            <span style={{fontSize:13.5,color:"var(--tx3)"}}>{use}</span>
          </div>
        ))}
        <HR my={14}/>
        <div style={{fontSize:13,color:"var(--tx4)"}}>Patent Application No. <strong>63875629</strong> · Filing Date: 09/17/2025</div>
        <div style={{fontSize:13,color:"var(--tx4)"}}>Contact: <strong>feliciasoodeen@epse2021.org</strong></div>
        <div style={{fontSize:13,color:"var(--tx4)"}}>Website: <a href="https://www.epse2021.org" target="_blank" rel="noopener noreferrer" style={{color:"var(--teal)",fontWeight:700}}>epse2021.org</a></div>
      </Card>
    </div>

    <Alert type="purple">🔐 <strong>CONFIDENTIAL — PROTOTYPE</strong> · EPSE-Thrive is patent-pending (Application No. 63875629). This prototype contains proprietary information of EPSE Enterprises LLC. All data shown is fictional placeholder content. Not for distribution without written consent.</Alert>
  </div>
);

// ══════════════════════════════════════════════════════════
// REMAINING PAGES (abbreviated from original — kept intact)
// ══════════════════════════════════════════════════════════
const JournalPage=({currentUser})=>{
  const firstName=currentUser?.name?.split(" ")[0]||"there";
  const isVeteran=currentUser?.veteran||false;
  const pop=currentUser?.population||"MIDDLE_YOUTH";
  const[mood,setMood]=useState(null);
  const[entry,setEntry]=useState("");
  const[goal,setGoal]=useState("");
  const[saved,setSaved]=useState(false);
  const[tab,setTab]=useState("today"); // today | history | trends

  const moodOptions=[
    {v:5,e:"😄",label:"Amazing",color:"#059669",bg:"#D1FAE5"},
    {v:4,e:"😊",label:"Good",   color:"#00B8A9",bg:"#E8FAF9"},
    {v:3,e:"😐",label:"Okay",   color:"#F5B841",bg:"#FEF3C7"},
    {v:2,e:"😔",label:"Low",    color:"#DC6B1A",bg:"#FEF3C7"},
    {v:1,e:"😰",label:"Tough",  color:"#B91C1C",bg:"#FEE2E2"},
  ];

  const prompts = isVeteran ? [
    "What helped you feel grounded today?",
    "Who or what gave you strength this week?",
    "What is one thing you are proud of today?",
    "What would make tomorrow feel a little easier?",
  ] : (pop==="ADULT"||pop==="OLDER_YOUTH") ? [
    "How are you feeling right now, in your own words?",
    "What supported you most today?",
    "What do you want to focus on this week?",
    "What support would make tomorrow better?",
  ] : [
    "How are you feeling today? 💭",
    "What helped you today?",
    "What was something kind you did for yourself?",
    "What support would make tomorrow better?",
  ];

  const[promptIdx,setPromptIdx]=useState(0);

  const handleSave=()=>{
    if(!mood||!entry.trim()) return;
    setSaved(true);
    setTimeout(()=>setSaved(false), 3000);
    setEntry(""); setGoal(""); setMood(null);
  };

  const historyData=[
    {date:"Mon",mood:4,note:"Good session with care team"},
    {date:"Tue",mood:3,note:"Stressful day, used breathing"},
    {date:"Wed",mood:4,note:"Felt more settled"},
    {date:"Thu",mood:5,note:"Really good — connected with friend"},
    {date:"Fri",mood:3,note:"Tired but okay"},
    {date:"Sat",mood:4,note:"Relaxing day"},
    {date:"Sun",mood:4,note:"Feeling ready for the week"},
  ];

  const avgMood=(historyData.reduce((s,d)=>s+d.mood,0)/historyData.length).toFixed(1);

  return(
    <div className="pg">
      <EW>Wellness Journal · {pop.replace("_"," ")}</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>📓 Wellness Journal</h1>
      <p style={{fontSize:15,color:"var(--tx4)",marginBottom:20}}>A private space to check in with yourself, reflect, and track how you are feeling over time.</p>

      {/* Tab bar */}
      <div style={{display:"flex",gap:8,marginBottom:22}}>
        {[["today","✏️ Today's Entry"],["history","📅 Mood History"],["trends","📈 Patterns"]].map(([t,l])=>(
          <button key={t} onClick={()=>setTab(t)} style={{padding:"8px 18px",borderRadius:99,fontSize:14,fontWeight:700,border:`2px solid ${tab===t?"var(--teal)":"var(--bdr)"}`,background:tab===t?"var(--teal)":"var(--card)",color:tab===t?"white":"var(--tx3)",cursor:"pointer",fontFamily:"inherit",transition:"all .15s"}}>{l}</button>
        ))}
      </div>

      {/* TODAY TAB */}
      {tab==="today"&&(
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:20}}>
          <div>
            {saved&&<Alert type="success" style={{marginBottom:16}}>✓ Your entry has been saved. Great job checking in today!</Alert>}

            {/* Mood check-in */}
            <Card sx={{marginBottom:16}}>
              <h2 style={{fontSize:16,fontWeight:800,marginBottom:6}}>How are you feeling today?</h2>
              <p style={{fontSize:14,color:"var(--tx4)",marginBottom:16}}>Pick the mood that feels closest to where you are right now.</p>
              <div style={{display:"flex",gap:10,flexWrap:"wrap",marginBottom:8}}>
                {moodOptions.map(m=>(
                  <button key={m.v} onClick={()=>setMood(m.v)}
                    style={{display:"flex",flexDirection:"column",alignItems:"center",gap:5,padding:"12px 16px",borderRadius:"var(--r-sm)",border:`2px solid ${mood===m.v?m.color:"var(--bdr)"}`,background:mood===m.v?m.bg:"var(--card)",cursor:"pointer",fontFamily:"inherit",transition:"all .15s",minWidth:72}}>
                    <span style={{fontSize:26}}>{m.e}</span>
                    <span style={{fontSize:12,fontWeight:700,color:mood===m.v?m.color:"var(--tx4)"}}>{m.label}</span>
                  </button>
                ))}
              </div>
            </Card>

            {/* Journal entry */}
            <Card sx={{marginBottom:16}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                <h2 style={{fontSize:16,fontWeight:800}}>{prompts[promptIdx]}</h2>
                <button onClick={()=>setPromptIdx(i=>(i+1)%prompts.length)} style={{background:"var(--bg2)",border:"1px solid var(--bdr)",borderRadius:99,padding:"4px 12px",cursor:"pointer",fontSize:12,fontWeight:600,color:"var(--tx4)",fontFamily:"inherit"}}>New prompt</button>
              </div>
              <textarea value={entry} onChange={e=>setEntry(e.target.value)}
                placeholder="Write freely — this is just for you. There are no right answers."
                style={{...iSt,minHeight:120,resize:"vertical",lineHeight:1.7}} onFocus={iFoc} onBlur={iBlr}/>
              <div style={{fontSize:12,color:"var(--tx5)",marginTop:6}}>{entry.length} characters · Your entry is private</div>
            </Card>

            {/* Optional goal */}
            <Card sx={{marginBottom:16}}>
              <h2 style={{fontSize:16,fontWeight:800,marginBottom:8}}>What would make tomorrow better? <span style={{fontSize:13,fontWeight:400,color:"var(--tx5)"}}>(optional)</span></h2>
              <input value={goal} onChange={e=>setGoal(e.target.value)}
                placeholder={isVeteran?"e.g. Take a walk, connect with a friend, call my VA coordinator":"e.g. Get outside, reach out to someone I trust, try a breathing exercise"}
                style={iSt} onFocus={iFoc} onBlur={iBlr}/>
            </Card>

            <Btn v="pri" full sz="lg" disabled={!mood||!entry.trim()} onClick={handleSave}>
              {!mood?"Choose a mood to continue":!entry.trim()?"Add a journal entry to save":"✓ Save today's entry"}
            </Btn>
          </div>

          {/* Right sidebar */}
          <div>
            <Card sx={{marginBottom:16,background:"var(--teal-ltt)",border:"1.5px solid var(--teal-mid)"}}>
              <h2 style={{fontSize:15,fontWeight:800,marginBottom:12,color:"var(--teal-h)"}}>📊 This week</h2>
              <div style={{fontSize:32,fontWeight:900,color:"var(--teal)",marginBottom:4}}>{avgMood}</div>
              <div style={{fontSize:13,color:"var(--tx4)",marginBottom:14}}>Average mood · 7-day trend</div>
              <MoodChart data={MOOD_HISTORY.weekly} height={60}/>
            </Card>
            <Card sx={{marginBottom:16}}>
              <h2 style={{fontSize:15,fontWeight:800,marginBottom:10}}>🌟 Coping tools</h2>
              {[isVeteran?"Grounding (5-4-3-2-1)":"Box breathing","Mindful walk","Gratitude list",isVeteran?"Peer support call":"Journal reflection"].map(t=>(
                <div key={t} style={{padding:"8px 0",borderBottom:"1px solid var(--bdr-lt)",fontSize:14,color:"var(--tx3)",cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  {t}<span style={{color:"var(--teal)",fontSize:12,fontWeight:700}}>Try →</span>
                </div>
              ))}
            </Card>
            <Card>
              <h2 style={{fontSize:15,fontWeight:800,marginBottom:10}}>🔥 Streak</h2>
              <div style={{fontSize:36,fontWeight:900,color:"#F5B841",marginBottom:4}}>7</div>
              <div style={{fontSize:13,color:"var(--tx4)"}}>days checking in</div>
              <div style={{marginTop:10,fontSize:12.5,color:"var(--tx5)",lineHeight:1.6}}>Consistency matters. Every entry counts.</div>
            </Card>
          </div>
        </div>
      )}

      {/* HISTORY TAB */}
      {tab==="history"&&(
        <Card>
          <h2 style={{fontSize:16,fontWeight:800,marginBottom:16}}>📅 Recent mood history</h2>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {historyData.map((d,i)=>{
              const m=moodOptions.find(o=>o.v===d.mood)||moodOptions[2];
              return(
                <div key={i} style={{display:"flex",alignItems:"center",gap:14,padding:"12px 16px",borderRadius:"var(--r-sm)",background:m.bg,border:`1px solid ${m.color}25`}}>
                  <span style={{fontSize:24}}>{m.e}</span>
                  <div style={{flex:1}}>
                    <div style={{fontSize:14,fontWeight:700,color:m.color}}>{m.label} · {d.date}</div>
                    <div style={{fontSize:13,color:"var(--tx4)"}}>{d.note}</div>
                  </div>
                  <Bar pct={d.mood*20} color={m.color} h={6}/>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* TRENDS TAB */}
      {tab==="trends"&&(
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>
          <Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14}}>📈 30-day mood trend</h2>
            <MoodChart data={MOOD_HISTORY.monthly||MOOD_HISTORY.weekly} height={100}/>
            <HR my={14}/>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginTop:12}}>
              {[["Avg mood",avgMood+"/5"],["Best day","Thu"],["Check-ins","28"]].map(([l,v])=>(
                <div key={l} style={{textAlign:"center",padding:"10px",background:"var(--bg2)",borderRadius:"var(--r-sm)"}}>
                  <div style={{fontSize:18,fontWeight:900,color:"var(--teal)"}}>{v}</div>
                  <div style={{fontSize:11.5,color:"var(--tx5)"}}>{l}</div>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14}}>🌱 Patterns noticed</h2>
            {[
              {icon:"😊",text:"Your mood tends to be higher midweek",color:"#00B8A9"},
              {icon:"🌙",text:"Evening check-ins show more reflection",color:"#2F3E9E"},
              {icon:"🔥",text:"7-day streak — building great habits",color:"#F5B841"},
              {icon:"💬",text:"Journal entries are getting longer — great sign",color:"#047857"},
            ].map(({icon,text,color},i)=>(
              <div key={i} style={{display:"flex",gap:10,padding:"10px 0",borderBottom:"1px solid var(--bdr-lt)",alignItems:"flex-start"}}>
                <span style={{fontSize:18,flexShrink:0}}>{icon}</span>
                <span style={{fontSize:13.5,color:"var(--tx3)",lineHeight:1.5}}>{text}</span>
              </div>
            ))}
          </Card>
        </div>
      )}
    </div>
  );
};


const CSSRSPage=()=>{
  const[answers,setAnswers]=useState({});
  const[submitted,setSubmitted]=useState(false);
  const[confirmed,setConfirmed]=useState(false);
  const[checked1,setChecked1]=useState(false);
  const[checked2,setChecked2]=useState(false);
  const[checked3,setChecked3]=useState(false);
  const total=Object.values(answers).filter(Boolean).length;

  // Gate: show confirmation screen before allowing access to C-SSRS
  if(!confirmed) return(
    <div className="pg" style={{display:"flex",alignItems:"center",justifyContent:"center",minHeight:500}}>
      <Card sx={{maxWidth:560,padding:"48px 44px"}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{fontSize:52,marginBottom:14}}>🧪</div>
          <h1 style={{fontSize:24,fontWeight:900,marginBottom:10,color:"var(--tx1)"}}>Columbia Suicide Severity Rating Scale</h1>
          <p style={{fontSize:15,color:"var(--tx4)",lineHeight:1.7}}>This is a validated clinical screening tool. It must only be administered by a licensed mental health professional in a clinical context.</p>
        </div>
        <div style={{background:"#FFF5F5",border:"2px solid #FCA5A5",borderRadius:"var(--r)",padding:"18px 20px",marginBottom:24}}>
          <div style={{fontSize:14,fontWeight:800,color:"#B91C1C",marginBottom:12}}>🚨 Before proceeding, confirm all three:</div>
          {[
            {id:"c1",label:"I am a licensed mental health professional (LPC, LCSW, LMFT, MD, PhD, or supervised clinician)",set:setChecked1,val:checked1},
            {id:"c2",label:"I am administering this screening in a clinical context with a specific youth client present",set:setChecked2,val:checked2},
            {id:"c3",label:"I understand this tool does not replace clinical judgment and results must be documented in the client record",set:setChecked3,val:checked3},
          ].map(item=>(
            <label key={item.id} style={{display:"flex",alignItems:"flex-start",gap:12,marginBottom:12,cursor:"pointer"}}>
              <input type="checkbox" checked={item.val} onChange={e=>item.set(e.target.checked)} style={{accentColor:"#B91C1C",width:18,height:18,marginTop:2,flexShrink:0}}/>
              <span style={{fontSize:14,color:"#7F1D1D",fontWeight:600,lineHeight:1.55}}>{item.label}</span>
            </label>
          ))}
        </div>
        <div style={{background:"#EFF6FF",border:"1px solid #93C5FD",borderRadius:"var(--r-sm)",padding:"13px 16px",marginBottom:24}}>
          <div style={{fontSize:13.5,color:"#1E3A8A",lineHeight:1.6}}>
            <strong>Not a professional?</strong> If you are a youth or family member experiencing a crisis, please call or text <strong>988</strong> (Suicide & Crisis Lifeline) — free, private, and available 24/7. Do not use this screening tool on yourself.
          </div>
        </div>
        <Btn v="red" full sz="lg" disabled={!(checked1&&checked2&&checked3)} onClick={()=>setConfirmed(true)}>
          I confirm — proceed to C-SSRS screening →
        </Btn>
        {!(checked1&&checked2&&checked3)&&<p style={{fontSize:12.5,color:"var(--tx5)",textAlign:"center",marginTop:10}}>All three boxes must be checked to proceed.</p>}
      </Card>
    </div>
  );
  const riskLevel=total>=5?"Imminent Risk":total>=3?"High Risk":total>=1?"Elevated Risk":"Low / Baseline";
  if(submitted)return(
    <div className="pg" style={{display:"flex",alignItems:"center",justifyContent:"center",minHeight:440}}>
      <Card sx={{maxWidth:540,textAlign:"center",padding:"48px 44px"}}>
        <div style={{fontSize:50,marginBottom:18}}>{total>=3?"🚨":"📋"}</div>
        <h2 style={{fontSize:24,fontWeight:900,marginBottom:10}}>C-SSRS Complete</h2>
        <div style={{marginBottom:16}}><Badge v={total>=3?"red":total>=1?"amber":"green"}>Score: {total}/6 — {riskLevel}</Badge></div>
        {total>=3&&<Alert type="danger"><strong>High risk.</strong> Immediate clinical review required. Do not leave youth alone. Contact 988 or 911 if needed.</Alert>}
        {total>0&&total<3&&<Alert type="warning"><strong>Elevated indicators.</strong> Licensed clinician follow-up within 24–48 hours.</Alert>}
        {total===0&&<Alert type="success"><strong>No current ideation reported.</strong> Continue routine monitoring.</Alert>}
        <div style={{height:18}}/><div style={{display:"flex",gap:9,justifyContent:"center"}}><Btn v="pri" onClick={()=>{setAnswers({});setSubmitted(false);}}>Screen again</Btn><Btn v="sec">Export to EHR</Btn></div>
      </Card>
    </div>
  );
  return(
    <div className="pg">
      <EW>Clinical Screening — Licensed Professionals Only</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>🧪 Columbia Suicide Severity Rating Scale (C-SSRS)</h1>
      <Alert type="danger" style={{marginBottom:18}}><strong>Licensed professional use only.</strong> If a youth is in crisis: <strong>988</strong> or <strong>911</strong>.</Alert>
      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:22}}>
        <Card>
          {CSSRS_QUESTIONS.map(q=>(
            <div key={q.id} style={{padding:"15px 17px",borderRadius:"var(--r)",border:`2px solid ${answers[q.id]?"#B91C1C":"var(--bdr)"}`,background:answers[q.id]?"#FFF5F5":"var(--card)",marginBottom:11,transition:"all .15s"}}>
              <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:14}}>
                <div style={{flex:1}}>
                  <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:5}}><Badge v={q.severity>=5?"red":q.severity>=3?"amber":"gray"} xs>Severity {q.severity}</Badge><span style={{fontSize:12,color:"var(--tx5)"}}>{q.label}</span></div>
                  <p style={{fontSize:14.5,color:"var(--tx2)",lineHeight:1.5}}>{q.text}</p>
                </div>
                <div style={{display:"flex",gap:8,flexShrink:0}}>
                  <button onClick={()=>setAnswers(a=>({...a,[q.id]:true}))} style={{padding:"8px 16px",borderRadius:"var(--r-sm)",border:`2px solid ${answers[q.id]===true?"#B91C1C":"var(--bdr)"}`,background:answers[q.id]===true?"#B91C1C":"var(--card)",color:answers[q.id]===true?"white":"var(--tx2)",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",minWidth:48}}>Yes</button>
                  <button onClick={()=>setAnswers(a=>({...a,[q.id]:false}))} style={{padding:"8px 16px",borderRadius:"var(--r-sm)",border:`2px solid ${answers[q.id]===false?"var(--green)":"var(--bdr)"}`,background:answers[q.id]===false?"var(--green)":"var(--card)",color:answers[q.id]===false?"white":"var(--tx2)",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",minWidth:48}}>No</button>
                </div>
              </div>
            </div>
          ))}
        </Card>
        <Card sx={{position:"sticky",top:16,alignSelf:"flex-start"}}>
          <h2 style={{fontSize:16,fontWeight:800,marginBottom:14}}>📊 Live score</h2>
          <div style={{textAlign:"center",padding:"16px 0",marginBottom:14}}>
            <div style={{fontSize:52,fontWeight:900,color:total>=3?"#B91C1C":total>=1?"#92400E":"#047857",lineHeight:1}}>{total}</div>
            <div style={{fontSize:13,color:"var(--tx5)"}}>out of 6</div>
          </div>
          <Badge v={total>=3?"red":total>=1?"amber":"green"}>{riskLevel}</Badge>
          <HR my={14}/>
          <Btn v={total>=3?"red":"pri"} full onClick={()=>{if(Object.keys(answers).length<6)return alert("Please answer all 6 questions.");setSubmitted(true);}}>Submit screening →</Btn>
        </Card>
      </div>
    </div>
  );
};

const TraumaPage=()=>{
  const[answers,setAnswers]=useState({});
  const[submitted,setSubmitted]=useState(false);
  const[confirmedT,setConfirmedT]=useState(false);
  const[tc1,setTc1]=useState(false);
  const[tc2,setTc2]=useState(false);
  const score=Object.values(answers).filter(Boolean).length;

  if(!confirmedT) return(
    <div className="pg" style={{display:"flex",alignItems:"center",justifyContent:"center",minHeight:500}}>
      <Card sx={{maxWidth:560,padding:"48px 44px"}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{fontSize:52,marginBottom:14}}>🔬</div>
          <h1 style={{fontSize:24,fontWeight:900,marginBottom:10}}>Trauma Screening Tool</h1>
          <p style={{fontSize:15,color:"var(--tx4)",lineHeight:1.7}}>This standardized trauma screening must only be administered by a licensed mental health professional in a clinical setting.</p>
        </div>
        <div style={{background:"#FFFBEB",border:"2px solid #FCD34D",borderRadius:"var(--r)",padding:"18px 20px",marginBottom:24}}>
          <div style={{fontSize:14,fontWeight:800,color:"#92400E",marginBottom:12}}>⚠️ Confirm before proceeding:</div>
          {[
            {id:"tc1",label:"I am a licensed mental health professional administering this in a clinical context",set:setTc1,val:tc1},
            {id:"tc2",label:"I understand trauma screening results require clinical follow-up and must not be used for self-diagnosis",set:setTc2,val:tc2},
          ].map(item=>(
            <label key={item.id} style={{display:"flex",alignItems:"flex-start",gap:12,marginBottom:12,cursor:"pointer"}}>
              <input type="checkbox" checked={item.val} onChange={e=>item.set(e.target.checked)} style={{accentColor:"#92400E",width:18,height:18,marginTop:2,flexShrink:0}}/>
              <span style={{fontSize:14,color:"#78350F",fontWeight:600,lineHeight:1.55}}>{item.label}</span>
            </label>
          ))}
        </div>
        <div style={{background:"#EFF6FF",border:"1px solid #93C5FD",borderRadius:"var(--r-sm)",padding:"13px 16px",marginBottom:24}}>
          <div style={{fontSize:13.5,color:"#1E3A8A",lineHeight:1.6}}>If you are a youth or family member who has experienced trauma, please speak with a licensed counselor or call <strong>988</strong> for support.</div>
        </div>
        <Btn v="amber" full sz="lg" disabled={!(tc1&&tc2)} onClick={()=>setConfirmedT(true)}>
          I confirm — proceed to trauma screening →
        </Btn>
        {!(tc1&&tc2)&&<p style={{fontSize:12.5,color:"var(--tx5)",textAlign:"center",marginTop:10}}>Both boxes must be checked to proceed.</p>}
      </Card>
    </div>
  );
  if(submitted)return(
    <div className="pg" style={{display:"flex",alignItems:"center",justifyContent:"center",minHeight:440}}>
      <Card sx={{maxWidth:520,textAlign:"center",padding:"48px 44px"}}>
        <div style={{fontSize:50,marginBottom:18}}>🔬</div>
        <h2 style={{fontSize:24,fontWeight:900,marginBottom:10}}>Trauma Screening Complete</h2>
        <div style={{marginBottom:16}}><Badge v={score>=4?"red":score>=2?"amber":"green"}>Score: {score}/6</Badge></div>
        {score>=4&&<Alert type="danger"><strong>Significant trauma indicators.</strong> Trauma-focused therapy strongly recommended.</Alert>}
        {score>=2&&score<4&&<Alert type="warning"><strong>Moderate indicators.</strong> Trauma-informed care approach recommended.</Alert>}
        {score<2&&<Alert type="success"><strong>Minimal indicators.</strong> Continue trauma-informed monitoring.</Alert>}
        <div style={{height:18}}/><div style={{display:"flex",gap:9,justifyContent:"center"}}><Btn v="pri" onClick={()=>{setAnswers({});setSubmitted(false);}}>Screen again</Btn><Btn v="sec">Export to EHR</Btn></div>
      </Card>
    </div>
  );
  return(
    <div className="pg">
      <EW>Clinical Screening — Licensed Professionals Only</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>🔬 Trauma Screening</h1>
      <Alert type="danger" style={{marginBottom:18}}><strong>Licensed professional use only.</strong></Alert>
      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:22}}>
        <Card>
          {TRAUMA_QUESTIONS.map(q=>(
            <div key={q.id} style={{padding:"15px 17px",borderRadius:"var(--r)",border:`2px solid ${answers[q.id]?"var(--amber)":"var(--bdr)"}`,background:answers[q.id]?"#FFFBEB":"var(--card)",marginBottom:11}}>
              <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:14}}>
                <div style={{flex:1}}><div style={{fontSize:11,fontWeight:800,color:"var(--amber)",textTransform:"uppercase",marginBottom:5}}>{q.domain}</div><p style={{fontSize:14.5,color:"var(--tx2)",lineHeight:1.5}}>{q.text}</p></div>
                <div style={{display:"flex",gap:8,flexShrink:0}}>
                  <button onClick={()=>setAnswers(a=>({...a,[q.id]:true}))} style={{padding:"8px 16px",borderRadius:"var(--r-sm)",border:`2px solid ${answers[q.id]===true?"var(--amber)":"var(--bdr)"}`,background:answers[q.id]===true?"var(--amber)":"var(--card)",color:answers[q.id]===true?"white":"var(--tx2)",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",minWidth:48}}>Yes</button>
                  <button onClick={()=>setAnswers(a=>({...a,[q.id]:false}))} style={{padding:"8px 16px",borderRadius:"var(--r-sm)",border:`2px solid ${answers[q.id]===false?"var(--green)":"var(--bdr)"}`,background:answers[q.id]===false?"var(--green)":"var(--card)",color:answers[q.id]===false?"white":"var(--tx2)",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",minWidth:48}}>No</button>
                </div>
              </div>
            </div>
          ))}
          <Btn v="amber" full onClick={()=>{if(Object.keys(answers).length<6)return alert("Please answer all questions.");setSubmitted(true);}}>Submit trauma screening →</Btn>
        </Card>
        <Card sx={{position:"sticky",top:16,alignSelf:"flex-start"}}>
          <h2 style={{fontSize:15,fontWeight:800,marginBottom:14}}>📊 Score: {score}/6</h2>
          <Bar pct={(score/6)*100} color="var(--amber)" h={10}/>
        </Card>
      </div>
    </div>
  );
};

const EHRPage=()=>{
  const[matchStatus,setMatchStatus]=useState({});const[running,setRunning]=useState(false);const[complete,setComplete]=useState(false);
  const runMatch=()=>{setRunning(true);let i=0;const interval=setInterval(()=>{if(i>=EHR_CRITERIA.length){clearInterval(interval);setRunning(false);setComplete(true);return;}const c=EHR_CRITERIA[i];setMatchStatus(s=>({...s,[c.id]:{status:Math.random()>.25?"matched":"partial",score:Math.floor(70+Math.random()*30)}}));i++;},120);};
  const matched=Object.values(matchStatus).filter(m=>m.status==="matched").length;
  return(
    <div className="pg">
      <EW>EHR Integration — 21-Criteria FHIR Matching</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>🏥 EHR Matching — 21 Criteria</h1>
      <Alert type="info" style={{marginBottom:18}}><strong>FHIR Standards:</strong> HL7 FHIR R4 · SMART on FHIR OAuth 2.0 · US Core IG · Epic on FHIR · Alabama OHR (InterSystems HealthShare)</Alert>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:22}}>
        <div>
          <Card sx={{marginBottom:18}}>
            <h2 style={{fontSize:15,fontWeight:800,marginBottom:14}}>👤 Demo patient</h2>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
              {[["First name","Jordan"],["Last name","Thompson"],["Date of birth","2010-04-15"],["Medicaid ID","AL-2024-88732"]].map(([l,v])=>(
                <div key={l}><label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx4)",marginBottom:4}}>{l}</label><input defaultValue={v} style={{...iSt,fontSize:13,padding:"9px 11px",minHeight:38}} onFocus={iFoc} onBlur={iBlr}/></div>
              ))}
            </div>
            <Btn v="blue" full onClick={runMatch} disabled={running}>{running?"Running match…":"🔍 Run 21-criteria EHR match"}</Btn>
          </Card>
          <Card>
            <h2 style={{fontSize:15,fontWeight:800,marginBottom:14}}>🔌 Connected EHR systems</h2>
            {[{name:"Epic via SMART on FHIR",status:"Sandbox ready",c:"#1D4ED8"},{name:"Alabama One Health Record (OHR)",status:"Onboarding required",c:"#047857"},{name:"ADMH Partner Network",status:"Via OHR aggregation",c:"#5B21B6"},{name:"Azure Health Data Services",status:"Configured",c:"#0C7A6A"},{name:"Google Cloud Healthcare API",status:"Configured",c:"#0C7A6A"}].map(s=>(
              <div key={s.name} style={{display:"flex",gap:10,alignItems:"center",padding:"10px 12px",borderRadius:"var(--r-sm)",border:"1px solid var(--bdr)",marginBottom:8}}>
                <div style={{width:8,height:8,borderRadius:"50%",background:s.c,flexShrink:0}}/>
                <div style={{flex:1}}><div style={{fontSize:13.5,fontWeight:700,color:s.c}}>{s.name}</div></div>
                <Badge v="gray" xs>{s.status}</Badge>
              </div>
            ))}
          </Card>
        </div>
        <Card>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <h2 style={{fontSize:15,fontWeight:800}}>📋 21 Matching criteria</h2>
            {complete&&<Badge v={matched>=18?"green":matched>=12?"amber":"red"}>{matched}/21</Badge>}
          </div>
          {complete&&<><Bar pct={(matched/21)*100} color={matched>=18?"var(--green)":"var(--amber)"} h={10}/><div style={{fontSize:12,color:"var(--tx5)",marginTop:5,marginBottom:14}}>{matched}/21 matched · {Math.round((matched/21)*100)}% confidence</div></>}
          <div style={{maxHeight:460,overflowY:"auto"}}>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead><tr>{["#","Criteria","FHIR Resource","Status"].map(h=><TH key={h}>{h}</TH>)}</tr></thead>
              <tbody>
                {EHR_CRITERIA.map(c=>{const s=matchStatus[c.id];return(
                  <tr key={c.id} onMouseEnter={e=>e.currentTarget.style.background="var(--bg2)"} onMouseLeave={e=>e.currentTarget.style.background="var(--card)"}>
                    <td style={{padding:"8px 13px",fontWeight:800,color:"var(--teal)",fontSize:13}}>{c.id}</td>
                    <td style={{padding:"8px 13px"}}>
                      <div style={{fontSize:13,fontWeight:700}}>{c.label}</div>
                      {c.required&&<Badge v="red" xs>Required</Badge>}
                    </td>
                    <td style={{padding:"8px 13px",fontSize:11.5,color:"var(--tx5)",fontFamily:"monospace"}}>{c.fhir}</td>
                    <td style={{padding:"8px 13px"}}>
                      {!s
                        ? (running ? <span style={{fontSize:12,color:"var(--tx5)"}}>⏳</span> : <span style={{fontSize:12,color:"var(--tx5)"}}>—</span>)
                        : <Badge v={s.status==="matched"?"green":"amber"} xs>{s.status==="matched"?`✓ ${s.score}%`:`≈ ${s.score}%`}</Badge>
                      }
                    </td>
                  </tr>
                );})}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

const ParentDash=({nav})=>{
  const[guardianConsent,setGuardianConsent]=useState(false);
  const[consent,setConsent]=useState({share:true,telehealth:true,medication:false});
  const[submitted,setSubmitted]=useState(false);
  const[tab,setTab]=useState("home"); // home | referral | consent | resources

  return(
    <div className="pg">
      <EW>Family Portal · EPSE-Thrive</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>🏡 Family Portal</h1>
      <p style={{fontSize:15,color:"var(--tx4)",marginBottom:20}}>Support your family's care journey — track referrals, manage consent, access resources, and stay connected with the care team.</p>

      {/* Tabs */}
      <div style={{display:"flex",gap:8,marginBottom:22}}>
        {[["home","🏠 Overview"],["referral","📋 Support Request"],["consent","🔐 Consent"],["resources","🌐 Resources"]].map(([t,l])=>(
          <button key={t} onClick={()=>setTab(t)} style={{padding:"8px 18px",borderRadius:99,fontSize:14,fontWeight:700,border:`2px solid ${tab===t?"var(--teal)":"var(--bdr)"}`,background:tab===t?"var(--teal)":"var(--card)",color:tab===t?"white":"var(--tx3)",cursor:"pointer",fontFamily:"inherit"}}>
            {l}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab==="home"&&(
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:20}}>
          <div>
            {/* Referral status */}
            <Card sx={{marginBottom:16}}>
              <h2 style={{fontSize:16,fontWeight:800,marginBottom:14}}>📡 Referral status</h2>
              <div style={{display:"flex",gap:0,marginBottom:16,borderRadius:"var(--r-sm)",overflow:"hidden",border:"1px solid var(--bdr)"}}>
                {[["Submitted","✓",true],["Triaged","✓",true],["Matched","✓",true],["Scheduled","…",false],["Active care","",false]].map(([l,check,done],i,a)=>(
                  <div key={l} style={{flex:1,padding:"12px 8px",textAlign:"center",background:done?"var(--teal)":i===3?"var(--amber-lt)":"var(--bg2)",borderRight:i<a.length-1?"1px solid var(--bdr)":"none"}}>
                    <div style={{fontSize:18,marginBottom:2}}>{check||"○"}</div>
                    <div style={{fontSize:11.5,fontWeight:700,color:done?"white":i===3?"var(--amber-tx)":"var(--tx5)"}}>{l}</div>
                  </div>
                ))}
              </div>
              <Alert type="info">Your child has been matched with <strong>Fictional Provider — Dr. Marcus Williams</strong>. Scheduling is in progress — you will receive a message within 2 business days.</Alert>
            </Card>

            {/* Upcoming appointment */}
            <Card sx={{marginBottom:16}}>
              <h2 style={{fontSize:16,fontWeight:800,marginBottom:14}}>📅 Upcoming appointments</h2>
              <div style={{padding:"16px",borderRadius:"var(--r-sm)",background:"var(--teal-ltt)",border:"1.5px solid var(--teal-mid)"}}>
                <div style={{fontSize:18,fontWeight:900,marginBottom:4}}>Thursday, May 22 — 3:30 PM</div>
                <div style={{fontSize:14,color:"var(--teal-h)",marginBottom:12}}>Fictional Provider — Dr. Marcus Williams · Telehealth · 60 min</div>
                <div style={{display:"flex",gap:8}}>
                  <Btn v="pri" sz="sm" onClick={()=>nav("telehealth")}>Join session</Btn>
                  <Btn v="sec" sz="sm">Reschedule</Btn>
                </div>
              </div>
            </Card>

            {/* Secure messages */}
            <Card>
              <h2 style={{fontSize:16,fontWeight:800,marginBottom:14}}>💬 Secure messages</h2>
              <Alert type="info" style={{marginBottom:12}}>New message from <strong>Care Coordinator</strong> — your child's referral has been updated.</Alert>
              <Btn v="sec" full onClick={()=>nav("messages")}>Open messages →</Btn>
            </Card>
          </div>

          <div>
            <Card sx={{marginBottom:16,background:"var(--indigo-lt)",border:"1.5px solid var(--indigo)"}}>
              <h2 style={{fontSize:15,fontWeight:800,marginBottom:10,color:"var(--indigo)"}}>🔐 Consent overview</h2>
              {[["Information sharing","Active"],["Telehealth sessions","Active"],["Medication discussion","Not authorized"]].map(([l,v])=>(
                <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:"1px solid var(--bdr-lt)"}}>
                  <span style={{fontSize:13}}>{l}</span>
                  <Badge v={v==="Active"?"green":"amber"} xs>{v}</Badge>
                </div>
              ))}
              <div style={{marginTop:12}}><Btn v="sec" full sz="sm" onClick={()=>setTab("consent")}>Manage consent →</Btn></div>
            </Card>
            <Card>
              <h2 style={{fontSize:15,fontWeight:800,marginBottom:10}}>🆘 Support</h2>
              <p style={{fontSize:13.5,color:"var(--tx4)",marginBottom:12,lineHeight:1.6}}>Questions about your child's care? Your care coordinator is available.</p>
              <Btn v="pri" full sz="sm" onClick={()=>nav("messages")}>Contact care team</Btn>
              <div style={{marginTop:10,padding:"10px 12px",borderRadius:"var(--r-sm)",background:"#FEE2E2",border:"1px solid #FCA5A5"}}>
                <div style={{fontSize:13,fontWeight:800,color:"#7F1D1D"}}>Crisis support</div>
                <div style={{fontSize:12,color:"#7F1D1D"}}>Call or text <strong>988</strong> anytime</div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* SUPPORT REQUEST */}
      {tab==="referral"&&(
        <div style={{maxWidth:640}}>
          <Card>
            <h2 style={{fontSize:17,fontWeight:800,marginBottom:20}}>📋 Submit a support request</h2>
            {[["Child name or initials","text","e.g. J.T."],["School / grade","text","e.g. Parker HS, 10th grade"],["Primary concern","textarea","Describe what support your child needs..."],["How long has this been a concern?","text","e.g. Several weeks"],["Previous mental health services?","select",""]].map(([l,type,ph])=>(
              <div key={l} style={{marginBottom:16}}>
                <label style={{display:"block",fontSize:14,fontWeight:700,color:"var(--tx3)",marginBottom:6}}>{l}</label>
                {type==="textarea"
                  ?<textarea placeholder={ph} style={{...iSt,minHeight:80,resize:"vertical"}} onFocus={iFoc} onBlur={iBlr}/>
                  :type==="select"
                  ?<select style={iSt} onFocus={iFoc} onBlur={iBlr}><option>No previous services</option><option>Yes — previous counseling</option><option>Yes — previous medication</option><option>Unsure</option></select>
                  :<input placeholder={ph} style={iSt} onFocus={iFoc} onBlur={iBlr}/>
                }
              </div>
            ))}
            <div style={{padding:"13px 15px",borderRadius:"var(--r-sm)",background:"#EDFAF6",border:"1.5px solid var(--teal-mid)",marginBottom:14}}>
              <label style={{display:"flex",alignItems:"flex-start",gap:11,cursor:"pointer"}}>
                <input type="checkbox" checked={guardianConsent} onChange={e=>setGuardianConsent(e.target.checked)} style={{accentColor:"var(--teal)",width:18,height:18,marginTop:2}}/>
                <div>
                  <div style={{fontSize:14,fontWeight:800}}>Guardian consent — required for clients under 18</div>
                  <div style={{fontSize:12.5,color:"var(--tx4)"}}>I am the parent or legal guardian and consent to referral for mental health support services and information sharing with the care coordination team.</div>
                </div>
              </label>
            </div>
            {!submitted
              ?<Btn v="pri" full sz="lg" disabled={!guardianConsent} onClick={()=>setSubmitted(true)}>Submit support request →</Btn>
              :<Alert type="success"><strong>Submitted!</strong> Reference EC-2025-0500. A care coordinator will contact you within 1 business day.</Alert>
            }
            {!guardianConsent&&!submitted&&<p style={{fontSize:12.5,color:"var(--tx5)",textAlign:"center",marginTop:8}}>Guardian consent is required to submit a support request for a minor.</p>}
          </Card>
        </div>
      )}

      {/* CONSENT */}
      {tab==="consent"&&(
        <div style={{maxWidth:640}}>
          <Card>
            <h2 style={{fontSize:17,fontWeight:800,marginBottom:6}}>🔐 Consent management</h2>
            <p style={{fontSize:14,color:"var(--tx4)",marginBottom:20}}>You control what information is shared and with whom. Update these settings at any time.</p>
            {[
              {k:"share",label:"Information sharing",sub:"Allow care team to coordinate with school counselor and primary provider"},
              {k:"telehealth",label:"Telehealth sessions",sub:"Authorize telehealth video sessions with assigned provider"},
              {k:"medication",label:"Medication discussion",sub:"Allow provider to discuss medication options if clinically appropriate"},
            ].map(({k,label,sub})=>(
              <div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",padding:"16px 0",borderBottom:"1px solid var(--bdr-lt)"}}>
                <div style={{flex:1,paddingRight:20}}>
                  <div style={{fontSize:15,fontWeight:700,marginBottom:3}}>{label}</div>
                  <div style={{fontSize:13,color:"var(--tx4)"}}>{sub}</div>
                </div>
                <Toggle on={consent[k]} onChange={v=>setConsent(p=>({...p,[k]:v}))}/>
              </div>
            ))}
            <div style={{marginTop:16}}><Alert type="mint">All consent records are stored securely and cannot be modified retroactively. Changes take effect immediately.</Alert></div>
          </Card>
        </div>
      )}

      {/* RESOURCES */}
      {tab==="resources"&&(
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
          {[
            {icon:"📚",title:"Family guide to behavioral health",sub:"Understanding the referral process and what to expect",color:"#2F3E9E",bg:"#ECEEFF"},
            {icon:"💬",title:"How to talk to your child",sub:"Age-appropriate conversations about mental health and support",color:"#00B8A9",bg:"#E8FAF9"},
            {icon:"🛡️",title:"Your rights as a guardian",sub:"FERPA, HIPAA, and consent — what you need to know",color:"#047857",bg:"#ECFDF5"},
            {icon:"🤝",title:"Family support groups",sub:"Connect with other families navigating similar challenges",color:"#5B21B6",bg:"#F5F3FF"},
            {icon:"🏫",title:"School coordination guide",sub:"How schools and care teams work together",color:"#92400E",bg:"#FEF3C7"},
            {icon:"🆘",title:"Crisis resources",sub:"988 Suicide and Crisis Lifeline — free, confidential, 24/7",color:"#B91C1C",bg:"#FEE2E2"},
          ].map(({icon,title,sub,color,bg})=>(
            <Card key={title} sx={{background:bg,border:`1.5px solid ${color}20`,cursor:"pointer"}} onClick={()=>nav("resources")}>
              <div style={{fontSize:28,marginBottom:10}}>{icon}</div>
              <div style={{fontSize:15,fontWeight:800,color,marginBottom:6}}>{title}</div>
              <div style={{fontSize:13,color:"var(--tx4)",lineHeight:1.5}}>{sub}</div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};


const SchoolForm=()=>{
  const[urgency,setUrgency]=useState("elevated");const[submitted,setSubmitted]=useState(false);
  if(submitted)return(<div className="pg" style={{display:"flex",alignItems:"center",justifyContent:"center",minHeight:440}}><Card sx={{maxWidth:480,textAlign:"center",padding:"52px 44px"}}><div style={{fontSize:54,marginBottom:18}}>📋</div><h2 style={{fontSize:24,fontWeight:900,marginBottom:8}}>Referral submitted!</h2><p style={{color:"var(--tx4)",marginBottom:20}}>Referral ID: <strong>EC-2025-0501</strong></p><Alert type="success">The care coordination team will contact you within 1 business day.</Alert><div style={{height:22}}/><Btn v="sec" full onClick={()=>setSubmitted(false)}>Submit another</Btn></Card></div>);
  return(
    <div className="pg">
      <EW>School Counselor Portal — FERPA Protected</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>📋 Submit a student referral</h1>
      <Alert type="warning" style={{marginBottom:20}}><strong>FERPA Notice:</strong> Include only information directly relevant to the student's mental health needs. Parental consent will be requested before any information is shared beyond the immediate coordination team.</Alert>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:24}}>
        <div>
          <Card sx={{marginBottom:18}}>
            <h2 style={{fontSize:15,fontWeight:800,marginBottom:14,paddingBottom:12,borderBottom:"1px solid var(--bdr-lt)"}}>👤 Student information</h2>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
              {[["First name","Alex"],["Last name","Martinez"],["Grade","10th Grade"],["School","Jefferson High School"]].map(([l,v])=>(
                <div key={l} style={{display:"flex",flexDirection:"column"}}>
                  <label style={{display:"block",fontSize:13.5,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>{l}</label>
                  {l==="Grade"
                    ? <select style={iSt} onFocus={iFoc} onBlur={iBlr}><option>10th Grade</option><option>9th Grade</option><option>11th Grade</option><option>12th Grade</option><option>Post-secondary / College</option><option>N/A — adult client</option></select>
                    : <input defaultValue={v} style={iSt} onFocus={iFoc} onBlur={iBlr}/>
                  }
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <h2 style={{fontSize:15,fontWeight:800,marginBottom:14,paddingBottom:12,borderBottom:"1px solid var(--bdr-lt)"}}>🔍 Referral concerns</h2>
            <label style={{display:"block",fontSize:13.5,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Primary concern</label>
            <select style={{...iSt,marginBottom:14}} onFocus={iFoc} onBlur={iBlr}><option>Anxiety / Excessive worry</option><option>Depression / Mood</option><option>Trauma / PTSD</option><option>Suicidality concerns</option><option>Gang involvement / Safety</option><option>Partner / Dating violence</option><option>Substance use</option><option>Family crisis</option></select>
            <div style={{marginBottom:14}}>
              <label style={{display:"block",fontSize:13.5,fontWeight:700,color:"var(--tx3)",marginBottom:8}}>Urgency level</label>
              <div style={{display:"flex",gap:8}}>
                {[{v:"routine",l:"Routine",s:"30 days",bg:"#ECFDF5",bdr:"#047857",c:"#064E3B"},{v:"elevated",l:"Elevated",s:"1–2 weeks",bg:"#FFFBEB",bdr:"#92400E",c:"#78350F"},{v:"urgent",l:"Urgent",s:"48 hours",bg:"#FFF5F5",bdr:"#B91C1C",c:"#7F1D1D"}].map(u=>(
                  <button key={u.v} onClick={()=>setUrgency(u.v)} style={{flex:1,padding:"10px 6px",borderRadius:"var(--r-sm)",border:`2.5px solid ${urgency===u.v?u.bdr:"var(--bdr)"}`,background:urgency===u.v?u.bg:"var(--card)",cursor:"pointer",fontFamily:"inherit"}}>
                    <div style={{fontSize:14,fontWeight:800,color:urgency===u.v?u.c:"var(--tx2)"}}>{u.l}</div><div style={{fontSize:11.5,color:"var(--tx4)"}}>{u.s}</div>
                  </button>
                ))}
              </div>
            </div>
            <label style={{display:"block",fontSize:13.5,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Behavioral observations</label>
            <textarea defaultValue="Alex has been increasingly withdrawn over the past 3 weeks. Frequently absent on Mondays. Teacher reports difficulty concentrating." style={{...iSt,minHeight:88}} onFocus={iFoc} onBlur={iBlr}/>
          </Card>
        </div>
        <div>
          <Card sx={{marginBottom:18}}>
            <h2 style={{fontSize:15,fontWeight:800,marginBottom:14,paddingBottom:12,borderBottom:"1px solid var(--bdr-lt)"}}>✅ Consent & authorization</h2>
            {[{v:"verbal",t:"Parent/guardian verbal consent obtained",bg:"#EDFAF6"},{v:"written",t:"Written consent on file",bg:"#EFF6FF"},{v:"emergency",t:"Emergency / imminent risk exception",bg:"#FFF5F5"}].map(c=>(
              <label key={c.v} style={{display:"flex",gap:10,padding:12,borderRadius:"var(--r-sm)",border:"2px solid var(--bdr)",background:"var(--card)",cursor:"pointer",marginBottom:9}}>
                <input type="radio" name="consent_type" style={{accentColor:"var(--teal)",width:15,height:15,marginTop:3}}/><div style={{fontSize:14,fontWeight:700}}>{c.t}</div>
              </label>
            ))}
          </Card>
          <Card sx={{marginBottom:18}}>
            <h2 style={{fontSize:15,fontWeight:800,marginBottom:14,paddingBottom:12,borderBottom:"1px solid var(--bdr-lt)"}}>🏫 Submitting counselor</h2>
            {[["Your name","Tamara Johnson, M.Ed"],["Email","tjohnson@jeffersonhigh.k12.al.us"]].map(([l,v])=>(
              <div key={l} style={{marginBottom:11}}><label style={{display:"block",fontSize:13.5,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>{l}</label><input defaultValue={v} style={iSt} onFocus={iFoc} onBlur={iBlr}/></div>
            ))}
          </Card>
          <Btn v="pri" full sz="lg" onClick={()=>setSubmitted(true)}>Submit referral securely →</Btn>
        </div>
      </div>
    </div>
  );
};

const ProviderDash=({nav})=>{
  const[accepted,setAccepted]=useState({});
  const[popFilter,setPopFilter]=useState('All');
  const[tab,setTab]=useState("queue"); // queue | caseload | analytics

  const newReferrals=REFERRALS.filter(r=>r.status==="pending"||r.status==="triaged");
  const activeClients=REFERRALS.filter(r=>r.status==="active"||r.status==="scheduled");
  const consentPending=REFERRALS.filter(r=>!r.consent).length;

  return(
    <div className="pg">
      <EW>Provider Dashboard · Fictional Provider — EPSE-Thrive</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>🩺 Provider Dashboard</h1>
      <p style={{fontSize:15,color:"var(--tx4)",marginBottom:20}}>Your referral queue, active caseload, appointments, and outcomes — all in one place.</p>

      {/* KPI cards */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:22}}>
        <Stat value={newReferrals.length} label="New referrals" delta="Awaiting review" up={false} icon="📥" accent="#2F3E9E" bg="#ECEEFF"/>
        <Stat value={activeClients.length} label="Active clients" delta="In care" up icon="👥" accent="#00B8A9" bg="#E8FAF9"/>
        <Stat value="3" label="Appointments this week" delta="Next: May 22" up icon="📅" accent="#047857" bg="#ECFDF5"/>
        <Stat value={consentPending} label="Consent Alerts" delta={consentPending>0?"Action required":"All current"} up={consentPending===0} icon="🔔" accent={consentPending>0?"#B91C1C":"#047857"} bg={consentPending>0?"#FEE2E2":"#ECFDF5"}/>
      </div>

      {/* Secondary KPIs */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:22}}>
        <Card sx={{textAlign:"center"}}>
          <div style={{fontSize:28,fontWeight:900,color:"#2F3E9E",marginBottom:4}}>2.4 days</div>
          <div style={{fontSize:13,fontWeight:700,color:"var(--tx4)"}}>Avg response time</div>
          <div style={{fontSize:12,color:"var(--tx5)"}}>↓ from 3.1 days last month</div>
        </Card>
        <Card sx={{textAlign:"center"}}>
          <div style={{fontSize:28,fontWeight:900,color:"#00B8A9",marginBottom:4}}>88%</div>
          <div style={{fontSize:13,fontWeight:700,color:"var(--tx4)"}}>Referral completion rate</div>
          <Bar pct={88} color="var(--teal)" h={6}/>
        </Card>
        <Card sx={{textAlign:"center"}}>
          <div style={{fontSize:28,fontWeight:900,color:"#047857",marginBottom:4}}>12/15</div>
          <div style={{fontSize:13,fontWeight:700,color:"var(--tx4)"}}>Capacity</div>
          <div style={{fontSize:12,color:"var(--tx5)"}}>3 slots available</div>
          <Bar pct={80} color="#047857" h={6}/>
        </Card>
      </div>

      {/* Tab navigation */}
      <div style={{display:"flex",gap:8,marginBottom:18}}>
        {[["queue","📥 Referral Queue"],["caseload","👥 Active Caseload"],["analytics","📊 Analytics"]].map(([t,l])=>(
          <button key={t} onClick={()=>setTab(t)} style={{padding:"8px 18px",borderRadius:99,fontSize:14,fontWeight:700,border:`2px solid ${tab===t?"var(--teal)":"var(--bdr)"}`,background:tab===t?"var(--teal)":"var(--card)",color:tab===t?"white":"var(--tx3)",cursor:"pointer",fontFamily:"inherit"}}>
            {l}
          </button>
        ))}
      </div>

      {/* REFERRAL QUEUE */}
      {tab==="queue"&&(
        <Card>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <h2 style={{fontSize:16,fontWeight:800}}>📥 Incoming referrals</h2>
            <Badge v="red">{newReferrals.length} new</Badge>
          </div>
          {/* Population filter */}
          <div style={{display:"flex",gap:8,marginBottom:14,flexWrap:"wrap",alignItems:"center"}}>
            <span style={{fontSize:12.5,fontWeight:700,color:"var(--tx5)"}}>Filter by population:</span>
            {["All","EARLY_YOUTH","MIDDLE_YOUTH","OLDER_YOUTH","ADULT","VETERAN"].map(f=>(
              <button key={f} onClick={()=>setPopFilter(f)} style={{padding:"5px 12px",borderRadius:99,fontSize:12.5,fontWeight:700,border:`1.5px solid ${popFilter===f?"var(--teal)":"var(--bdr)"}`,background:popFilter===f?"var(--teal)":"var(--card)",color:popFilter===f?"white":"var(--tx3)",cursor:"pointer",fontFamily:"inherit"}}>
                {f==="All"?"All":POPULATION_META[f]?`${POPULATION_META[f].icon} ${POPULATION_META[f].label}`:f}
              </button>
            ))}
          </div>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead><tr>{["Client","Age","Population","Risk","Concern","C-SSRS","Consent","Action"].map(h=><TH key={h}>{h}</TH>)}</tr></thead>
            <tbody>
              {REFERRALS.filter(r=>r.status!=="closed"&&r.status!=="active"&&(popFilter==="All"||r.population===popFilter)).map((r,i)=>(
                <tr key={r.id} onMouseEnter={e=>e.currentTarget.style.background="var(--bg2)"} onMouseLeave={e=>e.currentTarget.style.background="var(--card)"}>
                  <td style={{padding:"12px 13px",fontWeight:800,fontSize:14}}>{r.name}</td>
                  <td style={{padding:"12px 13px",fontSize:14}}>{r.age}</td>
                  <td style={{padding:"8px 13px"}}><PopBadge pop={r.population} veteran={!!r.veteran} xs/></td>
                  <td style={{padding:"12px 13px"}}><RiskBadge level={r.risk}/></td>
                  <td style={{padding:"12px 13px",fontSize:13,color:"var(--tx4)",maxWidth:130,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.concern}</td>
                  <td style={{padding:"12px 13px"}}><Badge v={r.cssrs>=3?"red":r.cssrs>=1?"amber":"green"} xs>{r.cssrs}/6</Badge></td>
                  <td style={{padding:"12px 13px"}}>{r.consent?<Badge v="green" xs>✓</Badge>:<Badge v="amber" xs>⏳</Badge>}</td>
                  <td style={{padding:"12px 13px"}}>
                    <div style={{display:"flex",gap:6}}>
                      {accepted[i]?<Badge v="teal" xs>✓ Accepted</Badge>:<Btn v="pri" sz="sm" onClick={()=>setAccepted(p=>({...p,[i]:true}))}>Accept</Btn>}
                      <Btn v="ghost" sz="sm" onClick={()=>nav("cssrs")}>Screen</Btn>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {/* ACTIVE CASELOAD */}
      {tab==="caseload"&&(
        <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:14}}>
          {activeClients.map((r,i)=>(
            <Card key={r.id} accent={r.risk==="urgent"?"#B91C1C":r.risk==="elevated"?"#F5B841":undefined}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                <div>
                  <div style={{fontSize:15,fontWeight:800}}>{r.name}, {r.age}</div>
                  <div style={{fontSize:13,color:"var(--tx4)"}}>{r.concern}</div>
                </div>
                <RiskBadge level={r.risk}/>
              </div>
              <div style={{display:"flex",gap:7,flexWrap:"wrap",marginBottom:10}}>
                <PopBadge pop={r.population} veteran={!!r.veteran} xs/>
                <StatusBadge status={r.status}/>
                {r.cssrs>=3&&<Badge v="red" xs>⚠ C-SSRS {r.cssrs}</Badge>}
              </div>
              <div style={{fontSize:13,color:"var(--tx5)",marginBottom:12}}>In care: {r.days} days · Provider: {r.provider}</div>
              <div style={{display:"flex",gap:8}}>
                <Btn v="pri" sz="sm" onClick={()=>nav("notes")}>Session note</Btn>
                <Btn v="sec" sz="sm" onClick={()=>nav("treatment")}>Care plan</Btn>
                <Btn v="ghost" sz="sm" onClick={()=>nav("appointments")}>Schedule</Btn>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* ANALYTICS */}
      {tab==="analytics"&&(
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>
          <Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14}}>📊 Referral sources</h2>
            {[["School counselor","52%",52],["Self-referral","18%",18],["Primary care","14%",14],["Family","10%",10],["Crisis line","6%",6]].map(([l,v,p])=>(
              <div key={l} style={{marginBottom:12}}>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:14,marginBottom:4}}>
                  <span>{l}</span><span style={{fontWeight:800,color:"var(--teal)"}}>{v}</span>
                </div>
                <Bar pct={p} color="var(--teal)" h={7}/>
              </div>
            ))}
          </Card>
          <Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14}}>📈 Outcome trends</h2>
            {[["Avg sessions to discharge","6.2"],["Client satisfaction","4.7/5"],["Crisis escalations this month","1"],["Outcomes documented","94%"]].map(([l,v])=>(
              <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:"1px solid var(--bdr-lt)"}}>
                <span style={{fontSize:14,color:"var(--tx4)"}}>{l}</span>
                <span style={{fontSize:14,fontWeight:800,color:"var(--tx1)"}}>{v}</span>
              </div>
            ))}
            <HR my={14}/>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              <Btn v="sec" sz="sm" onClick={()=>nav("notes")}>Session notes</Btn>
              <Btn v="sec" sz="sm" onClick={()=>nav("treatment")}>Care plans</Btn>
              <Btn v="sec" sz="sm" onClick={()=>nav("screening")}>Screenings</Btn>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};


const CoordDash=({nav})=>{
  const[tab,setTab]=useState("overview"); // overview | queue | providers | compliance
  const urgent=REFERRALS.filter(r=>r.risk==="urgent"&&r.status!=="closed");
  const pending=REFERRALS.filter(r=>r.status==="pending"||r.status==="triaged");
  const consentExp=REFERRALS.filter(r=>!r.consent);
  const vetClients=REFERRALS.filter(r=>r.veteran);

  return(
    <div className="pg">
      <EW>Admin · Command Center · EPSE-Thrive</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>🔗 Admin Command Center</h1>
      <p style={{fontSize:15,color:"var(--tx4)",marginBottom:20}}>System-wide oversight — referrals, provider matching, compliance, and analytics.</p>

      {/* Executive KPIs */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:14}}>
        <Stat value={REFERRALS.length} label="Total referrals" delta="All time" up icon="📋" accent="#2F3E9E" bg="#ECEEFF"/>
        <Stat value={pending.length} label="Pending" delta="Awaiting action" up={false} icon="⏳" accent="#F5B841" bg="#FEF3C7"/>
        <Stat value={urgent.length} label="High-risk" delta="Urgent response needed" up={false} icon="🔴" accent="#B91C1C" bg="#FEE2E2"/>
        <Stat value={vetClients.length} label="Veteran clients" delta="Active in system" up icon="🎖️" accent="#7F1D1D" bg="#FEE2E2"/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:22}}>
        <Stat value="7" label="Providers active" delta="All accepting" up icon="🩺" accent="#00B8A9" bg="#E8FAF9"/>
        <Stat value={consentExp.length} label="Consent pending" delta={consentExp.length>0?"Requires follow-up":"All current"} up={consentExp.length===0} icon="📜" accent={consentExp.length>0?"#B91C1C":"#047857"} bg={consentExp.length>0?"#FEE2E2":"#ECFDF5"}/>
        <Stat value="3.2d" label="Avg time to match" delta="↓ from 5.1 days" up icon="⚡" accent="#047857" bg="#ECFDF5"/>
        <Stat value="88%" label="Completion rate" delta="↑ 12pts since launch" up icon="✓" accent="#2F3E9E" bg="#ECEEFF"/>
      </div>

      {/* Tabs */}
      <div style={{display:"flex",gap:8,marginBottom:18}}>
        {[["overview","📊 Overview"],["queue","📥 Case Queue"],["providers","🩺 Providers"],["compliance","✅ Compliance"]].map(([t,l])=>(
          <button key={t} onClick={()=>setTab(t)} style={{padding:"8px 18px",borderRadius:99,fontSize:14,fontWeight:700,border:`2px solid ${tab===t?"var(--teal)":"var(--bdr)"}`,background:tab===t?"var(--teal)":"var(--card)",color:tab===t?"white":"var(--tx3)",cursor:"pointer",fontFamily:"inherit"}}>
            {l}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab==="overview"&&(
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>
          <Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14}}>📊 Referrals by population</h2>
            {[{pop:"EARLY_YOUTH",n:1842,pct:43},{pop:"MIDDLE_YOUTH",n:1198,pct:28},{pop:"OLDER_YOUTH",n:642,pct:15},{pop:"ADULT",n:385,pct:9},{pop:"VETERAN",n:213,pct:5}].map(r=>{
              const m=POPULATION_META[r.pop]||POPULATION_META.ADULT;
              return(
                <div key={r.pop} style={{marginBottom:12}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
                    <div style={{display:"flex",alignItems:"center",gap:7}}><span style={{fontSize:16}}>{m.icon}</span><span style={{fontSize:14,fontWeight:600}}>{m.label}</span></div>
                    <div style={{display:"flex",gap:8,alignItems:"center"}}><span style={{fontSize:13.5,fontWeight:800,color:m.color}}>{r.n.toLocaleString()}</span><Badge v="gray" xs>{r.pct}%</Badge></div>
                  </div>
                  <Bar pct={r.pct} color={m.color} h={8}/>
                </div>
              );
            })}
          </Card>
          <Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14}}>📈 Monthly trends</h2>
            {[["Jan","142"],["Feb","158"],["Mar","167"],["Apr","189"],["May","201"]].map(([m,v])=>(
              <div key={m} style={{marginBottom:10}}>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:14,marginBottom:3}}><span style={{color:"var(--tx4)"}}>{m}</span><span style={{fontWeight:800}}>{v} referrals</span></div>
                <Bar pct={parseInt(v)/2.5} color="var(--indigo)" h={7}/>
              </div>
            ))}
            <HR my={12}/>
            <Alert type="success">↑ 41% referral growth over 5 months</Alert>
          </Card>
          <Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14}}>🔗 Provider matching queue</h2>
            {REFERRALS.filter(r=>r.provider==="—"&&r.status!=="closed").slice(0,4).map(r=>(
              <div key={r.id} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:"1px solid var(--bdr-lt)"}}>
                <PopBadge pop={r.population} veteran={!!r.veteran} xs/>
                <div style={{flex:1}}>
                  <div style={{fontSize:14,fontWeight:700}}>{r.name}, {r.age}</div>
                  <div style={{fontSize:12.5,color:"var(--tx5)"}}>{r.concern}</div>
                </div>
                <div style={{display:"flex",gap:6}}>
                  <RiskBadge level={r.risk}/>
                  <Btn v="pri" sz="sm" onClick={()=>nav("providers")}>Match</Btn>
                </div>
              </div>
            ))}
            <div style={{marginTop:12}}><Btn v="sec" full onClick={()=>nav("providers")}>Open provider matching →</Btn></div>
          </Card>
          <Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14}}>🏢 Partner performance</h2>
            {[["Jefferson High School","24 referrals","98% consent"],["Parker HS","18 referrals","94% consent"],["Birmingham City Schools","12 referrals","88% consent"]].map(([name,ref,c])=>(
              <div key={name} style={{padding:"10px 0",borderBottom:"1px solid var(--bdr-lt)"}}>
                <div style={{fontSize:14,fontWeight:700,marginBottom:3}}>{name}</div>
                <div style={{display:"flex",gap:8}}><Badge v="blue" xs>{ref}</Badge><Badge v="green" xs>{c}</Badge></div>
              </div>
            ))}
            <div style={{marginTop:12}}><Btn v="sec" full onClick={()=>nav("analytics")}>Full analytics →</Btn></div>
          </Card>
        </div>
      )}

      {/* CASE QUEUE */}
      {tab==="queue"&&(
        <Card>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <h2 style={{fontSize:16,fontWeight:800}}>📥 Active case queue</h2>
            <div style={{display:"flex",gap:8}}><Badge v="red">{urgent.length} urgent</Badge><Badge v="amber">{pending.length} pending</Badge></div>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {REFERRALS.filter(r=>r.status!=="closed").map(r=>(
              <div key={r.id} style={{display:"flex",alignItems:"center",gap:14,padding:"13px 16px",borderRadius:"var(--r-sm)",background:"var(--bg2)",border:"1px solid var(--bdr)"}}>
                <div style={{width:40,height:40,borderRadius:"50%",background:"var(--teal-ltt)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,flexShrink:0}}>
                  {POPULATION_META[r.population]?.icon||"👤"}
                </div>
                <div style={{flex:1}}>
                  <div style={{display:"flex",flexWrap:"wrap",gap:7,marginBottom:5,alignItems:"center"}}>
                    <strong style={{fontSize:14}}>{r.name}, {r.age}</strong>
                    <PopBadge pop={r.population} veteran={!!r.veteran} xs/>
                    <RiskBadge level={r.risk}/>
                    {r.veteran&&<Badge v="red" xs>🎖️ Veteran</Badge>}
                    {r.cssrs>=3&&<Badge v="red" xs>⚠ C-SSRS {r.cssrs}</Badge>}
                    {!r.consent&&<Badge v="amber" xs>⏳ Consent</Badge>}
                  </div>
                  <div style={{fontSize:13,color:"var(--tx4)"}}>{r.concern} · {r.days}d in system · Provider: {r.provider}</div>
                </div>
                <div style={{display:"flex",gap:8,flexShrink:0}}>
                  <StatusBadge status={r.status}/>
                  <Btn v="pri" sz="sm" onClick={()=>nav("providers")}>Assign</Btn>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* PROVIDERS */}
      {tab==="providers"&&(
        <Card>
          <h2 style={{fontSize:16,fontWeight:800,marginBottom:16}}>🩺 Provider roster</h2>
          <div style={{display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:12}}>
            {PROVIDERS.map(p=>(
              <div key={p.id} style={{padding:"14px 16px",borderRadius:"var(--r-sm)",background:"var(--bg2)",border:"1px solid var(--bdr)"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
                  <div>
                    <div style={{fontSize:14,fontWeight:800,marginBottom:2}}>{p.name}</div>
                    <div style={{fontSize:12.5,color:"var(--tx4)"}}>{p.spec}</div>
                  </div>
                  <Badge v={p.slots>0?"green":"amber"} xs>{p.slots>0?`${p.slots} slots`:"Full"}</Badge>
                </div>
                <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                  {p.populations.map(pop=><PopBadge key={pop} pop={pop} xs/>)}
                  {p.veteranSpecialist&&<Badge v="red" xs>🎖️ Veteran</Badge>}
                </div>
              </div>
            ))}
          </div>
          <div style={{marginTop:16}}><Btn v="pri" full onClick={()=>nav("providers")}>Open provider matching →</Btn></div>
        </Card>
      )}

      {/* COMPLIANCE */}
      {tab==="compliance"&&(
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>
          <Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14}}>📜 Consent status</h2>
            {REFERRALS.slice(0,6).map(r=>(
              <div key={r.id} style={{display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:"1px solid var(--bdr-lt)",alignItems:"center"}}>
                <div>
                  <div style={{fontSize:14,fontWeight:700}}>{r.name}</div>
                  <div style={{fontSize:12,color:"var(--tx5)"}}>{r.id}</div>
                </div>
                {r.consent?<Badge v="green" xs>✓ Consent on file</Badge>:<Badge v="red" xs>⏳ Pending</Badge>}
              </div>
            ))}
            <div style={{marginTop:12}}><Btn v="sec" full onClick={()=>nav("consent")}>Manage all consent →</Btn></div>
          </Card>
          <Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14}}>✅ Compliance indicators</h2>
            {[["FERPA compliance","School referrals","100%","green"],["Guardian consent","Under-18 clients","94%","green"],["Audit log","All writes logged","100%","green"],["Session documentation","Signed notes","87%","amber"],["Screening completion","C-SSRS + Trauma","91%","green"]].map(([l,sub,v,c])=>(
              <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:"1px solid var(--bdr-lt)",alignItems:"center"}}>
                <div>
                  <div style={{fontSize:14,fontWeight:700}}>{l}</div>
                  <div style={{fontSize:12,color:"var(--tx5)"}}>{sub}</div>
                </div>
                <Badge v={c} xs>{v}</Badge>
              </div>
            ))}
          </Card>
        </div>
      )}
    </div>
  );
};


const TrackerPage=()=>{
  const[search,setSearch]=useState("");
  const[popFilter,setPopFilter]=useState("All");
  const filtered=REFERRALS.filter(r=>
    (!search||r.name.toLowerCase().includes(search.toLowerCase())||r.id.toLowerCase().includes(search.toLowerCase()))&&
    (popFilter==="All"||r.population===popFilter)
  );
  return(
    <div className="pg">
      <EW>Referral Status Tracker</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>📡 Referral tracker</h1>
      <div style={{display:"flex",gap:12,alignItems:"center",marginBottom:20,flexWrap:"wrap"}}>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name or ID..." onFocus={iFoc} onBlur={iBlr} style={{...iSt,maxWidth:280}}/>
        <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
          {["All","EARLY_YOUTH","MIDDLE_YOUTH","OLDER_YOUTH","ADULT","VETERAN"].map(f=>(
            <button key={f} onClick={()=>setPopFilter(f)} style={{padding:"6px 12px",borderRadius:99,fontSize:12.5,fontWeight:700,border:`1.5px solid ${popFilter===f?"var(--teal)":"var(--bdr)"}`,background:popFilter===f?"var(--teal)":"var(--card)",color:popFilter===f?"white":"var(--tx3)",cursor:"pointer",fontFamily:"inherit"}}>
              {f==="All"?"All":POPULATION_META[f]?`${POPULATION_META[f].icon} ${POPULATION_META[f].label}`:f}
            </button>
          ))}
        </div>
      </div>
      <Card>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr>{["ID","Client","Population","Concern","Risk","Status","CSSRS","Trauma","Days","Provider","Consent"].map(h=><TH key={h}>{h}</TH>)}</tr></thead>
          <tbody>
            {filtered.map(r=>(
              <tr key={r.id} onMouseEnter={e=>e.currentTarget.style.background="var(--bg2)"} onMouseLeave={e=>e.currentTarget.style.background="var(--card)"}>
                <td style={{padding:"11px 13px",fontWeight:800,color:"var(--teal)",fontSize:12}}>{r.id}</td>
                <td style={{padding:"11px 13px",fontWeight:800,fontSize:14}}>{r.name}, {r.age}</td>
                <td style={{padding:"8px 13px"}}><PopBadge pop={r.population} veteran={!!r.veteran} xs/></td>
                <td style={{padding:"11px 13px",fontSize:13,color:"var(--tx4)",maxWidth:120,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.concern}</td>
                <td style={{padding:"11px 13px"}}><RiskBadge level={r.risk}/></td>
                <td style={{padding:"11px 13px"}}><StatusBadge status={r.status}/></td>
                <td style={{padding:"11px 13px"}}><Badge v={r.cssrs>=3?"red":r.cssrs>=1?"amber":"green"} xs>{r.cssrs}/6</Badge></td>
                <td style={{padding:"11px 13px"}}><Badge v={r.trauma>=3?"amber":r.trauma>=1?"amber":"green"} xs>{r.trauma}/6</Badge></td>
                <td style={{padding:"11px 13px",fontSize:13}}>{r.days}d</td>
                <td style={{padding:"11px 13px",fontSize:13}}>{r.provider}</td>
                <td style={{padding:"11px 13px"}}>{r.consent?<Badge v="green" xs>✓</Badge>:<Badge v="amber" xs>⏳</Badge>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

const CrisisPage=()=>(
  <div className="pg">
    <EW>Crisis Resources & Support Directory</EW>
    <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>🔍 Crisis resources</h1>
    <Alert type="danger" style={{marginBottom:14}}><strong>In immediate danger?</strong> Call or text <strong>988</strong> · Text HOME to <strong>741741</strong> · Call <strong>911</strong>. No registration. Free. 24/7.</Alert>
    <div style={{padding:"14px 18px",borderRadius:"var(--r)",background:"#FEE2E2",border:"2px solid #FCA5A5",marginBottom:22,display:"flex",gap:14,alignItems:"flex-start"}}>
      <span style={{fontSize:28,flexShrink:0}}>🎖️</span>
      <div>
        <div style={{fontSize:15,fontWeight:900,color:"#7F1D1D",marginBottom:4}}>Veterans Crisis Line — dedicated support for veterans</div>
        <div style={{fontSize:14,color:"#7F1D1D",marginBottom:8}}>Call or text <strong>988</strong> then press <strong>1</strong> · Chat at VeteransCrisisLine.net · Text <strong>838255</strong></div>
        <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
          <Badge v="red">Free · Confidential · 24/7</Badge>
          <Badge v="red">Staffed by VA responders</Badge>
          <Badge v="red">For veterans, service members, and their families</Badge>
        </div>
      </div>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(270px,1fr))",gap:16,marginBottom:26}}>
      {RESOURCES.map(r=>(
        <div key={r.name} style={{background:"var(--card)",borderRadius:"var(--r)",padding:"18px 20px",border:`1.5px solid ${r.bg}`,transition:"all .2s"}} onMouseEnter={e=>{e.currentTarget.style.borderColor=r.tc;e.currentTarget.style.transform="translateY(-2px)";e.currentTarget.style.boxShadow="var(--sh)"}} onMouseLeave={e=>{e.currentTarget.style.borderColor=r.bg;e.currentTarget.style.transform="none";e.currentTarget.style.boxShadow="none"}}>
          <div style={{width:44,height:44,borderRadius:12,background:r.bg,display:"flex",alignItems:"center",justifyContent:"center",fontSize:21,marginBottom:12}}>{r.icon}</div>
          <div style={{fontSize:11,fontWeight:800,textTransform:"uppercase",letterSpacing:".07em",color:r.tc,marginBottom:4}}>{r.type}</div>
          <div style={{fontSize:15,fontWeight:800,marginBottom:6}}>{r.name}</div>
          <div style={{fontSize:13.5,fontWeight:700,color:r.tc}}>{r.contact}</div>
        </div>
      ))}
    </div>
    <Card sx={{background:"var(--bg2)"}}>
      <h2 style={{fontSize:16,fontWeight:800,marginBottom:14}}>🧠 18 evidence-based modalities available in EPSE-Thrive</h2>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(250px,1fr))",gap:9}}>
        {MODALITIES.map(m=>(<div key={m.name} style={{padding:"10px 13px",borderRadius:"var(--r-sm)",background:`${m.color}10`,border:`1px solid ${m.color}25`}}><div style={{fontSize:13.5,fontWeight:800,color:m.color,marginBottom:2}}>{m.name}</div><div style={{fontSize:12,color:"var(--tx5)"}}>{m.use}</div></div>))}
      </div>
    </Card>
  </div>
);

const ConsentPage=()=>{
  const[items,setItems]=useState([{id:1,label:"School counselor access",desc:"Referral status and appointment dates — no clinical notes.",on:true},{id:2,label:"Assigned therapist access",desc:"Full referral, check-ins, and session notes.",on:true},{id:3,label:"Care coordinator access",desc:"Referral status and scheduling.",on:true},{id:4,label:"Primary care provider",desc:"Mental health updates shared with PCP.",on:false},{id:5,label:"EHR data sharing (Epic/OHR)",desc:"Clinical data synced via SMART on FHIR.",on:false},{id:6,label:"De-identified research data",desc:"Anonymous data for program improvement.",on:false},{id:7,label:"SMS appointment reminders",desc:"Text reminders 48 hours before appointments.",on:true},{id:8,label:"CSSRS screening records",desc:"Suicide risk results shared with assigned provider.",on:true},{id:9,label:"Trauma screening records",desc:"Trauma screening results shared with provider.",on:true}]);
  const upd=(id,v)=>setItems(c=>c.map(i=>i.id===id?{...i,on:v}:i));
  return(
    <div className="pg">
      <EW>Consent & Privacy Center</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>🔐 Consent management</h1>
      <Alert type="info" style={{marginBottom:22}}><strong>Your rights:</strong> Withdraw consent at any time. Changes take effect within 24 hours. Some sharing is required by law.</Alert>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:22}}>
        <Card>
          <h2 style={{fontSize:16,fontWeight:800,marginBottom:5}}>Jordan T. — Age 15</h2>
          <p style={{fontSize:13.5,color:"var(--tx4)",marginBottom:20}}>Last updated: May 20, 2025 · Next review: August 20, 2025</p>
          {items.map((c,i,a)=>(
            <div key={c.id} style={{display:"flex",alignItems:"flex-start",gap:14,padding:"13px 0",borderBottom:i<a.length-1?"1px solid var(--bdr-lt)":"none"}}>
              <Toggle on={c.on} onChange={v=>upd(c.id,v)}/><div style={{flex:1}}><div style={{fontSize:14,fontWeight:700,marginBottom:2}}>{c.label}</div><div style={{fontSize:13,color:"var(--tx4)"}}>{c.desc}</div></div>
              <Badge v={c.on?"teal":"gray"} xs>{c.on?"Active":"Off"}</Badge>
            </div>
          ))}
          <div style={{height:18}}/><div style={{display:"flex",gap:9}}><Btn v="pri" full>Save changes</Btn><Btn v="sec">Download history</Btn></div>
        </Card>
        <div style={{display:"flex",flexDirection:"column",gap:18}}>
          <Card sx={{background:"#EDFAF6",border:"2.5px solid var(--teal-mid)"}}>
            <div style={{display:"flex",alignItems:"center",gap:9,marginBottom:8}}><span style={{fontSize:22}}>🌱</span><h2 style={{fontSize:16,fontWeight:800,color:"var(--teal-h)"}}>Youth assent — Jordan's voice</h2></div>
            <p style={{fontSize:14,color:"var(--tx4)",marginBottom:16}}>Last confirmed May 15, 2025.</p>
            {[{l:"Jordan agrees to share wellness check-ins",on:true},{l:"Jordan agrees to share with school counselor",on:true},{l:"Jordan agrees to share screening results",on:true}].map((a,i,arr)=>(
              <div key={i} style={{display:"flex",gap:13,alignItems:"flex-start",padding:"12px 0",borderBottom:i<arr.length-1?"1px solid #A7F3D0":"none"}}>
                <Toggle on={a.on} onChange={()=>{}}/>
                <div style={{fontSize:14,fontWeight:700,color:"var(--teal-h)"}}>{a.l}</div>
              </div>
            ))}
          </Card>
          <Card>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}><h2 style={{fontSize:15,fontWeight:800}}>📋 Consent audit log</h2><Badge v="gray" xs>🔒 Immutable</Badge></div>
            {[{date:"May 20, 2025",text:"Youth assent re-confirmed by Jordan T.",actor:"Platform — electronic assent",c:"#0C7A6A"},{date:"May 10, 2025",text:"Pediatrician sharing disabled by Ms. Thompson",actor:"Parent portal",c:"#1D4ED8"},{date:"April 28, 2025",text:"Initial consent signed",actor:"Ms. Thompson — Guardian",c:"#047857"}].map((t,i)=>(
              <div key={i} style={{position:"relative",paddingLeft:22,marginBottom:16}}>
                <div style={{position:"absolute",left:0,top:4,width:11,height:11,borderRadius:"50%",background:t.c,border:"2px solid var(--card)"}}/>
                <div style={{fontSize:11,color:"var(--tx5)",marginBottom:2}}>{t.date}</div>
                <div style={{fontSize:13.5,color:"var(--tx2)",fontWeight:600}}>{t.text}</div>
                <div style={{fontSize:12,color:"var(--tx5)"}}>{t.actor}</div>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════
// TELEHEALTH PAGE — Zoom + Microsoft Teams Integration
// ══════════════════════════════════════════════════════════
const TelehealthPage=()=>{
  const[platform,setPlatform]=useState("zoom");
  const sessions=[
    {id:1,client:"Jordan T.",date:"Thu May 22",time:"3:30 PM",end:"4:30 PM",cpt:"90837",status:"upcoming",platform:"zoom",link:"https://zoom.us/j/example-hipaa-room"},
    {id:2,client:"K.R.",date:"Mon May 26",time:"11:00 AM",end:"11:45 AM",cpt:"90834",status:"upcoming",platform:"teams",link:"https://teams.microsoft.com/l/meetup-join/example"},
    {id:3,client:"D.B.",date:"Tue May 27",time:"2:00 PM",end:"3:00 PM",cpt:"90837",status:"upcoming",platform:"zoom",link:"https://zoom.us/j/example-hipaa-room-2"},
    {id:4,client:"Jordan T.",date:"May 15, 2025",time:"3:30 PM",end:"4:30 PM",cpt:"90837",status:"completed",platform:"zoom",duration:"60 min",billed:true},
    {id:5,client:"K.R.",date:"May 14, 2025",time:"10:00 AM",end:"10:45 AM",cpt:"90834",status:"completed",platform:"teams",duration:"45 min",billed:true},
  ];

  const ZoomBadge=()=><span style={{display:"inline-flex",alignItems:"center",gap:5,background:"#E0F2FE",color:"#0369A1",borderRadius:99,padding:"3px 10px",fontSize:12,fontWeight:800,border:"1px solid #7DD3FC"}}><span style={{fontSize:14}}>📹</span>Zoom HIPAA</span>;
  const TeamsBadge=()=><span style={{display:"inline-flex",alignItems:"center",gap:5,background:"#EDE9FE",color:"#5B21B6",borderRadius:99,padding:"3px 10px",fontSize:12,fontWeight:800,border:"1px solid #C4B5FD"}}><span style={{fontSize:14}}>🟣</span>MS Teams</span>;

  return(
    <div className="pg">
      <EW>Telehealth Integration — Zoom & Microsoft Teams</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>📹 Telehealth platform</h1>
      <p style={{fontSize:15,color:"var(--tx4)",marginBottom:18}}>Launch secure telehealth sessions directly from EPSE-Thrive. Integrates with Zoom HIPAA-compliant and Microsoft Teams. Session links, time tracking, and billing codes auto-populate in the session note.</p>

      {/* Platform cards */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18,marginBottom:24}}>
        <Card sx={{border:`2px solid ${platform==="zoom"?"#0EA5E9":"var(--bdr)"}`,background:platform==="zoom"?"#F0F9FF":"var(--card)",cursor:"pointer"}} onClick={()=>setPlatform("zoom")}>
          <div style={{display:"flex",alignItems:"flex-start",gap:14}}>
            <div style={{width:52,height:52,borderRadius:14,background:"#0EA5E9",display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,flexShrink:0}}>📹</div>
            <div style={{flex:1}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:6}}>
                <div style={{fontSize:16,fontWeight:800}}>Zoom for Healthcare</div>
                {platform==="zoom"&&<Badge v="blue">Active ✓</Badge>}
              </div>
              <p style={{fontSize:13.5,color:"var(--tx4)",lineHeight:1.6,marginBottom:10}}>HIPAA-eligible Zoom plan with Business Associate Agreement (BAA). Waiting rooms, encrypted video, recording controls for compliance.</p>
              <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
                <Badge v="green" xs>✓ HIPAA BAA available</Badge>
                <Badge v="blue" xs>256-bit encryption</Badge>
                <Badge v="teal" xs>Waiting room</Badge>
                <Badge v="gray" xs>Recording controls</Badge>
              </div>
              <div style={{marginTop:10,fontSize:13,color:"var(--tx4)"}}>Integration: Zoom OAuth → auto-generate meeting link per appointment. Meeting IDs logged in audit trail.</div>
              <div style={{marginTop:8,padding:"8px 12px",borderRadius:"var(--r-sm)",background:"#FFFBEB",border:"1px solid #FCD34D",fontSize:12.5,color:"#92400E",fontWeight:600}}>⚠️ Future feature: Requires Zoom HIPAA-eligible plan ($200+/mo) and signed BAA before use with real PHI.</div>
            </div>
          </div>
        </Card>

        <Card sx={{border:`2px solid ${platform==="teams"?"#5B21B6":"var(--bdr)"}`,background:platform==="teams"?"#F5F3FF":"var(--card)",cursor:"pointer"}} onClick={()=>setPlatform("teams")}>
          <div style={{display:"flex",alignItems:"flex-start",gap:14}}>
            <div style={{width:52,height:52,borderRadius:14,background:"#5B21B6",display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,flexShrink:0}}>🟣</div>
            <div style={{flex:1}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:6}}>
                <div style={{fontSize:16,fontWeight:800}}>Microsoft Teams</div>
                {platform==="teams"&&<Badge v="purple">Active ✓</Badge>}
              </div>
              <p style={{fontSize:13.5,color:"var(--tx4)",lineHeight:1.6,marginBottom:10}}>Microsoft Teams for healthcare with HIPAA compliance. Integrates with Microsoft 365, Azure AD, and Microsoft Graph API for scheduling and notifications.</p>
              <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
                <Badge v="green" xs>✓ HIPAA BAA available</Badge>
                <Badge v="purple" xs>Azure AD auth</Badge>
                <Badge v="teal" xs>Graph API integration</Badge>
                <Badge v="gray" xs>Microsoft 365 sync</Badge>
              </div>
              <div style={{marginTop:10,fontSize:13,color:"var(--tx4)"}}>Integration: Microsoft Graph API → calendar scheduling → auto-generate Teams meeting link → email to youth and family.</div>
              <div style={{marginTop:8,padding:"8px 12px",borderRadius:"var(--r-sm)",background:"#FFFBEB",border:"1px solid #FCD34D",fontSize:12.5,color:"#92400E",fontWeight:600}}>⚠️ Future feature: Requires Microsoft 365 Business plan + BAA. Azure AD B2C for user identity management.</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Session queue */}
      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:22}}>
        <div>
          <Card sx={{marginBottom:18}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
              <h2 style={{fontSize:16,fontWeight:800}}>📅 Upcoming telehealth sessions</h2>
              <Btn v="pri" sz="sm">+ Schedule new session</Btn>
            </div>
            {sessions.filter(s=>s.status==="upcoming").map(s=>(
              <div key={s.id} style={{padding:"16px 18px",borderRadius:"var(--r)",border:"1.5px solid var(--bdr)",marginBottom:12,background:"var(--card)"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                  <div>
                    <div style={{display:"flex",alignItems:"center",gap:9,marginBottom:5}}>
                      <span style={{fontSize:15,fontWeight:800}}>{s.client}</span>
                      {s.platform==="zoom"?<ZoomBadge/>:<TeamsBadge/>}
                    </div>
                    <div style={{fontSize:13.5,color:"var(--tx4)"}}>{s.date} · {s.time}–{s.end} · CPT {s.cpt}</div>
                  </div>
                  <Badge v="teal">Upcoming</Badge>
                </div>
                <div style={{background:"var(--bg2)",borderRadius:"var(--r-sm)",padding:"10px 13px",marginBottom:10,fontFamily:"monospace",fontSize:12.5,color:"var(--tx4)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{s.link}</div>
                <div style={{display:"flex",gap:9,flexWrap:"wrap"}}>
                  <Btn v={s.platform==="zoom"?"blue":"purple"} sz="sm" onClick={()=>alert(`Opening ${s.platform==="zoom"?"Zoom":"Microsoft Teams"} session for ${s.client}.

In the full platform, this will launch the HIPAA-compliant video call and start the session timer for billing documentation.`)}>
                    {s.platform==="zoom"?"📹 Launch Zoom":"🟣 Launch Teams"}
                  </Btn>
                  <Btn v="sec" sz="sm" onClick={()=>alert("Session link copied to clipboard.")}>Copy link</Btn>
                  <Btn v="sec" sz="sm" onClick={()=>alert("Reminder sent to client and family.")}>Send reminder</Btn>
                  <Btn v="ghost" sz="sm">Reschedule</Btn>
                </div>
              </div>
            ))}
          </Card>

          <Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:16}}>✅ Completed sessions — billing status</h2>
            <table style={{width:"100%",borderCollapse:"collapse"}}>
              <thead><tr>{["Client","Date","Time","Duration","CPT","Platform","Billed"].map(h=><TH key={h}>{h}</TH>)}</tr></thead>
              <tbody>
                {sessions.filter(s=>s.status==="completed").map((s,i)=>(
                  <tr key={i} onMouseEnter={e=>e.currentTarget.style.background="var(--bg2)"} onMouseLeave={e=>e.currentTarget.style.background="var(--card)"}>
                    <td style={{padding:"10px 13px",fontWeight:700,fontSize:14}}>{s.client}</td>
                    <td style={{padding:"10px 13px",fontSize:13.5}}>{s.date}</td>
                    <td style={{padding:"10px 13px",fontSize:13.5}}>{s.time}–{s.end}</td>
                    <td style={{padding:"10px 13px",fontSize:13.5}}>{s.duration}</td>
                    <td style={{padding:"10px 13px"}}><Badge v="gray" xs>{s.cpt}</Badge></td>
                    <td style={{padding:"10px 13px"}}>{s.platform==="zoom"?<ZoomBadge/>:<TeamsBadge/>}</td>
                    <td style={{padding:"10px 13px"}}>{s.billed?<Badge v="green" xs>✓ Billed</Badge>:<Badge v="amber" xs>Pending</Badge>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          <Card sx={{background:"#FFFBEB",border:"1.5px solid #FCD34D"}}>
            <h2 style={{fontSize:14,fontWeight:800,color:"#92400E",marginBottom:12}}>🔮 Future telehealth features</h2>
            {[
              {icon:"🔴",title:"Live session timer",desc:"Auto-starts when session launches. Stops at end. Populates start/end time in billing form."},
              {icon:"📋",title:"In-session notes",desc:"Side-by-side SOAP note editor while video is running. No alt-tabbing needed."},
              {icon:"🔔",title:"Automated reminders",desc:"SMS + email 48 hrs and 1 hr before — sent automatically to youth and family."},
              {icon:"📊",title:"Session analytics",desc:"Average duration, no-show rate, platform reliability metrics for quality improvement."},
              {icon:"🔒",title:"Waiting room management",desc:"Provider admits youth when ready. Family members join separate waiting room."},
              {icon:"📱",title:"Mobile join",desc:"Youth joins from their phone via EPSE-Thrive app — no separate Zoom/Teams install needed."},
              {icon:"🏥",title:"EHR session sync",desc:"Completed sessions auto-push to Epic/OHR with billing codes, time, and note reference."},
              {icon:"🤖",title:"AI session summary",desc:"Opt-in: auto-generate a draft SOAP summary from session transcript for provider review."},
            ].map(f=>(
              <div key={f.title} style={{display:"flex",gap:10,marginBottom:11,alignItems:"flex-start"}}>
                <span style={{fontSize:16,flexShrink:0}}>{f.icon}</span>
                <div><div style={{fontSize:13,fontWeight:700,color:"#78350F"}}>{f.title}</div><div style={{fontSize:12,color:"var(--tx4)",lineHeight:1.5}}>{f.desc}</div></div>
              </div>
            ))}
          </Card>

          <Card>
            <h2 style={{fontSize:14,fontWeight:800,marginBottom:12}}>🛡️ Telehealth compliance</h2>
            {[
              {l:"HIPAA BAA required",sub:"Before any PHI over video",c:"#B91C1C",done:false},
              {l:"Patient consent on file",sub:"Signed telehealth consent",c:"#047857",done:true},
              {l:"Secure connection",sub:"End-to-end encrypted session",c:"#047857",done:true},
              {l:"Modifier 95 or GT",sub:"Required on Medicaid claims",c:"#0C7A6A",done:true},
              {l:"POS code 10 or 02",sub:"Depends on patient location",c:"#0C7A6A",done:true},
              {l:"Alabama Medicaid policy",sub:"Admin Code 560-X-41",c:"#1D4ED8",done:true},
              {l:"CMS 1135 waiver awareness",sub:"PHE flexibilities may have changed",c:"#92400E",done:false},
            ].map((item,i)=>(
              <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:"1px solid var(--bdr-lt)"}}>
                <span style={{fontSize:15}}>{item.done?"✅":"⚠️"}</span>
                <div style={{flex:1}}><div style={{fontSize:13,fontWeight:700,color:item.done?item.c:"#B91C1C"}}>{item.l}</div><div style={{fontSize:11.5,color:"var(--tx5)"}}>{item.sub}</div></div>
              </div>
            ))}
          </Card>

          <Alert type="warning"><strong>Platform note:</strong> Telehealth launch buttons are demonstration features. Live integration requires a signed HIPAA BAA with Zoom or Microsoft, plus OAuth credentials configured in the EPSE-Thrive backend. Contact <strong>feliciasoodeen@epse2021.org</strong> for integration partnerships.</Alert>
        </div>
      </div>
    </div>
  );
};

const ApptPage=()=>{
  const[booked,setBooked]=useState({1:true});
  const[view,setView]=useState("upcoming");
  const HISTORY=[
    {date:"May 15, 2025",type:"Individual therapy (90837)",provider:"Dr. Williams",format:"Zoom telehealth",start:"3:30 PM",end:"4:30 PM",duration:"60 min",status:"Completed",billed:"✓ Billed"},
    {date:"May 8, 2025",type:"CSSR Screening (90791)",provider:"Dr. Williams",format:"In-office",start:"2:00 PM",end:"3:00 PM",duration:"60 min",status:"Completed",billed:"✓ Billed"},
    {date:"May 1, 2025",type:"Individual therapy (90837)",provider:"Dr. Williams",format:"Zoom telehealth",start:"3:30 PM",end:"4:30 PM",duration:"60 min",status:"Completed",billed:"✓ Billed"},
  ];
  return(
    <div className="pg">
      <EW>Appointment Scheduling & Telehealth</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>📅 Appointments</h1>
      <p style={{fontSize:15,color:"var(--tx4)",marginBottom:18}}>Schedule sessions, launch telehealth, and track billing-ready appointment records with start/end times and CPT codes.</p>

      <div style={{display:"flex",gap:9,marginBottom:22}}>
        <Btn v={view==="upcoming"?"pri":"sec"} onClick={()=>setView("upcoming")}>📅 Upcoming</Btn>
        <Btn v={view==="history"?"pri":"sec"} onClick={()=>setView("history")}>📋 Session history</Btn>
        <Btn v={view==="telehealth"?"pri":"sec"} onClick={()=>setView("telehealth")}>📹 Telehealth</Btn>
      </div>

      {view==="telehealth"&&(
        <div>
          <Alert type="info" style={{marginBottom:16}}>Launch Zoom or Microsoft Teams sessions directly from this screen. See the Telehealth page for full platform setup and compliance details.</Alert>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:14,marginBottom:18}}>
            {[{client:"Jordan T.",date:"Thu May 22",time:"3:30–4:30 PM",cpt:"90837",platform:"zoom"},{client:"K.R.",date:"Mon May 26",time:"11:00–11:45 AM",cpt:"90834",platform:"teams"},{client:"D.B.",date:"Tue May 27",time:"2:00–3:00 PM",cpt:"90837",platform:"zoom"}].map((s,i)=>(
              <Card key={i} sx={{border:`1.5px solid ${s.platform==="zoom"?"#7DD3FC":"#C4B5FD"}`,background:s.platform==="zoom"?"#F0F9FF":"#F5F3FF"}}>
                <div style={{fontSize:15,fontWeight:800,marginBottom:4}}>{s.client}</div>
                <div style={{fontSize:13,color:"var(--tx4)",marginBottom:8}}>{s.date} · {s.time}</div>
                <div style={{marginBottom:10}}><Badge v="gray" xs>CPT {s.cpt}</Badge></div>
                <Btn v={s.platform==="zoom"?"blue":"purple"} full sz="sm" onClick={()=>alert(`Launching ${s.platform==="zoom"?"Zoom":"Teams"} for ${s.client}.

Future feature: session timer starts automatically and populates start/end time in billing form.`)}>
                  {s.platform==="zoom"?"📹 Join Zoom":"🟣 Join Teams"}
                </Btn>
              </Card>
            ))}
          </div>
        </div>
      )}

      {view==="upcoming"&&(
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:22}}>
          <div>
            <Card sx={{background:"#EDFAF6",border:"2px solid var(--teal-mid)",marginBottom:18}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}>
                <h2 style={{fontSize:15,fontWeight:800,color:"var(--teal-h)"}}>📍 Next session — confirmed</h2>
                <Badge v="teal">Telehealth ✓</Badge>
              </div>
              <div style={{fontSize:19,fontWeight:900,marginBottom:4}}>Thursday, May 22 — 3:30 PM–4:30 PM</div>
              <div style={{fontSize:13.5,color:"var(--teal-h)",marginBottom:4}}>Dr. Marcus Williams · Zoom telehealth · 60 min</div>
              <div style={{fontSize:12.5,color:"var(--tx5)",marginBottom:14}}>CPT 90837 · Mod. 95 · POS 10 · ICD-10 F41.1</div>
              <div style={{display:"flex",gap:8}}><Btn v="blue" sz="sm" onClick={()=>alert("Launching Zoom session. (Future: live timer starts for billing documentation.)")}>📹 Join Zoom</Btn><Btn v="sec" sz="sm">Reschedule</Btn></div>
            </Card>
            <Card>
              <h2 style={{fontSize:15,fontWeight:800,marginBottom:14}}>📋 Book a new session</h2>
              <label style={{display:"block",fontSize:13.5,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Session type</label>
              <select style={{...iSt,marginBottom:12}} onFocus={iFoc} onBlur={iBlr}>
                <option>Individual therapy — CPT 90837 (60 min)</option>
                <option>Individual therapy — CPT 90834 (45 min)</option>
                <option>Individual therapy — CPT 90832 (30 min)</option>
                <option>CSSR Screening — CPT 90791 (60 min)</option>
                <option>Trauma Screening (45 min)</option>
                <option>Family therapy — CPT 90847 (50 min)</option>
                <option>Brief check-in (30 min)</option>
              </select>
              <label style={{display:"block",fontSize:13.5,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Telehealth platform</label>
              <select style={{...iSt,marginBottom:14}} onFocus={iFoc} onBlur={iBlr}>
                <option>📹 Zoom (HIPAA-compliant)</option>
                <option>🟣 Microsoft Teams</option>
                <option>🏢 In-person / office</option>
                <option>🏫 School-based</option>
              </select>
              {[{id:1,d:"Thu May 22",t:"3:30–4:30 PM",f:"Zoom",cpt:"90837"},{id:2,d:"Mon May 26",t:"11:00–11:45 AM",f:"Teams",cpt:"90834"},{id:3,d:"Tue May 27",t:"2:00–3:00 PM",f:"Zoom",cpt:"90837"}].map(a=>(
                <div key={a.id} onClick={()=>!booked[a.id]&&setBooked(p=>({...p,[a.id]:true}))} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 14px",borderRadius:"var(--r-sm)",border:`2px solid ${booked[a.id]?"var(--teal)":"var(--bdr)"}`,background:booked[a.id]?"#EDFAF6":"var(--card)",marginBottom:8,cursor:booked[a.id]?"default":"pointer",transition:"all .15s"}}>
                  <div>
                    <div style={{fontSize:14,fontWeight:700}}>{a.d} · {a.t}</div>
                    <div style={{fontSize:12,color:"var(--tx5)"}}>{a.f} · CPT {a.cpt}</div>
                  </div>
                  {booked[a.id]?<Badge v="teal">Booked</Badge>:<Btn v="pri" sz="sm">Select</Btn>}
                </div>
              ))}
            </Card>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:16}}>
            <Card>
              <h2 style={{fontSize:14,fontWeight:800,marginBottom:12}}>🔔 Reminder settings</h2>
              {[{l:"SMS to youth",d:"48 hrs + 1 hr before session",on:true},{l:"Email to parent/guardian",d:"48 hrs before with telehealth link",on:true},{l:"In-app notification",d:"1 hour before session",on:true},{l:"Provider calendar invite",d:"Google / Outlook sync",on:false}].map((r,i,a)=>(
                <div key={i} style={{display:"flex",gap:12,alignItems:"flex-start",padding:"10px 0",borderBottom:i<a.length-1?"1px solid var(--bdr-lt)":"none"}}>
                  <div style={{width:24,height:24,borderRadius:99,border:`2px solid ${r.on?"var(--teal)":"var(--bdr)"}`,background:r.on?"var(--teal)":"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:1}}>
                    {r.on&&<span style={{color:"white",fontSize:12,fontWeight:900}}>✓</span>}
                  </div>
                  <div><div style={{fontSize:13.5,fontWeight:700}}>{r.l}</div><div style={{fontSize:12.5,color:"var(--tx4)"}}>{r.d}</div></div>
                </div>
              ))}
            </Card>
            <Alert type="info">📹 Telehealth sessions automatically populate start and end times in the session note for compliant Medicaid billing. Go to <strong>Telehealth page</strong> for full platform setup.</Alert>
          </div>
        </div>
      )}

      {view==="history"&&(
        <Card>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <h2 style={{fontSize:16,fontWeight:800}}>📋 Session history — billing-ready records</h2>
            <Btn v="sec" sz="sm">Export to billing system</Btn>
          </div>
          <Alert type="mint" style={{marginBottom:16}}>All sessions include start time, end time, duration, CPT code, telehealth platform, and billing status for Medicaid and insurance claims.</Alert>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead><tr>{["Date","Session type","Provider","Format","Start","End","Duration","CPT","Billed"].map(h=><TH key={h}>{h}</TH>)}</tr></thead>
            <tbody>
              {HISTORY.map((s,i)=>(
                <tr key={i} onMouseEnter={e=>e.currentTarget.style.background="var(--bg2)"} onMouseLeave={e=>e.currentTarget.style.background="var(--card)"}>
                  <td style={{padding:"11px 13px",fontWeight:700,fontSize:14}}>{s.date}</td>
                  <td style={{padding:"11px 13px",fontSize:13}}>{s.type}</td>
                  <td style={{padding:"11px 13px",fontSize:13}}>{s.provider}</td>
                  <td style={{padding:"11px 13px",fontSize:13}}>{s.format}</td>
                  <td style={{padding:"11px 13px",fontSize:13,fontFamily:"monospace"}}>{s.start}</td>
                  <td style={{padding:"11px 13px",fontSize:13,fontFamily:"monospace"}}>{s.end}</td>
                  <td style={{padding:"11px 13px"}}><Badge v="gray" xs>{s.duration}</Badge></td>
                  <td style={{padding:"11px 13px"}}><Badge v="blue" xs>{(s.type.split(/[^0-9]/).find(x=>x.length===5))||"—"}</Badge></td>
                  <td style={{padding:"11px 13px"}}><Badge v="green" xs>{s.billed}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
};

const AnalyticsPage=()=>{
  const[popFilter,setPopFilter]=useState("All");
  const[ageFilter,setAgeFilter]=useState("All");
  const[vetFilter,setVetFilter]=useState(false);
  return(
  <div className="pg">
    <EW>Administrator Dashboard · EPSE Enterprises LLC</EW>
    <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>📊 Program analytics & impact</h1>
    <Alert type="success" style={{marginBottom:16}}><strong>Data period:</strong> January–May 2025 · Jefferson, Shelby, Madison counties · HIPAA Safe Harbor de-identification standards applied.</Alert>
    {/* Population / age / veteran filters */}
    <Card sx={{marginBottom:20,padding:"14px 18px"}}>
      <div style={{display:"flex",gap:14,alignItems:"center",flexWrap:"wrap"}}>
        <span style={{fontSize:13,fontWeight:700,color:"var(--tx4)"}}>Filter analytics:</span>
        <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
          {["All","EARLY_YOUTH","MIDDLE_YOUTH","OLDER_YOUTH","ADULT","VETERAN"].map(f=>(
            <button key={f} onClick={()=>setPopFilter(f)} style={{padding:"5px 12px",borderRadius:99,fontSize:12,fontWeight:700,border:`1.5px solid ${popFilter===f?"var(--teal)":"var(--bdr)"}`,background:popFilter===f?"var(--teal)":"var(--card)",color:popFilter===f?"white":"var(--tx3)",cursor:"pointer",fontFamily:"inherit"}}>
              {f==="All"?"All populations":POPULATION_META[f]?`${POPULATION_META[f].icon} ${POPULATION_META[f].label}`:f}
            </button>
          ))}
        </div>
        <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
          {[["All ages","All"],["10–14","10-14"],["15–17","15-17"],["18–24","18-24"],["25+","25+"]].map(([l,v])=>(
            <button key={v} onClick={()=>setAgeFilter(v)} style={{padding:"5px 12px",borderRadius:99,fontSize:12,fontWeight:700,border:`1.5px solid ${ageFilter===v?"var(--blue)":"var(--bdr)"}`,background:ageFilter===v?"var(--blue)":"var(--card)",color:ageFilter===v?"white":"var(--tx3)",cursor:"pointer",fontFamily:"inherit"}}>{l}</button>
          ))}
        </div>
        <label style={{display:"flex",alignItems:"center",gap:7,cursor:"pointer",fontSize:13,fontWeight:700}}>
          <input type="checkbox" checked={vetFilter} onChange={e=>setVetFilter(e.target.checked)} style={{accentColor:"#B91C1C",width:15,height:15}}/>
          <span>🎖️ Veterans only</span>
        </label>
        {(popFilter!=="All"||ageFilter!=="All"||vetFilter)&&(
          <button onClick={()=>{setPopFilter("All");setAgeFilter("All");setVetFilter(false);}} style={{background:"var(--red-lt)",border:"1px solid var(--red-lt)",borderRadius:99,padding:"5px 12px",cursor:"pointer",fontSize:12,fontWeight:700,color:"var(--red)",fontFamily:"inherit"}}>✕ Clear filters</button>
        )}
      </div>
      {(popFilter!=="All"||ageFilter!=="All"||vetFilter)&&(
        <div style={{marginTop:10,fontSize:13,color:"var(--tx4)"}}>
          Showing filtered data — in full platform, all charts update dynamically based on selection.
          {popFilter!=="All"&&<Badge v="teal" xs style={{marginLeft:8}}>{POPULATION_META[popFilter]?.label}</Badge>}
          {ageFilter!=="All"&&<Badge v="blue" xs style={{marginLeft:4}}>Ages {ageFilter}</Badge>}
          {vetFilter&&<Badge v="red" xs style={{marginLeft:4}}>🎖️ Veterans</Badge>}
        </div>
      )}
    </Card>
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14,marginBottom:20}}>
      <Stat value="4,280" label="Clients served YTD" delta="↑ 34% vs last year" up icon="👥" accent="#0C7A6A" bg="#EDFAF6"/>
      <Stat value="3.2 days" label="Median time to match" delta="↓ from 5.1 days" up icon="⚡" accent="#1D4ED8" bg="#EFF6FF"/>
      <Stat value="88%" label="Referrals matched" delta="↑ 12 pts since launch" up icon="✓" accent="#047857" bg="#ECFDF5"/>
      <Stat value="642" label="Screenings completed" delta="C-SSRS + Trauma" up icon="🧪" accent="#92400E" bg="#FFFBEB"/>
    </div>

    {/* REC E: Population breakdown chart */}
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18,marginBottom:22}}>
      <Card>
        <h2 style={{fontSize:16,fontWeight:800,marginBottom:16}}>👥 Referrals by population type</h2>
        {[
          {pop:"EARLY_YOUTH",  n:1842,pct:43},
          {pop:"MIDDLE_YOUTH", n:1198,pct:28},
          {pop:"OLDER_YOUTH",  n:642, pct:15},
          {pop:"ADULT",        n:385, pct:9},
          {pop:"VETERAN",      n:213, pct:5},
        ].map(r=>{
          const m=POPULATION_META[r.pop];
          return(
            <div key={r.pop} style={{marginBottom:13}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
                <div style={{display:"flex",alignItems:"center",gap:7}}>
                  <span style={{fontSize:16}}>{m.icon}</span>
                  <span style={{fontSize:14,fontWeight:600}}>{m.label}</span>
                </div>
                <div style={{display:"flex",gap:8,alignItems:"center"}}>
                  <span style={{fontSize:13.5,fontWeight:800,color:m.color}}>{r.n.toLocaleString()}</span>
                  <Badge v="gray" xs>{r.pct}%</Badge>
                </div>
              </div>
              <Bar pct={r.pct} color={m.color} h={9}/>
            </div>
          );
        })}
      </Card>
      <Card>
        <h2 style={{fontSize:16,fontWeight:800,marginBottom:16}}>🎖️ Veteran & military-connected</h2>
        {[
          {label:"Veterans served",n:"213",pct:5,c:"#B91C1C"},
          {label:"Military-connected family",n:"89",pct:2,c:"#92400E"},
          {label:"VA referrals coordinated",n:"142",pct:67,c:"#7F1D1D"},
          {label:"TRICARE billed",n:"98",pct:46,c:"#B91C1C"},
          {label:"Veterans Crisis Line referrals",n:"31",pct:15,c:"#7F1D1D"},
        ].map(s=>(
          <div key={s.label} style={{marginBottom:12}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:14,marginBottom:5}}>
              <span style={{fontWeight:600}}>{s.label}</span>
              <span style={{fontWeight:800,color:s.c}}>{s.n}</span>
            </div>
            <Bar pct={s.pct} color={s.c} h={7}/>
          </div>
        ))}
        <HR my={12}/>
        <Alert type="warning">🎖️ Veterans Crisis Line: call or text 988, then press 1. Available 24/7 for veterans.</Alert>
      </Card>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:20,marginBottom:20}}>
      <Card>
        <h2 style={{fontSize:16,fontWeight:800,marginBottom:18}}>📥 Referral sources</h2>
        {[{l:"School counselors",pct:43,n:"1,842",c:"#0C7A6A"},{l:"Family / caregiver",pct:28,n:"1,198",c:"#1D4ED8"},{l:"Pediatric providers",pct:16,n:"684",c:"#047857"},{l:"Self-referral (youth)",pct:8,n:"342",c:"#92400E"},{l:"Community orgs",pct:5,n:"214",c:"#6B7280"}].map(s=>(
          <div key={s.l} style={{marginBottom:14}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:14,marginBottom:5}}><span style={{fontWeight:600}}>{s.l}</span><span style={{fontWeight:800,color:s.c}}>{s.n} ({s.pct}%)</span></div>
            <Bar pct={s.pct} color={s.c} h={8}/>
          </div>
        ))}
      </Card>
      <Card>
        <h2 style={{fontSize:16,fontWeight:800,marginBottom:18}}>🧪 C-SSRS screening outcomes</h2>
        {[{l:"CSSRS Score 0 (no ideation)",pct:72,c:"#047857"},{l:"CSSRS Score 1–2 (low risk)",pct:18,c:"#0C7A6A"},{l:"CSSRS Score 3–4 (high risk)",pct:7,c:"#92400E"},{l:"CSSRS Score 5–6 (imminent risk)",pct:3,c:"#B91C1C"}].map(s=>(
          <div key={s.l} style={{marginBottom:14}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:14,marginBottom:5}}><span style={{fontWeight:600}}>{s.l}</span><span style={{fontWeight:800,color:s.c}}>{s.pct}%</span></div>
            <Bar pct={s.pct} color={s.c} h={8}/>
          </div>
        ))}
      </Card>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16}}>
      <Card>
        <h2 style={{fontSize:15,fontWeight:800,marginBottom:16}}>⏱️ Time-to-care trend</h2>
        <div style={{display:"flex",alignItems:"flex-end",gap:8,height:70}}>
          {[{val:"5.8d",h:56,l:"Jan",c:"#CBD5E1"},{val:"5.1d",h:48,l:"Feb",c:"#CBD5E1"},{val:"4.2d",h:38,l:"Mar",c:"#7DD3FC"},{val:"3.7d",h:32,l:"Apr",c:"#0C7A6A"},{val:"3.2d",h:26,l:"May",c:"#0C7A6A"}].map((b,i)=>(
            <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
              <div style={{fontSize:11,fontWeight:700,color:"var(--tx4)"}}>{b.val}</div>
              <div style={{width:"100%",height:b.h,background:b.c,borderRadius:"4px 4px 0 0"}}/>
              <div style={{fontSize:10,color:"var(--tx5)"}}>{b.l}</div>
            </div>
          ))}
        </div>
      </Card>
      <Card>
        <h2 style={{fontSize:15,fontWeight:800,marginBottom:16}}>🌍 Equity & access</h2>
        {[{l:"Medicaid / ALL Kids",pct:61,c:"#0C7A6A"},{l:"Private insurance",pct:27,c:"#1D4ED8"},{l:"Uninsured / sliding scale",pct:9,c:"#92400E"},{l:"Rural zip codes",pct:38,c:"#047857"}].map(e=>(
          <div key={e.l} style={{marginBottom:12}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:14,marginBottom:5}}><span>{e.l}</span><span style={{fontWeight:800}}>{e.pct}%</span></div>
            <Bar pct={e.pct} color={e.c} h={7}/>
          </div>
        ))}
      </Card>
      <Card>
        <h2 style={{fontSize:15,fontWeight:800,marginBottom:16}}>🎯 Outcomes snapshot</h2>
        {[{l:"Completed initial session",pct:79,c:"#047857"},{l:"Engaged at 90 days",pct:68,c:"#0C7A6A"},{l:"Improved wellness score",pct:74,c:"#1D4ED8"},{l:"Safety plan completion",pct:91,c:"#92400E"}].map(o=>(
          <div key={o.l} style={{marginBottom:12}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:14,marginBottom:5}}><span>{o.l}</span><span style={{fontWeight:800,color:o.c}}>{o.pct}%</span></div>
            <Bar pct={o.pct} color={o.c} h={7}/>
          </div>
        ))}
      </Card>
    </div>
  </div>
);
};
const CaregiverTipsPage=()=>(
  <div className="pg">
    <EW>Caregiver Support — What to Say & Do</EW>
    <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>🧡 Caregiver tip sheet</h1>
    <p style={{fontSize:15,color:"var(--tx4)",marginBottom:22}}>Practical guidance for parents and caregivers supporting a youth in mental health care. You don't have to have all the answers — showing up is enough.</p>

    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:22,marginBottom:22}}>
      <Card sx={{background:"#FFF5F5",border:"2px solid #FCA5A5"}}>
        <h2 style={{fontSize:17,fontWeight:800,color:"#B91C1C",marginBottom:16}}>🚨 If your child is in crisis right now</h2>
        {[
          {title:"Stay calm and stay present",desc:"Sit near them. Speak slowly and gently. Your calm helps regulate their nervous system."},
          {title:"Ask directly about suicidal thoughts",desc:"Research shows asking this question directly does NOT plant the idea. It opens the door to help."},
          {title:"Listen without judgment",desc:"Do not minimize or problem-solve right away. Avoid saying they have so much to be grateful for. Just listen."},
          {title:"Remove access to means",desc:"Quietly secure medications, sharp objects, and firearms if there is any safety concern."},
          {title:"Call 988 together",desc:"You can call 988 together with your child. You can also call on their behalf if they will not call themselves."},
          {title:"If in immediate danger: call 911",desc:"Tell the dispatcher your child is experiencing a mental health crisis. Request a mental health co-responder if available."},
        ].map((t,i)=>(
          <div key={i} style={{display:"flex",gap:11,marginBottom:14,alignItems:"flex-start"}}>
            <div style={{width:24,height:24,borderRadius:"50%",background:"#B91C1C",color:"white",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:900,flexShrink:0,marginTop:2}}>{i+1}</div>
            <div><div style={{fontSize:14,fontWeight:800,color:"#7F1D1D",marginBottom:3}}>{t.title}</div><div style={{fontSize:13.5,color:"#374151",lineHeight:1.6}}>{t.desc}</div></div>
          </div>
        ))}
        <div style={{padding:"12px 15px",background:"#B91C1C",borderRadius:"var(--r-sm)",marginTop:4}}>
          <div style={{fontSize:14,fontWeight:900,color:"white",marginBottom:3}}>Crisis resources</div>
          <div style={{fontSize:13.5,color:"rgba(255,255,255,.9)"}}>Call or text <strong>988</strong> · Text HOME to <strong>741741</strong> · Call <strong>911</strong></div>
        </div>
      </Card>

      <Card sx={{background:"#ECFDF5",border:"2px solid #6EE7B7"}}>
        <h2 style={{fontSize:17,fontWeight:800,color:"#047857",marginBottom:16}}>💬 What to say — helpful phrases</h2>
        {[
          {do:"I am here for you, no matter what.",why:"Communicates unconditional support without pressure."},
          {do:"Can you tell me more about how you are feeling?",why:"Opens the conversation without making assumptions."},
          {do:"I may not understand everything, but I want to try.",why:"Acknowledges the gap while showing willingness."},
          {do:"You do not have to go through this alone.",why:"Reduces isolation, which is a key risk factor."},
          {do:"It is okay to not be okay.",why:"Validates their experience without rushing to fix it."},
          {do:"Thank you for telling me. That took courage.",why:"Rewards disclosure and makes future openness more likely."},
        ].map((p,i)=>(
          <div key={i} style={{padding:"11px 13px",borderRadius:"var(--r-sm)",background:"white",border:"1px solid #6EE7B7",marginBottom:9}}>
            <div style={{fontSize:14,fontWeight:800,color:"#047857",marginBottom:3}}>✓ {p.do}</div>
            <div style={{fontSize:13,color:"var(--tx4)"}}>{p.why}</div>
          </div>
        ))}
      </Card>
    </div>

    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:22,marginBottom:22}}>
      <Card>
        <h2 style={{fontSize:16,fontWeight:800,color:"#B91C1C",marginBottom:14}}>🚫 What NOT to say</h2>
        {[
          ["Just cheer up or snap out of it","Implies they can control it — they can't. Mental illness is not a choice."],
          ["You have nothing to be sad about","Invalidates their experience and shuts down conversation."],
          ["Other kids have it worse","Comparative suffering is never helpful. Pain is not a competition."],
          ["Are you doing this for attention","Even if true, attention-seeking is a cry for help — respond to the need."],
          ["Promise me you will not do anything","Promises under distress are unreliable and create shame if broken."],
          ["I did not raise you this way","Shame and guilt deepen depression and increase isolation."],
        ].map(([what,why],i)=>(
          <div key={i} style={{display:"flex",gap:10,marginBottom:11,alignItems:"flex-start"}}>
            <span style={{color:"#B91C1C",fontSize:15,flexShrink:0,marginTop:1}}>✗</span>
            <div><div style={{fontSize:14,fontWeight:700,color:"#7F1D1D",marginBottom:2}}>{what}</div><div style={{fontSize:13,color:"var(--tx4)"}}>{why}</div></div>
          </div>
        ))}
      </Card>

      <div style={{display:"flex",flexDirection:"column",gap:18}}>
        <Card sx={{background:"#EFF6FF",border:"1.5px solid #93C5FD"}}>
          <h2 style={{fontSize:16,fontWeight:800,color:"#1D4ED8",marginBottom:14}}>📚 Understanding teen mental health</h2>
          {[
            {e:"🧠",t:"The teen brain is still developing",d:"The prefrontal cortex (decision-making, emotion regulation) isn't fully formed until age 25. Teens aren't being dramatic — their brains genuinely feel things more intensely."},
            {e:"😔",t:"Depression looks different in teens",d:"Less sadness, more irritability, withdrawal, anger, and physical complaints (stomachaches, headaches). School avoidance is a major red flag."},
            {e:"📱",t:"Social media impact is real",d:"Research links heavy social media use to increased anxiety and depression in adolescents — particularly girls. Monitor use without over-restricting."},
            {e:"🌙",t:"Sleep is medicine",d:"Teens need 8–10 hours. Sleep deprivation looks identical to depression and anxiety. Protect sleep before adding therapy."},
          ].map(t=>(
            <div key={t.t} style={{display:"flex",gap:10,marginBottom:12,alignItems:"flex-start"}}>
              <span style={{fontSize:18,flexShrink:0}}>{t.e}</span>
              <div><div style={{fontSize:14,fontWeight:700,color:"#1D4ED8",marginBottom:2}}>{t.t}</div><div style={{fontSize:13,color:"var(--tx3)",lineHeight:1.55}}>{t.d}</div></div>
            </div>
          ))}
        </Card>
        <Card sx={{background:"#F5F3FF",border:"1.5px solid #C4B5FD"}}>
          <h2 style={{fontSize:15,fontWeight:800,color:"#5B21B6",marginBottom:12}}>🤝 Alabama caregiver resources</h2>
          {[
            {n:"NAMI Alabama Family Support Group",c:"Free peer support for families — namialabama.org"},
            {n:"Alabama Parent Support Line",c:"1-800-310-7468 · Mon–Fri 8 AM–5 PM"},
            {n:"AL Dept. of Mental Health Family Guide",c:"admh.alabama.gov/family-resources"},
            {n:"Jefferson County BH Family Services",c:"(205) 930-9200 · Sliding scale available"},
          ].map(r=>(
            <div key={r.n} style={{padding:"10px 12px",borderRadius:"var(--r-sm)",background:"white",border:"1px solid #C4B5FD",marginBottom:8}}>
              <div style={{fontSize:13.5,fontWeight:700,color:"#5B21B6"}}>{r.n}</div>
              <div style={{fontSize:12.5,color:"var(--tx5)"}}>{r.c}</div>
            </div>
          ))}
        </Card>
      </div>
    </div>

    <Alert type="danger">🚨 <strong>If your child is in immediate danger:</strong> Call <strong>911</strong> or go to your nearest emergency room. Tell them it is a psychiatric emergency. You can also call <strong>988</strong> for guidance on how to safely help your child.</Alert>
  </div>
);

// ══════════════════════════════════════════════════════════
// REC 12 — SCHOOL COUNSELOR QUICK SUBMIT (3-field rapid referral)
// ══════════════════════════════════════════════════════════
const QuickReferralPage=()=>{
  const[step,setStep]=useState(1);
  const[form,setForm]=useState({name:"",grade:"",dob:"",veteran:false,concern:"",urgent:false,consent:"verbal"});
  const[done,setDone]=useState(false);
  const concerns=["Anxiety / worry","Depression / mood","School avoidance","Suicidality concern","Trauma / PTSD","Partner / dating violence","Gang involvement / safety","Substance use","Family crisis","General wellness"];
  if(done) return(
    <div className="pg" style={{display:"flex",alignItems:"center",justifyContent:"center",minHeight:460}}>
      <Card sx={{maxWidth:480,textAlign:"center",padding:"52px 44px"}}>
        <div style={{fontSize:56,marginBottom:16}}>⚡</div>
        <h2 style={{fontSize:24,fontWeight:900,marginBottom:8}}>Quick referral submitted!</h2>
        <div style={{marginBottom:16}}><Badge v={form.urgent?"red":"teal"}>{form.urgent?"🔴 Urgent — 48 hr response":"✓ Routine — 5 day response"}</Badge></div>
        <p style={{color:"var(--tx4)",marginBottom:20,lineHeight:1.65}}>Referral ID: <strong>EC-2025-{Math.floor(Math.random()*100+500)}</strong><br/>A care coordinator will contact you by end of business day.</p>
        <Alert type="success">Confirmation sent to your school email. Full details can be added later in the complete referral form.</Alert>
        <div style={{height:20}}/>
        <div style={{display:"flex",gap:9}}>
          <Btn v="pri" full onClick={()=>{setDone(false);setStep(1);setForm({name:"",grade:"",concern:"",urgent:false,consent:"verbal"});}}>Submit another</Btn>
        </div>
      </Card>
    </div>
  );
  return(
    <div className="pg">
      <EW>School Counselor — Quick Referral</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>⚡ Quick referral — 60 seconds</h1>
      <p style={{fontSize:15,color:"var(--tx4)",marginBottom:18}}>3 steps. Submit a referral in under a minute. Full details can be added later. For complex cases use the <strong>Full Referral Form</strong>.</p>
      <Alert type="info" style={{marginBottom:20}}>FERPA notice: Enter only the minimum information needed. Parental consent will be requested before clinical sharing. All data is encrypted.</Alert>

      <div style={{maxWidth:580,margin:"0 auto"}}>
        {/* Step indicator */}
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:28}}>
          {[{n:1,l:"Student"},{n:2,l:"Concern"},{n:3,l:"Consent"}].map((s,i)=>(
            <React.Fragment key={s.n}>
              {i>0&&<div style={{flex:1,height:2,background:step>s.n?"var(--teal)":"var(--bdr)"}}/>}
              <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
                <div style={{width:36,height:36,borderRadius:"50%",background:step>s.n?"var(--teal)":step===s.n?"white":"var(--bg2)",border:`2.5px solid ${step>=s.n?"var(--teal)":"var(--bdr)"}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:800,color:step>s.n?"white":step===s.n?"var(--teal)":"var(--tx5)",boxShadow:step===s.n?"0 0 0 5px rgba(12,122,106,.15)":"none"}}>
                  {step>s.n?"✓":s.n}
                </div>
                <div style={{fontSize:11,fontWeight:700,color:step>=s.n?"var(--teal)":"var(--tx5)"}}>{s.l}</div>
              </div>
            </React.Fragment>
          ))}
        </div>

        {step===1&&(
          <Card>
            <h2 style={{fontSize:17,fontWeight:800,marginBottom:20}}>Step 1 — Who are you referring?</h2>
            <label style={{display:"block",fontSize:14,fontWeight:700,color:"var(--tx3)",marginBottom:6}}>Client name or initials <span style={{color:"var(--red)",fontSize:12}}>*</span></label>
            <input value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="e.g. J.T. or Jordan T." style={{...iSt,marginBottom:14}} onFocus={iFoc} onBlur={iBlr}/>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14}}>
              <div>
                <label style={{display:"block",fontSize:14,fontWeight:700,color:"var(--tx3)",marginBottom:6}}>Date of birth <span style={{color:"var(--red)",fontSize:12}}>*</span></label>
                <input type="date" value={form.dob||""} onChange={e=>setForm(f=>({...f,dob:e.target.value}))} style={iSt} onFocus={iFoc} onBlur={iBlr}/>
                {form.dob&&(()=>{const a=calcAge(form.dob);const pop=a!==null?getPopulation(a,form.veteran||false):null;return a!==null?<div style={{marginTop:5,display:"flex",gap:7,alignItems:"center"}}><span style={{fontSize:12.5,color:"var(--teal)",fontWeight:700}}>Age {a}</span>{pop&&<PopBadge pop={pop} xs/>}</div>:null;})()}
              </div>
              <div>
                <label style={{display:"block",fontSize:14,fontWeight:700,color:"var(--tx3)",marginBottom:6}}>Grade level <span style={{fontSize:12,fontWeight:400,color:"var(--tx5)"}}>(if applicable)</span></label>
                {(()=>{const a=form.dob?calcAge(form.dob):null;const pop=a?getPopulation(a,false):null;const showGrade=!pop||showSchoolFields(pop);return showGrade?(<div style={{display:"flex",gap:6,flexWrap:"wrap"}}>{["6th","7th","8th","9th","10th","11th","12th"].map(g=>(<button key={g} onClick={()=>setForm(f=>({...f,grade:g}))} style={{padding:"6px 12px",borderRadius:99,border:`2px solid ${form.grade===g?"var(--teal)":"var(--bdr)"}`,background:form.grade===g?"var(--teal)":"var(--card)",color:form.grade===g?"white":"var(--tx2)",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>{g}</button>))}</div>):(<div style={{padding:"10px 12px",borderRadius:"var(--r-sm)",background:"var(--bg2)",fontSize:13,color:"var(--tx5)"}}>Not applicable for {POPULATION_META[pop]?.label}</div>);})()}
              </div>
            </div>
            <label style={{display:"flex",alignItems:"center",gap:10,padding:"11px 14px",borderRadius:"var(--r-sm)",border:`1.5px solid ${"#FCA5A5"}`,background:"#FFF5F5",cursor:"pointer",marginBottom:12}}>
              <input type="checkbox" checked={form.veteran||false} onChange={e=>setForm(f=>({...f,veteran:e.target.checked}))} style={{accentColor:"#B91C1C",width:16,height:16}}/>
              <div><div style={{fontSize:14,fontWeight:700,color:"#7F1D1D"}}>🎖️ Veteran or military-connected</div><div style={{fontSize:12,color:"var(--tx5)"}}>Assigns Veteran population category (age 18+)</div></div>
            </label>
            <label style={{display:"flex",alignItems:"center",gap:10,padding:"13px 15px",borderRadius:"var(--r-sm)",border:`2px solid ${form.urgent?"#B91C1C":"var(--bdr)"}`,background:form.urgent?"#FFF5F5":"var(--card)",cursor:"pointer",marginBottom:20}}>
              <input type="checkbox" checked={form.urgent} onChange={e=>setForm(f=>({...f,urgent:e.target.checked}))} style={{accentColor:"#B91C1C",width:18,height:18}}/>
              <div><div style={{fontSize:14.5,fontWeight:700,color:form.urgent?"#B91C1C":"var(--tx2)"}}>🔴 This is urgent — client needs contact within 48 hours</div><div style={{fontSize:12.5,color:"var(--tx5)"}}>Check if you have safety concerns, active crisis, or immediate need</div></div>
            </label>
            <Btn v="pri" full sz="lg" disabled={!form.name||!form.dob} onClick={()=>setStep(2)}>Next — add concern →</Btn>
          </Card>
        )}
        {step===2&&(
          <Card>
            <h2 style={{fontSize:17,fontWeight:800,marginBottom:20}}>Step 2 — What is the concern?</h2>
            <p style={{fontSize:14,color:"var(--tx4)",marginBottom:14}}>Select the primary concern. You can add more detail after submission.</p>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginBottom:20}}>
              {concerns.map(c=>(
                <button key={c} onClick={()=>setForm(f=>({...f,concern:c}))} style={{padding:"11px 13px",borderRadius:"var(--r-sm)",border:`2px solid ${form.concern===c?"var(--teal)":"var(--bdr)"}`,background:form.concern===c?"#EDFAF6":"var(--card)",color:form.concern===c?"var(--teal-h)":"var(--tx2)",fontSize:13.5,fontWeight:form.concern===c?800:500,cursor:"pointer",fontFamily:"inherit",textAlign:"left",transition:"all .14s"}}>
                  {form.concern===c?"✓ ":""}{c}
                </button>
              ))}
            </div>
            <div style={{display:"flex",gap:9}}>
              <Btn v="sec" onClick={()=>setStep(1)}>← Back</Btn>
              <Btn v="pri" full sz="lg" disabled={!form.concern} onClick={()=>setStep(3)}>Next — confirm consent →</Btn>
            </div>
          </Card>
        )}
        {step===3&&(
          <Card>
            <h2 style={{fontSize:17,fontWeight:800,marginBottom:20}}>Step 3 — Confirm consent</h2>
            <div style={{padding:"14px 16px",borderRadius:"var(--r-sm)",background:"var(--bg2)",border:"1px solid var(--bdr)",marginBottom:18}}>
              <div style={{fontSize:13.5,fontWeight:700,marginBottom:4}}>Referral summary</div>
              <div style={{fontSize:14,color:"var(--tx2)"}}>Student: <strong>{form.name}</strong>{form.grade&&` · Grade ${form.grade}`}</div>
              <div style={{fontSize:14,color:"var(--tx2)"}}>Concern: <strong>{form.concern}</strong></div>
              <div style={{fontSize:14,color:form.urgent?"#B91C1C":"var(--green)",fontWeight:700}}>{form.urgent?"🔴 Urgent — 48 hr response needed":"✓ Routine — 5 business day response"}</div>
            </div>
            <div style={{marginBottom:18}}>
              {[{v:"verbal",t:"Parent/guardian verbal consent obtained",d:"Written consent will follow within 5 business days"},{v:"written",t:"Written consent on file",d:"Signed form in student record"},{v:"emergency",t:"Emergency exception",d:"Imminent safety concern — FERPA emergency exception applies"}].map(c=>(
                <label key={c.v} onClick={()=>setForm(f=>({...f,consent:c.v}))} style={{display:"flex",gap:10,padding:"11px 13px",borderRadius:"var(--r-sm)",border:`2px solid ${form.consent===c.v?"var(--teal)":"var(--bdr)"}`,background:form.consent===c.v?"#EDFAF6":"var(--card)",cursor:"pointer",marginBottom:9,transition:"all .15s"}}>
                  <input type="radio" checked={form.consent===c.v} onChange={()=>setForm(f=>({...f,consent:c.v}))} style={{accentColor:"var(--teal)",width:15,height:15,marginTop:3}}/>
                  <div><div style={{fontSize:14,fontWeight:700}}>{c.t}</div><div style={{fontSize:12.5,color:"var(--tx4)"}}>{c.d}</div></div>
                </label>
              ))}
            </div>
            <div style={{display:"flex",gap:9}}>
              <Btn v="sec" onClick={()=>setStep(2)}>← Back</Btn>
              <Btn v="pri" full sz="lg" onClick={()=>setDone(true)}>⚡ Submit quick referral</Btn>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════
// REC 13 — PROVIDER AVAILABILITY CALENDAR
// ══════════════════════════════════════════════════════════
const AvailabilityCalendarPage=()=>{
  const[selectedProvider,setSelectedProvider]=useState(1);
  const[selectedSlot,setSelectedSlot]=useState(null);
  const[booked,setBooked]=useState(false);

  const CALENDAR_SLOTS={
    1:[
      {date:"Mon May 26",slots:["9:00 AM","10:30 AM","2:00 PM","3:30 PM"]},
      {date:"Tue May 27",slots:["9:00 AM","11:00 AM","1:00 PM"]},
      {date:"Wed May 28",slots:["10:00 AM","2:30 PM","4:00 PM"]},
      {date:"Thu May 29",slots:["9:30 AM","11:00 AM","3:00 PM","4:30 PM"]},
      {date:"Fri May 30",slots:["9:00 AM","10:00 AM"]},
    ],
    2:[
      {date:"Mon May 26",slots:["3:30 PM"]},
      {date:"Wed May 28",slots:["2:00 PM","3:30 PM"]},
      {date:"Fri May 30",slots:["11:00 AM"]},
    ],
    3:[
      {date:"Mon May 26",slots:["9:00 AM","10:00 AM","11:00 AM","1:00 PM","2:00 PM","3:00 PM","4:00 PM"]},
      {date:"Tue May 27",slots:["9:00 AM","10:00 AM","11:00 AM","1:00 PM","2:00 PM"]},
      {date:"Wed May 28",slots:["9:00 AM","10:00 AM","1:00 PM","2:00 PM","3:00 PM"]},
    ],
  };

  const providerSlots=CALENDAR_SLOTS[selectedProvider]||[];
  const providers=[
    {id:1,name:"Fictional Provider — Dr. Marcus Williams",spec:"Anxiety · CBT",wait:"< 1 week",medicaid:true},
    {id:2,name:"Fictional Provider — Sarah Chen, LPC-A",spec:"Trauma · DBT",wait:"< 1 week",medicaid:true},
    {id:3,name:"Fictional Provider — JCBH Behavioral Health Services",spec:"General BH",wait:"This week",medicaid:true},
  ];

  return(
    <div className="pg">
      <EW>Provider Availability Calendar</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>📆 Provider availability calendar</h1>
      <p style={{fontSize:15,color:"var(--tx4)",marginBottom:20}}>Real-time availability for matched providers. Select a provider and open time slot to request an appointment. All shown providers accept Alabama Medicaid / ALL Kids.</p>

      {/* Provider selector */}
      <div style={{display:"flex",gap:12,marginBottom:24,flexWrap:"wrap"}}>
        {providers.map(p=>(
          <button key={p.id} onClick={()=>{setSelectedProvider(p.id);setSelectedSlot(null);}} style={{padding:"12px 18px",borderRadius:"var(--r)",border:`2px solid ${selectedProvider===p.id?"var(--teal)":"var(--bdr)"}`,background:selectedProvider===p.id?"#EDFAF6":"var(--card)",cursor:"pointer",fontFamily:"inherit",textAlign:"left",transition:"all .15s",minWidth:200}}>
            <div style={{fontSize:14,fontWeight:800,color:selectedProvider===p.id?"var(--teal-h)":"var(--tx1)",marginBottom:3}}>{p.name.replace("Fictional Provider — ","")}</div>
            <div style={{fontSize:12.5,color:"var(--tx5)",marginBottom:4}}>{p.spec}</div>
            <div style={{display:"flex",gap:6}}>
              <Badge v="green" xs>Medicaid ✓</Badge>
              <Badge v="teal" xs>Wait: {p.wait}</Badge>
            </div>
          </button>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:22}}>
        <Card>
          <h2 style={{fontSize:16,fontWeight:800,marginBottom:18}}>Available slots — week of May 26</h2>
          {providerSlots.map(day=>(
            <div key={day.date} style={{marginBottom:20}}>
              <div style={{fontSize:13,fontWeight:800,textTransform:"uppercase",letterSpacing:".07em",color:"var(--tx5)",marginBottom:10}}>{day.date}</div>
              <div style={{display:"flex",gap:9,flexWrap:"wrap"}}>
                {day.slots.map(slot=>{
                  const key=`${day.date}-${slot}`;
                  const isSelected=selectedSlot===key;
                  return(
                    <button key={slot} onClick={()=>setSelectedSlot(isSelected?null:key)} style={{padding:"8px 16px",borderRadius:99,border:`2px solid ${isSelected?"var(--teal)":"var(--bdr)"}`,background:isSelected?"var(--teal)":"var(--card)",color:isSelected?"white":"var(--tx2)",fontSize:13.5,fontWeight:700,cursor:"pointer",fontFamily:"inherit",transition:"all .14s"}}>
                      {isSelected?"✓ ":""}{slot}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </Card>

        <Card>
          <h2 style={{fontSize:15,fontWeight:800,marginBottom:14}}>📋 Booking details</h2>
          {!selectedSlot?(
            <div style={{textAlign:"center",padding:"28px 16px",color:"var(--tx5)"}}>
              <div style={{fontSize:32,marginBottom:10}}>📅</div>
              <div style={{fontSize:14,fontWeight:600}}>Select a time slot to book</div>
            </div>
          ):(
            <>
              <div style={{padding:"14px 16px",borderRadius:"var(--r-sm)",background:"#EDFAF6",border:"1.5px solid var(--teal-mid)",marginBottom:14}}>
                <div style={{fontSize:13,color:"var(--tx5)",marginBottom:3}}>Selected slot</div>
                <div style={{fontSize:15,fontWeight:800}}>{selectedSlot.replace("-"," · ")}</div>
                <div style={{fontSize:13.5,color:"var(--teal-h)",marginTop:3}}>{providers.find(p=>p.id===selectedProvider)?.name}</div>
              </div>
              <label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Session type</label>
              <select style={{...iSt,marginBottom:14}} onFocus={iFoc} onBlur={iBlr}>
                <option>Individual therapy (60 min) · CPT 90837</option>
                <option>Individual therapy (45 min) · CPT 90834</option>
                <option>Family therapy (50 min) · CPT 90847</option>
                <option>Initial evaluation (60 min) · CPT 90791</option>
              </select>
              <label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>Format</label>
              <select style={{...iSt,marginBottom:16}} onFocus={iFoc} onBlur={iBlr}>
                <option>📹 Telehealth (Zoom)</option>
                <option>🟣 Telehealth (Teams)</option>
                <option>🏢 In-person</option>
              </select>
              {!booked
                ?<Btn v="pri" full sz="lg" onClick={()=>setBooked(true)}>Request appointment →</Btn>
                :<Alert type="success"><strong>Appointment requested!</strong> Provider will confirm within 2 hours. Confirmation sent via email and in-app notification.</Alert>
              }
            </>
          )}
          <HR my={14}/>
          <Alert type="mint" style={{marginTop:4}}>In the full platform, this calendar syncs with provider scheduling systems in real-time. Confirmations trigger automatic SMS and email reminders.</Alert>
        </Card>
      </div>
    </div>
  );
};

// ══════════════════════════════════════════════════════════
// REC 14 — BILINGUAL TOGGLE (English / Spanish)
// REC 15 — LOW LITERACY READING MODE
// These are handled via context in the main app header
// ══════════════════════════════════════════════════════════


// ══════════════════════════════════════════════════════════
// GAP 1: CLIENT INTAKE FORM — 21 EHR fields + population logic
// ══════════════════════════════════════════════════════════
const ClientIntakePage=()=>{
  const[step,setStep]=useState(1);
  const[saved,setSaved]=useState(false);
  const[f,setF]=useState({
    firstName:"",lastName:"",dob:"",phone:"",email:"",
    address:"",city:"",state:"Alabama",zip:"",
    gender:"",language:"English",race:"",
    insuranceId:"",medicaidId:"",pcpNpi:"",refNpi:"",
    icd10:"",medications:"no",allergies:"none",
    mhHistory:"no",substanceUse:"no",
    school:"",grade:"",
    emergencyName:"",emergencyPhone:"",emergencyRel:"",
    consentDate:"",
    veteran:false,militaryConnected:false,branch:"",era:"",
    guardianName:"",guardianRel:"",guardianPhone:"",guardianEmail:"",guardianConsent:false,
    supportName:"",supportPhone:"",supportRel:"",
    referralSource:"",referralReason:"",urgency:"routine",
  });
  const upd=(k,v)=>setF(p=>({...p,[k]:v}));
  const age=calcAge(f.dob);
  const pop=age!==null?getEffectivePop(age,f.veteran):null;
  const meta=pop?POPULATION_META[pop]:null;
  const requiresGuardian=pop?needsGuardian(pop):false;
  const showSchool=pop?showSchoolFields(pop):true;
  const STEPS=requiresGuardian
    ?["Identity","Contact","Insurance","Clinical","Guardian","Referral","Review"]
    :["Identity","Contact","Insurance","Clinical","Support","Referral","Review"];

  const Lbl=({children,req})=><label style={{display:"block",fontSize:13,fontWeight:700,color:"var(--tx3)",marginBottom:5}}>{children}{req&&<span style={{color:"var(--red)",marginLeft:3}}>*</span>}</label>;
  const Field=({label,req,children})=><div style={{marginBottom:14}}><Lbl req={req}>{label}</Lbl>{children}</div>;
  const Row=({children})=><div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:0}}>{children}</div>;

  const CatBar=()=>!pop?null:(
    <div style={{display:"flex",alignItems:"center",gap:10,padding:"10px 14px",borderRadius:"var(--r-sm)",background:meta.bg,border:`1.5px solid ${meta.border}`,marginBottom:14}}>
      <span style={{fontSize:20}}>{meta.icon}</span>
      <div style={{flex:1}}>
        <div style={{fontSize:13.5,fontWeight:800,color:meta.color}}>{meta.label} · Age {age}</div>
        <div style={{fontSize:12,color:"var(--tx5)"}}>{requiresGuardian?"Guardian required":"Guardian optional"} · {showSchool?"School fields shown":"School fields hidden"}</div>
      </div>
      <PopBadge pop={pop} xs/>
      {f.veteran&&<Badge v="red" xs>🎖️ Veteran</Badge>}
    </div>
  );

  if(saved)return(
    <div className="pg" style={{display:"flex",alignItems:"center",justifyContent:"center",minHeight:460}}>
      <Card sx={{maxWidth:520,textAlign:"center",padding:"52px 44px"}}>
        <div style={{fontSize:52,marginBottom:14}}>✅</div>
        <h2 style={{fontSize:24,fontWeight:900,marginBottom:8}}>Intake complete!</h2>
        {pop&&<div style={{marginBottom:14}}><PopBadge pop={pop}/></div>}
        <p style={{color:"var(--tx4)",marginBottom:16,lineHeight:1.7}}>
          Reference: <strong>EC-2025-{Math.floor(Math.random()*100+502)}</strong><br/>
          {f.firstName} {f.lastName}{age?`, Age ${age}`:""}<br/>
          Population: <strong>{meta?.label||"—"}</strong>
          {f.veteran&&<><br/>🎖️ <strong>Veteran</strong></>}
          {requiresGuardian&&f.guardianName&&<><br/>Guardian: <strong>{f.guardianName}</strong></>}
        </p>
        <Alert type="success">Intake record created and ready for FHIR matching with Epic and Alabama OHR.</Alert>
        <div style={{height:18}}/>
        <Btn v="sec" full onClick={()=>{setSaved(false);setStep(1);setF({firstName:"",lastName:"",dob:"",phone:"",email:"",address:"",city:"",state:"Alabama",zip:"",gender:"",language:"English",race:"",insuranceId:"",medicaidId:"",pcpNpi:"",refNpi:"",icd10:"",medications:"no",allergies:"none",mhHistory:"no",substanceUse:"no",school:"",grade:"",emergencyName:"",emergencyPhone:"",emergencyRel:"",consentDate:"",veteran:false,militaryConnected:false,branch:"",era:"",guardianName:"",guardianRel:"",guardianPhone:"",guardianEmail:"",guardianConsent:false,supportName:"",supportPhone:"",supportRel:"",referralSource:"",referralReason:"",urgency:"routine"});}}>New intake</Btn>
      </Card>
    </div>
  );

  return(
    <div className="pg">
      <EW>Client Intake Form — 21 EHR Matching Fields · All Populations</EW>
      <h1 style={{fontSize:28,fontWeight:900,marginBottom:6}}>📋 New client intake</h1>
      <p style={{fontSize:15,color:"var(--tx4)",marginBottom:18}}>Supports Early Youth through Veterans. Age auto-calculates from DOB. Population auto-assigns. Guardian fields appear for under-18 clients. School fields hidden for adults and veterans.</p>
      {/* Step bar */}
      <div style={{display:"flex",alignItems:"center",gap:4,marginBottom:22,flexWrap:"wrap"}}>
        {STEPS.map((s,i)=>(
          <div key={s} style={{display:"flex",alignItems:"center",gap:4}}>
            {i>0&&<div style={{width:16,height:2,background:step>i+1?"var(--teal)":"var(--bdr)"}}/>}
            <div onClick={()=>step>i+1&&setStep(i+1)} style={{display:"flex",alignItems:"center",gap:5,padding:"5px 11px",borderRadius:99,background:step===i+1?"var(--teal)":step>i+1?"var(--teal-ltt)":"var(--bg2)",border:`1.5px solid ${step===i+1?"var(--teal)":step>i+1?"var(--teal-mid)":"var(--bdr)"}`,cursor:step>i+1?"pointer":"default"}}>
              <span style={{fontSize:12,fontWeight:800,color:step===i+1?"white":step>i+1?"var(--teal-h)":"var(--tx5)"}}>{step>i+1?"✓":i+1}</span>
              <span style={{fontSize:12,fontWeight:700,color:step===i+1?"white":step>i+1?"var(--teal-h)":"var(--tx5)"}}>{s}</span>
            </div>
          </div>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:22}}>
        <div>
          {step===1&&<Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14,paddingBottom:12,borderBottom:"1px solid var(--bdr-lt)"}}>👤 Step 1 — Identity</h2>
            <Row><Field label="First name" req><input value={f.firstName} onChange={e=>upd("firstName",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field><Field label="Last name" req><input value={f.lastName} onChange={e=>upd("lastName",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field></Row>
            <Field label="Date of birth — auto-calculates age and population" req>
              <input type="date" value={f.dob} onChange={e=>upd("dob",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/>
              {age!==null&&<div style={{fontSize:12.5,color:"var(--teal)",fontWeight:700,marginTop:5}}>Age calculated: {age} years</div>}
            </Field>
            <CatBar/>
            <Row><Field label="Gender identity"><select value={f.gender} onChange={e=>upd("gender",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}><option value="">Select...</option><option>Male</option><option>Female</option><option>Non-binary</option><option>Transgender male</option><option>Transgender female</option><option>Prefer not to say</option></select></Field>
            <Field label="Primary language"><select value={f.language} onChange={e=>upd("language",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}><option>English</option><option>Spanish</option><option>Other</option></select></Field></Row>
            <Field label="Race / Ethnicity"><select value={f.race} onChange={e=>upd("race",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}><option value="">Select...</option><option>Black or African American</option><option>White</option><option>Hispanic or Latino</option><option>Asian</option><option>American Indian or Alaska Native</option><option>Two or more races</option><option>Prefer not to say</option></select></Field>
            {age>=18&&<div style={{padding:"13px 15px",borderRadius:"var(--r-sm)",background:"#FFF5F5",border:"1.5px solid #FCA5A5",marginBottom:14}}>
              <label style={{display:"flex",alignItems:"flex-start",gap:11,cursor:"pointer",marginBottom:8}}>
                <input type="checkbox" checked={f.veteran} onChange={e=>upd("veteran",e.target.checked)} style={{accentColor:"#B91C1C",width:17,height:17,marginTop:2}}/>
                <div><div style={{fontSize:14,fontWeight:800,color:"#7F1D1D"}}>🎖️ Veteran or active military</div><div style={{fontSize:12.5,color:"var(--tx4)"}}>Assigns Veteran population category. Routes to veteran-specialized providers and resources.</div></div>
              </label>
              <label style={{display:"flex",alignItems:"center",gap:9,cursor:"pointer"}}>
                <input type="checkbox" checked={f.militaryConnected} onChange={e=>upd("militaryConnected",e.target.checked)} style={{accentColor:"#92400E",width:15,height:15}}/>
                <span style={{fontSize:13.5,color:"#78350F",fontWeight:600}}>Military-connected (family member of active/veteran)</span>
              </label>
              {f.veteran&&<Row><Field label="Branch"><select value={f.branch} onChange={e=>upd("branch",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}><option value="">Select...</option><option>Army</option><option>Navy</option><option>Air Force</option><option>Marine Corps</option><option>Coast Guard</option><option>National Guard</option><option>Reserves</option></select></Field><Field label="Service era"><select value={f.era} onChange={e=>upd("era",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}><option value="">Select...</option><option>Post-9/11 (2001–present)</option><option>Gulf War (1990–2001)</option><option>Vietnam Era</option><option>Other</option></select></Field></Row>}
            </div>}
            <Btn v="pri" full sz="lg" disabled={!f.firstName||!f.lastName||!f.dob} onClick={()=>setStep(2)}>Next →</Btn>
          </Card>}
          {step===2&&<Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14,paddingBottom:12,borderBottom:"1px solid var(--bdr-lt)"}}>📞 Step 2 — Contact</h2>
            <CatBar/>
            <Row><Field label="Phone" req><input value={f.phone} onChange={e=>upd("phone",e.target.value)} placeholder="(205) 555-0000" style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field><Field label="Email"><input type="email" value={f.email} onChange={e=>upd("email",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field></Row>
            <Field label="Home address" req><input value={f.address} onChange={e=>upd("address",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field>
            <Row><Field label="City" req><input value={f.city} onChange={e=>upd("city",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field><Field label="ZIP" req><input value={f.zip} onChange={e=>upd("zip",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field></Row>
            {showSchool&&<Row><Field label="School name"><input value={f.school} onChange={e=>upd("school",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field><Field label="Grade"><select value={f.grade} onChange={e=>upd("grade",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}><option value="">Select...</option>{["5th","6th","7th","8th","9th","10th","11th","12th"].map(g=><option key={g}>{g}</option>)}</select></Field></Row>}
            <div style={{display:"flex",gap:10}}><Btn v="sec" onClick={()=>setStep(1)}>← Back</Btn><Btn v="pri" full disabled={!f.phone||!f.address||!f.city||!f.zip} onClick={()=>setStep(3)}>Next →</Btn></div>
          </Card>}
          {step===3&&<Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14,paddingBottom:12,borderBottom:"1px solid var(--bdr-lt)"}}>💳 Step 3 — Insurance (EHR 8–11)</h2>
            <CatBar/>
            <Row><Field label="Insurance / Payer ID" req><input value={f.insuranceId} onChange={e=>upd("insuranceId",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field><Field label="Medicaid / ALL Kids ID"><input value={f.medicaidId} onChange={e=>upd("medicaidId",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field></Row>
            <Row><Field label="PCP NPI"><input value={f.pcpNpi} onChange={e=>upd("pcpNpi",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field><Field label="Referring Provider NPI" req><input value={f.refNpi} onChange={e=>upd("refNpi",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field></Row>
            {f.veteran&&<Alert type="warning" style={{marginBottom:12}}>🎖️ Veteran — also verify TRICARE or VA Community Care before selecting payer.</Alert>}
            <div style={{display:"flex",gap:10}}><Btn v="sec" onClick={()=>setStep(2)}>← Back</Btn><Btn v="pri" full onClick={()=>setStep(4)}>Next →</Btn></div>
          </Card>}
          {step===4&&<Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14,paddingBottom:12,borderBottom:"1px solid var(--bdr-lt)"}}>🧠 Step 4 — Clinical (EHR 12–18)</h2>
            <CatBar/>
            <Field label="Primary ICD-10 diagnosis" req><select value={f.icd10} onChange={e=>upd("icd10",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}><option value="">Select...</option><option value="F41.1">F41.1 — Generalized Anxiety Disorder</option><option value="F32.1">F32.1 — Major Depressive Disorder</option><option value="F43.10">F43.10 — PTSD, unspecified</option><option value="F43.12">F43.12 — PTSD, chronic (veteran)</option><option value="F40.10">F40.10 — Social anxiety</option><option value="F41.0">F41.0 — Panic disorder</option><option value="F90.0">F90.0 — ADHD</option><option value="F10.10">F10.10 — Alcohol use disorder</option><option value="Z71.1">Z71.1 — Mental health counseling</option></select></Field>
            <Row><Field label="Current medications"><select value={f.medications} onChange={e=>upd("medications",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}><option value="no">None</option><option value="yes">Yes — list in notes</option></select></Field><Field label="Known allergies"><select value={f.allergies} onChange={e=>upd("allergies",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}><option value="none">None known</option><option value="yes">Yes — list in notes</option></select></Field></Row>
            <Row><Field label="Prior MH history"><select value={f.mhHistory} onChange={e=>upd("mhHistory",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}><option value="no">None</option><option value="yes">Yes</option></select></Field><Field label="Substance use"><select value={f.substanceUse} onChange={e=>upd("substanceUse",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}><option value="no">None</option><option value="yes">Yes</option></select></Field></Row>
            <Row><Field label="Emergency contact name" req><input value={f.emergencyName} onChange={e=>upd("emergencyName",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field><Field label="Emergency contact phone" req><input value={f.emergencyPhone} onChange={e=>upd("emergencyPhone",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field></Row>
            <Field label="Relationship"><input value={f.emergencyRel} onChange={e=>upd("emergencyRel",e.target.value)} placeholder={f.veteran?"e.g. Spouse, VA case manager, peer specialist":"e.g. Mother, Spouse, Friend"} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field>
            <div style={{display:"flex",gap:10}}><Btn v="sec" onClick={()=>setStep(3)}>← Back</Btn><Btn v="pri" full disabled={!f.icd10||!f.emergencyName||!f.emergencyPhone} onClick={()=>setStep(5)}>Next →</Btn></div>
          </Card>}
          {step===5&&<Card>
            {requiresGuardian?(
              <><h2 style={{fontSize:16,fontWeight:800,marginBottom:6,paddingBottom:12,borderBottom:"1px solid var(--bdr-lt)"}}>👨‍👩‍👧 Step 5 — Guardian (required — under 18)</h2>
              <Alert type="warning" style={{marginBottom:14}}>Client is <strong>{age} years old</strong>. Guardian information required before proceeding.</Alert>
              <CatBar/>
              <Row><Field label="Guardian full name" req><input value={f.guardianName} onChange={e=>upd("guardianName",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field><Field label="Relationship" req><select value={f.guardianRel} onChange={e=>upd("guardianRel",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}><option value="">Select...</option><option>Mother</option><option>Father</option><option>Grandmother</option><option>Grandfather</option><option>Legal guardian</option><option>Foster parent</option><option>Other</option></select></Field></Row>
              <Row><Field label="Guardian phone" req><input value={f.guardianPhone} onChange={e=>upd("guardianPhone",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field><Field label="Guardian email"><input type="email" value={f.guardianEmail} onChange={e=>upd("guardianEmail",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field></Row>
              <label style={{display:"flex",alignItems:"flex-start",gap:11,padding:"12px 14px",borderRadius:"var(--r-sm)",background:"#EDFAF6",border:"1.5px solid var(--teal-mid)",cursor:"pointer",marginBottom:14}}>
                <input type="checkbox" checked={f.guardianConsent} onChange={e=>upd("guardianConsent",e.target.checked)} style={{accentColor:"var(--teal)",width:17,height:17,marginTop:2}}/>
                <div><div style={{fontSize:14,fontWeight:700}}>Guardian consent obtained</div><div style={{fontSize:12.5,color:"var(--tx4)"}}>Guardian has provided verbal or written consent for this intake and for referral to mental health services.</div></div>
              </label>
              <div style={{display:"flex",gap:10}}><Btn v="sec" onClick={()=>setStep(4)}>← Back</Btn><Btn v="pri" full disabled={!f.guardianName||!f.guardianRel||!f.guardianPhone||!f.guardianConsent} onClick={()=>setStep(6)}>Next →</Btn></div></>
            ):(
              <><h2 style={{fontSize:16,fontWeight:800,marginBottom:6,paddingBottom:12,borderBottom:"1px solid var(--bdr-lt)"}}>🤝 Step 5 — Support contact (optional)</h2>
              <Alert type="mint" style={{marginBottom:14}}>Client is <strong>{age} years old</strong>. Support contact is optional for adults.</Alert>
              <CatBar/>
              <Row><Field label="Support contact name"><input value={f.supportName} onChange={e=>upd("supportName",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field><Field label="Relationship"><input value={f.supportRel} onChange={e=>upd("supportRel",e.target.value)} placeholder={f.veteran?"e.g. Spouse, VA case manager":"e.g. Spouse, Friend"} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field></Row>
              <Field label="Support contact phone"><input value={f.supportPhone} onChange={e=>upd("supportPhone",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field>
              {f.veteran&&<Alert type="warning" style={{marginBottom:12}}>🎖️ Consider listing VA case manager or peer support specialist as support contact.</Alert>}
              <div style={{display:"flex",gap:10}}><Btn v="sec" onClick={()=>setStep(4)}>← Back</Btn><Btn v="pri" full onClick={()=>setStep(6)}>Next →</Btn></div></>
            )}
          </Card>}
          {step===6&&<Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14,paddingBottom:12,borderBottom:"1px solid var(--bdr-lt)"}}>📋 Step 6 — Referral (EHR 19–21)</h2>
            <CatBar/>
            <Row><Field label="Referral source"><select value={f.referralSource} onChange={e=>upd("referralSource",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}><option value="">Select...</option><option>School counselor</option><option>Self-referral</option><option>Family / caregiver</option><option>Primary care provider</option><option>VA / military</option><option>Community organization</option><option>Crisis line</option></select></Field>
            <Field label="Urgency"><select value={f.urgency} onChange={e=>upd("urgency",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}><option value="routine">Routine — 5 business days</option><option value="elevated">Elevated — 1–2 weeks</option><option value="urgent">Urgent — 48 hours</option></select></Field></Row>
            <Field label="Reason for referral"><textarea value={f.referralReason} onChange={e=>upd("referralReason",e.target.value)} placeholder="Presenting concerns, recent events, reason for referral..." style={{...iSt,minHeight:72,resize:"vertical"}} onFocus={iFoc} onBlur={iBlr}/></Field>
            <Row><Field label="Consent date" req><input type="date" value={f.consentDate} onChange={e=>upd("consentDate",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field><Field label={showSchool?"School":"Employer / program"}><input value={f.school} onChange={e=>upd("school",e.target.value)} style={iSt} onFocus={iFoc} onBlur={iBlr}/></Field></Row>
            <div style={{display:"flex",gap:10}}><Btn v="sec" onClick={()=>setStep(5)}>← Back</Btn><Btn v="pri" full disabled={!f.consentDate} onClick={()=>setStep(7)}>Review →</Btn></div>
          </Card>}
          {step===7&&<Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14,paddingBottom:12,borderBottom:"1px solid var(--bdr-lt)"}}>✅ Step 7 — Review & submit</h2>
            {pop&&<div style={{marginBottom:14}}><PopBadge pop={pop}/>{f.veteran&&<span style={{marginLeft:8}}><Badge v="red">🎖️ Veteran</Badge></span>}</div>}
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginBottom:16}}>
              {[["Name",`${f.firstName} ${f.lastName}`],["DOB / Age",`${f.dob} · Age ${age}`],["Population",meta?.label||"—"],["ICD-10",f.icd10||"—"],["Insurance",f.insuranceId||"—"],["Emergency",`${f.emergencyName} (${f.emergencyRel})`],requiresGuardian?["Guardian",`${f.guardianName} · ${f.guardianRel}`]:["Support",f.supportName||"None"],["Referral source",f.referralSource||"—"],["Urgency",f.urgency],["Consent date",f.consentDate]].map(([l,v])=>(
                <div key={l} style={{padding:"8px 11px",borderRadius:"var(--r-sm)",background:"var(--bg2)",border:"1px solid var(--bdr)"}}>
                  <div style={{fontSize:11,fontWeight:700,color:"var(--tx5)",textTransform:"uppercase",letterSpacing:".06em",marginBottom:2}}>{l}</div>
                  <div style={{fontSize:13.5,fontWeight:600,color:"var(--tx2)"}}>{v}</div>
                </div>
              ))}
            </div>
            <Alert type="mint" style={{marginBottom:14}}>All 21 EHR fields collected. Ready for FHIR matching with Epic and Alabama OHR.</Alert>
            <div style={{display:"flex",gap:10}}><Btn v="sec" onClick={()=>setStep(6)}>← Edit</Btn><Btn v="pri" full sz="lg" onClick={()=>setSaved(true)}>✓ Submit intake record</Btn></div>
          </Card>}
        </div>
        {/* Right: live profile card */}
        <Card sx={{position:"sticky",top:16,alignSelf:"flex-start",background:meta?meta.bg:"var(--card)",border:meta?`2px solid ${meta.border}`:"1.5px solid var(--bdr)"}}>
          <h2 style={{fontSize:15,fontWeight:800,marginBottom:12,color:meta?meta.color:"var(--tx1)"}}>📊 Client profile preview</h2>
          <div style={{textAlign:"center",padding:"14px 0",marginBottom:12}}>
            <div style={{width:52,height:52,borderRadius:"50%",background:"var(--teal-ltt)",border:"2px solid var(--teal-mid)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,margin:"0 auto 9px"}}>{pop?POPULATION_META[pop].icon:"👤"}</div>
            <div style={{fontSize:16,fontWeight:800}}>{f.firstName||"—"} {f.lastName||""}</div>
            <div style={{fontSize:13,color:"var(--tx5)",marginBottom:7}}>{f.dob?`Age ${age}`:"Enter date of birth"}</div>
            {pop&&<PopBadge pop={pop}/>}
            {f.veteran&&<div style={{marginTop:6}}><Badge v="red">🎖️ Veteran</Badge></div>}
          </div>
          <HR my={10}/>
          {[["Category",pop?meta.label:"Not yet calculated"],["Guardian required",requiresGuardian?"Yes — under 18":age===null?"Enter DOB":"No"],["School fields",showSchool?"Shown":"Hidden"],["ICD-10",f.icd10||"Not selected"],["Insurance",f.insuranceId||"Not entered"],["Consent date",f.consentDate||"Not entered"]].map(([l,v])=>(
            <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid var(--bdr-lt)"}}>
              <span style={{fontSize:12,color:"var(--tx5)"}}>{l}</span>
              <span style={{fontSize:12.5,fontWeight:700,color:"var(--tx2)",textAlign:"right",maxWidth:"55%"}}>{v}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
};


// ══════════════════════════════════════════════════════════
// VETERAN DASHBOARD
// ══════════════════════════════════════════════════════════
const VeteranDash=({nav,currentUser})=>{
  const firstName=currentUser?.name?.split(" ")[0]||"there";
  const branch=currentUser?.branch||"";
  const era=currentUser?.era||"";
  const[tab,setTab]=useState("home");

  return(
    <div className="pg">
      <EW>Veteran Dashboard · EPSE-Thrive</EW>
      <div style={{display:"flex",alignItems:"center",gap:14,padding:"16px 20px",borderRadius:"var(--r-lg)",background:"linear-gradient(135deg,#7F1D1D,#B91C1C)",marginBottom:22,color:"white"}}>
        <span style={{fontSize:36}}>🎖️</span>
        <div>
          <div style={{fontSize:22,fontWeight:900}}>Welcome back, {firstName}.</div>
          <div style={{fontSize:14,opacity:.85}}>Your service is honored. Your care network is ready.{branch&&` ${branch}${era?` · ${era}`:""}.`}</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{display:"flex",gap:8,marginBottom:22,flexWrap:"wrap"}}>
        {[["home","🏠 Overview"],["benefits","📋 Benefits"],["housing","🏠 Housing"],["employment","💼 Employment"],["wellness","🧘 Wellness"],["vsos","🤝 VSOs"]].map(([t,l])=>(
          <button key={t} onClick={()=>setTab(t)} style={{padding:"7px 15px",borderRadius:99,fontSize:13.5,fontWeight:700,border:`2px solid ${tab===t?"#B91C1C":"var(--bdr)"}`,background:tab===t?"#B91C1C":"var(--card)",color:tab===t?"white":"var(--tx3)",cursor:"pointer",fontFamily:"inherit"}}>
            {l}
          </button>
        ))}
      </div>

      {tab==="home"&&(
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:20}}>
          <div>
            <Alert type="danger" style={{marginBottom:16}}>🆘 Veterans Crisis Line — Call or text <strong>988</strong> then press <strong>1</strong> · Text <strong>838255</strong> · Free · Confidential · 24/7</Alert>
            <Card sx={{marginBottom:16}}>
              <h2 style={{fontSize:16,fontWeight:800,marginBottom:14}}>📡 Your care status</h2>
              <div style={{display:"flex",gap:12,flexWrap:"wrap",marginBottom:12}}>
                <Badge v="green">Care coordinator: Assigned</Badge>
                <Badge v="teal">Next appointment: Pending</Badge>
                <Badge v="red">🎖️ Veteran — VA Network</Badge>
              </div>
              <Btn v="pri" onClick={()=>nav("appointments")}>Schedule appointment →</Btn>
            </Card>
            {/* Wellness Journal quick access */}
            <Card sx={{marginBottom:16,background:"var(--teal-ltt)",border:"1.5px solid var(--teal-mid)"}}>
              <h2 style={{fontSize:16,fontWeight:800,marginBottom:8,color:"var(--teal-h)"}}>📓 Wellness Journal</h2>
              <p style={{fontSize:14,color:"var(--tx4)",marginBottom:12}}>Check in with how you are feeling, write a journal entry, and track your mood over time.</p>
              <Btn v="pri" full onClick={()=>nav("journal")}>Open Wellness Journal →</Btn>
            </Card>
            <Card sx={{marginBottom:16}}>
              <h2 style={{fontSize:16,fontWeight:800,marginBottom:14}}>🤝 Your care network</h2>
              {[{init:"VA",name:"VA Community Care Coordinator",role:"VA Network · Alabama",color:"#B91C1C",bg:"#FEE2E2"},{init:"FP",name:"Fictional Provider — Behavioral Health",role:"PTSD · Trauma · Reintegration",color:"#2F3E9E",bg:"#ECEEFF"},{init:"ML",name:"Fictional Provider — Maria Lopez",role:"EPSE-Thrive Care Coordinator",color:"#5B21B6",bg:"#F5F3FF"}].map(p=>(
                <div key={p.init} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:"1px solid var(--bdr-lt)"}}>
                  <div style={{width:40,height:40,borderRadius:"50%",background:p.bg,color:p.color,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:900,fontSize:14,flexShrink:0}}>{p.init}</div>
                  <div style={{flex:1}}>
                    <div style={{fontSize:14,fontWeight:700}}>{p.name}</div>
                    <div style={{fontSize:12.5,color:"var(--tx5)"}}>{p.role}</div>
                  </div>
                  <Badge v="green" xs>Available</Badge>
                </div>
              ))}
              <div style={{marginTop:12}}><Btn v="sec" full onClick={()=>nav("messages")}>Send message →</Btn></div>
            </Card>
          </div>
          <div>
            <Card sx={{marginBottom:14,background:"#FEE2E2",border:"1.5px solid #FCA5A5"}}>
              <h2 style={{fontSize:15,fontWeight:800,marginBottom:10,color:"#7F1D1D"}}>🆘 Crisis support</h2>
              <div style={{fontSize:14,fontWeight:700,color:"#7F1D1D",marginBottom:4}}>988 → Press 1</div>
              <div style={{fontSize:12.5,color:"#991B1B",marginBottom:8}}>Veterans Crisis Line · 24/7</div>
              <div style={{fontSize:13,color:"#991B1B"}}>Text 838255 · Chat at VeteransCrisisLine.net</div>
            </Card>
            <Card sx={{marginBottom:14}}>
              <h2 style={{fontSize:15,fontWeight:800,marginBottom:10}}>⚡ Quick access</h2>
              {[["Benefits navigation","benefits"],["Housing resources","housing"],["Employment support","employment"],["Wellness journal","journal"],["Peer support","vsos"]].map(([l,t])=>(
                <button key={l} onClick={()=>setTab(t)} style={{width:"100%",padding:"8px 12px",marginBottom:6,borderRadius:"var(--r-sm)",background:"var(--bg2)",border:"1px solid var(--bdr)",cursor:"pointer",fontFamily:"inherit",fontSize:13.5,fontWeight:600,textAlign:"left",color:"var(--tx2)"}}>→ {l}</button>
              ))}
            </Card>
          </div>
        </div>
      )}

      {tab==="benefits"&&(
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
          {[{icon:"🏥",title:"VA Healthcare",sub:"Enroll or manage your VA healthcare benefits and appointments",url:"va.gov/health-care",color:"#B91C1C"},{icon:"💰",title:"Disability compensation",sub:"File or check status of your disability compensation claim",url:"va.gov/disability",color:"#2F3E9E"},{icon:"🎓",title:"Education (GI Bill)",sub:"Use your GI Bill benefits for education and training",url:"va.gov/education",color:"#047857"},{icon:"🏠",title:"Home loan guarantee",sub:"VA-backed home loan program for veterans and service members",url:"va.gov/housing",color:"#5B21B6"},{icon:"💼",title:"Vocational rehabilitation",sub:"Support for education and career development",url:"va.gov/careers-employment",color:"#92400E"},{icon:"👨‍👩‍👧",title:"Family benefits",sub:"Benefits for your spouse, children, and dependents",url:"va.gov/family-member-benefits",color:"#00B8A9"}].map(({icon,title,sub,url,color})=>(
            <Card key={title} sx={{cursor:"pointer",border:`1.5px solid ${color}25`}} onClick={()=>window.open(`https://${url}`)}>
              <div style={{fontSize:28,marginBottom:10}}>{icon}</div>
              <div style={{fontSize:15,fontWeight:800,color,marginBottom:6}}>{title}</div>
              <div style={{fontSize:13,color:"var(--tx4)",lineHeight:1.5,marginBottom:8}}>{sub}</div>
              <div style={{fontSize:12,color:color,fontWeight:700}}>{url} →</div>
            </Card>
          ))}
        </div>
      )}

      {tab==="housing"&&(
        <Card>
          <h2 style={{fontSize:17,fontWeight:800,marginBottom:16}}>🏠 Housing resources</h2>
          {[["HUD-VASH (VA housing assistance)","Rental assistance and case management for homeless veterans","va.gov/homeless/hud-vash"],["Supportive Services for Veteran Families (SSVF)","Rapid rehousing and homelessness prevention","va.gov/homeless/ssvf"],["Alabama housing assistance","State-level rental and housing support programs","adeca.alabama.gov"],["Veterans Affairs Supportive Housing","Permanent supportive housing with wraparound services","va.gov/housing-assistance"],["Emergency financial assistance","Short-term help for rent, utilities, and housing costs","211.org"]].map(([title,sub,url])=>(
            <div key={title} style={{padding:"14px 0",borderBottom:"1px solid var(--bdr-lt)"}}>
              <div style={{fontSize:15,fontWeight:700,marginBottom:4}}>{title}</div>
              <div style={{fontSize:13,color:"var(--tx4)",marginBottom:6}}>{sub}</div>
              <div style={{fontSize:12,color:"var(--teal)",fontWeight:700}}>{url} →</div>
            </div>
          ))}
        </Card>
      )}

      {tab==="employment"&&(
        <Card>
          <h2 style={{fontSize:17,fontWeight:800,marginBottom:16}}>💼 Employment resources</h2>
          {[["American Job Centers","Free job search, resume, and career services","careeronestop.org"],["Vocational Rehabilitation (VA)","Funded education and job training for service-connected disabilities","va.gov/careers-employment/vocational-rehabilitation"],["Hire Heroes USA","Free career coaching and job placement for veterans","hireheroesusa.org"],["Alabama Workforce Council","State employment and workforce development programs","workforce.alabama.gov"],["Employer hiring incentives","Federal tax credits for businesses that hire veterans","dol.gov/agencies/vets/employers"]].map(([title,sub,url])=>(
            <div key={title} style={{padding:"14px 0",borderBottom:"1px solid var(--bdr-lt)"}}>
              <div style={{fontSize:15,fontWeight:700,marginBottom:4}}>{title}</div>
              <div style={{fontSize:13,color:"var(--tx4)",marginBottom:6}}>{sub}</div>
              <div style={{fontSize:12,color:"var(--teal)",fontWeight:700}}>{url} →</div>
            </div>
          ))}
        </Card>
      )}

      {tab==="wellness"&&(
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
          <Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14}}>🧘 Wellness supports</h2>
            {[["Wellness Journal","Track mood, reflect, and build healthy habits","journal"],["Safety plan","Co-build a personalized safety plan","safety"],["Peer support connection","Connect with a veteran peer specialist","messages"],["Telehealth session","Join your next care session","telehealth"],["Coping toolkit","Grounding, breathing, and resilience tools","journal"]].map(([l,sub,route])=>(
              <div key={l} style={{padding:"10px 0",borderBottom:"1px solid var(--bdr-lt)",cursor:"pointer"}} onClick={()=>nav(route)}>
                <div style={{fontSize:14,fontWeight:700,marginBottom:2}}>{l}</div>
                <div style={{fontSize:12.5,color:"var(--tx5)"}}>{sub}</div>
              </div>
            ))}
          </Card>
          <Card>
            <h2 style={{fontSize:16,fontWeight:800,marginBottom:14}}>📋 VA mental health programs</h2>
            {[["Mental Health Treatment Program","Outpatient and inpatient mental health services"],["PTSD treatment","Evidence-based PTSD therapy — CPT, PE, EMDR"],["Substance use programs","VA SARRTP and outpatient treatment"],["Caregiver Support Program","Support for those caring for veterans"],["Whole Health","VA's veteran-centered wellness program"]].map(([l,sub])=>(
              <div key={l} style={{padding:"10px 0",borderBottom:"1px solid var(--bdr-lt)"}}>
                <div style={{fontSize:14,fontWeight:700,marginBottom:2}}>{l}</div>
                <div style={{fontSize:12.5,color:"var(--tx5)"}}>{sub}</div>
              </div>
            ))}
          </Card>
        </div>
      )}

      {tab==="vsos"&&(
        <Card>
          <h2 style={{fontSize:17,fontWeight:800,marginBottom:6}}>🤝 Veteran Service Organizations</h2>
          <p style={{fontSize:14,color:"var(--tx4)",marginBottom:16}}>VSOs provide free claims assistance, peer support, and community connection for veterans and their families.</p>
          {[["American Legion","Claims assistance, community programs, and advocacy","legion.org"],["VFW — Veterans of Foreign Wars","Support services, peer connection, and VA claims help","vfw.org"],["DAV — Disabled American Veterans","Free claims representation and transportation to VA","dav.org"],["Wounded Warrior Project","Mental health programs, peer support, and career services","woundedwarriorproject.org"],["Team Red White & Blue","Community and wellness through physical and social activity","teamrwb.org"],["Alabama CVSO","Alabama county veteran service officers — free local help","va.alabama.gov"]].map(([name,sub,url])=>(
            <div key={name} style={{padding:"13px 0",borderBottom:"1px solid var(--bdr-lt)"}}>
              <div style={{fontSize:15,fontWeight:700,marginBottom:3}}>{name}</div>
              <div style={{fontSize:13,color:"var(--tx4)",marginBottom:4}}>{sub}</div>
              <div style={{fontSize:12,color:"var(--teal)",fontWeight:700}}>{url} →</div>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
};

// ══════════════════════════════════════════════════════════
// HOME PAGE
// ══════════════════════════════════════════════════════════
const Home=({nav,setRole})=>(
  <div className="pg">
    <div style={{background:"linear-gradient(135deg,#0C7A6A 0%,#0EA5E9 60%,#5B21B6 100%)",borderRadius:"var(--r-lg)",padding:"50px 54px 46px",marginBottom:28,position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",right:-40,top:-40,width:280,height:280,borderRadius:"50%",background:"rgba(255,255,255,.06)"}}/>
      <div style={{position:"relative",zIndex:2}}>
        <div style={{display:"inline-flex",alignItems:"center",gap:7,background:"rgba(255,255,255,.16)",border:"1.5px solid rgba(255,255,255,.28)",borderRadius:99,padding:"5px 15px",fontSize:11,fontWeight:800,textTransform:"uppercase",letterSpacing:".08em",color:"white",marginBottom:18}}>
          <div style={{width:6,height:6,borderRadius:"50%",background:"#6EE7B7"}}/>EPSE Enterprises LLC · Behavioral Health Coordination Platform
        </div>
        <h1 style={{fontFamily:"'Lora',serif",fontSize:42,fontWeight:700,color:"white",marginBottom:16,lineHeight:1.12}}>Helping People Thrive Through <em style={{color:"#7BE0D6"}}>Connected Support</em> before.</h1>
        <p style={{fontSize:16,color:"rgba(255,255,255,.82)",maxWidth:520,marginBottom:22,lineHeight:1.7}}>EPSE-Thrive empowers youth, families, veterans, schools, providers, and community organizations through coordinated services, trusted partnerships, referral tracking, consent-based collaboration, and resilience-focused support.</p>
        {/* Population pills */}
        <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:24}}>
          {[["🌱","Early Youth","10–14"],["🌿","Middle Youth","15–17"],["🌳","Older Youth","18–24"],["👤","Adult","25+"],["🎖️","Veteran","Military"]].map(([icon,label,sub])=>(
            <div key={label} style={{display:"inline-flex",alignItems:"center",gap:6,background:"rgba(255,255,255,.15)",border:"1px solid rgba(255,255,255,.25)",borderRadius:99,padding:"5px 13px"}}>
              <span style={{fontSize:14}}>{icon}</span>
              <span style={{fontSize:12,fontWeight:800,color:"white"}}>{label}</span>
              <span style={{fontSize:11,color:"rgba(255,255,255,.65)"}}>{sub}</span>
            </div>
          ))}
        </div>
        <div style={{display:"flex",gap:10,flexWrap:"wrap",marginBottom:28}}>
          <Btn v="sec" sz="lg" onClick={()=>{setRole("Youth");nav("youth");}}>Get Started</Btn>
          <Btn sz="lg" onClick={()=>nav("resources")} style={{background:"rgba(255,255,255,.15)",color:"white",border:"2px solid rgba(255,255,255,.3)"}}>Find Support</Btn>
          <Btn sz="lg" onClick={()=>nav("impact")} style={{background:"rgba(255,255,255,.08)",color:"white",border:"2px solid rgba(255,255,255,.15)"}}>💼 Impact Report</Btn>
        </div>
        <div style={{display:"flex",gap:28,paddingTop:22,borderTop:"1px solid rgba(255,255,255,.2)",flexWrap:"wrap"}}>
          {[["4,280","Clients served"],["3.2 days","Time to contact"],["5","Populations served"],["18","Clinical modalities"],["21","EHR criteria"],["127","Partners"]].map(([n,l])=>(<div key={l}><div style={{fontSize:22,fontWeight:900,color:"white",lineHeight:1}}>{n}</div><div style={{fontSize:11,color:"rgba(255,255,255,.65)",marginTop:3}}>{l}</div></div>))}
        </div>
      </div>
    </div>
    <Card sx={{marginBottom:22,background:"#EDFAF6",border:"1.5px solid var(--teal-mid)"}}>
      <div style={{display:"flex",gap:20,alignItems:"flex-start"}}>
        <div style={{fontSize:40,flexShrink:0}}>🏢</div>
        <div>
          <div style={{fontSize:17,fontWeight:900,color:"var(--teal-h)",marginBottom:6}}>EPSE Enterprises LLC</div>
          <p style={{fontSize:14.5,color:"var(--tx3)",lineHeight:1.7,marginBottom:10}}>EPSE Enterprises LLC is a social enterprise building technology to transform resilience and support coordination. EPSE-Thrive is our flagship platform — a secure, consent-aware resilience and support coordination system serving youth, families, veterans, schools, providers, and community organizations. Patent-pending (Application No. 63875629). Designed to eliminate fragmentation in care delivery across all populations and communities.</p>
          <div style={{display:"flex",gap:9,flexWrap:"wrap"}}>
            <Badge v="blue">Patent App. 63875629</Badge><Badge v="green">HIPAA-Informed</Badge><Badge v="purple">FERPA-Aware</Badge><Badge v="amber">🌱 Youth · Adult · Veteran</Badge>
            <a href="https://www.epse2021.org" target="_blank" rel="noopener noreferrer" style={{display:"inline-flex",alignItems:"center",gap:5,padding:"4px 11px",borderRadius:99,fontSize:13,fontWeight:800,background:"#C9F5EC",color:"#0A5E52",textDecoration:"none"}}>🌐 epse2021.org</a>
          </div>
        </div>
      </div>
    </Card>
    <SH title="Choose your portal" sub="Select the role that matches you to get started" mb={16}/>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(175px,1fr))",gap:12,marginBottom:26}}>
      {[
        {e:"🌱",t:"Early Youth",     d:"Ages 10–14 · Check-ins, journaling, parent support, coping toolkit",  role:"Youth",   page:"youth",       bg:"#EDFAF6",bdr:"#4DB8A4",tc:"#0C7A6A"},
        {e:"🌿",t:"Middle Youth",    d:"Ages 15–17 · Mood tracking, counselor support, goal setting",         role:"Youth",   page:"youth",       bg:"#EDE9FE",bdr:"#C4B5FD",tc:"#5B21B6"},
        {e:"🌳",t:"Older Youth",     d:"Ages 18–24 · Transition planning, independent care management",       role:"Youth",   page:"youth",       bg:"#D1FAE5",bdr:"#6EE7B7",tc:"#047857"},
        {e:"👤",t:"Adult",           d:"Ages 25+ · Care coordination, appointments, wellness plans",          role:"Youth",   page:"youth",       bg:"#FEF3C7",bdr:"#FCD34D",tc:"#92400E"},
        {e:"🎖️",t:"Veteran",        d:"Military / Veteran · Crisis support, VA coordination, peer support",  role:"Youth",   page:"youth",       bg:"#FEE2E2",bdr:"#FCA5A5",tc:"#7F1D1D"},
        {e:"📓",t:"Wellness Journal",      d:"18 therapeutic modalities + mood tracking",                           role:"Youth",   page:"journal",     bg:"#F0FDF9",bdr:"#6EE7B7",tc:"#047857"},
        {e:"🎖️",t:"Veteran",d:"Benefits, housing, employment, wellness",role:"Veteran",page:"veteran",bg:"#FEE2E2",bdr:"#FCA5A5",tc:"#7F1D1D"},
        {e:"🏡",t:"Family Portal",   d:"Support requests, referral tracking, consent management",               role:"Family",  page:"family",      bg:"#EFF6FF",bdr:"#93C5FD",tc:"#1D4ED8"},
        {e:"🏫",t:"School Counselor",d:"FERPA-aware referral submission and tracking",                        role:"School",  page:"school",      bg:"#FFFBEB",bdr:"#FCD34D",tc:"#92400E"},
        {e:"📋",t:"Client Intake",   d:"21 EHR fields · All populations · DOB · auto-population assign",     role:"Admin",   page:"intake",      bg:"#F0F9FF",bdr:"#7DD3FC",tc:"#0369A1"},
        {e:"🩺",t:"Provider",        d:"Referral queue, analytics, scheduling, caseload, outcomes",                  role:"Provider",page:"provider",    bg:"#ECFDF5",bdr:"#6EE7B7",tc:"#047857"},
        {e:"🔗",t:"Care Coordinator",d:"Case queue, provider matching, analytics, compliance",                       role:"Admin",   page:"coordinator", bg:"#F5F3FF",bdr:"#C4B5FD",tc:"#5B21B6"},
        {e:"👩‍⚕️",t:"Provider Matching",d:"Population-aware matching · Veteran specialists · 7 providers",  role:"Admin",   page:"providers",   bg:"#EFF6FF",bdr:"#93C5FD",tc:"#1D4ED8"},
        {e:"🛡️",t:"Safety Plan",    d:"Co-build personalized safety plans with your care team",              role:"Youth",   page:"safety",      bg:"#ECFDF5",bdr:"#6EE7B7",tc:"#047857"},
        {e:"💼",t:"Impact Report",   d:"Funder and investor-ready analytics — confidential",                  role:"Admin",   page:"impact",      bg:"var(--bg)",bdr:"var(--bdr)",tc:"var(--tx2)"},
      ].map(p=>(
        <Card key={p.t} sx={{background:p.bg,border:`2px solid ${p.bdr}`,textAlign:"center",padding:"16px 12px",cursor:"pointer"}} onClick={()=>{setRole(p.role);nav(p.page);}}>
          <div style={{fontSize:26,marginBottom:8}}>{p.e}</div>
          <div style={{fontSize:13.5,fontWeight:800,marginBottom:4,color:p.tc}}>{p.t}</div>
          <div style={{fontSize:11.5,color:"var(--tx4)",lineHeight:1.4}}>{p.d}</div>
        </Card>
      ))}
    </div>
    <Alert type="danger">🚨 <strong>Crisis Disclaimer:</strong> EPSE-Thrive is not a crisis service. In an emergency, call <strong>988</strong> (Suicide and Crisis Lifeline) or <strong>911</strong>. Veterans: call or text 988 then press <strong>1</strong> for the Veterans Crisis Line.</Alert>
  </div>
);

// ══════════════════════════════════════════════════════════
// ROOT APP
// ══════════════════════════════════════════════════════════
function App({onAccountSignIn, onAccountSignOut, accountLabel, onOpenAccount, busy=false, error=""}){
  const[page,setPage]=useState("home");
  const[mobileMenuOpen,setMobileMenuOpen]=useState(false);
  const[role,setRole]=useState("Admin");
  const[dark,setDark]=useState(false);
  const[showOnboarding,setShowOnboarding]=useState(true);
  const[disclaimerAccepted,setDisclaimerAccepted]=useState(false);
  const[signedIn,setSignedIn]=useState(false);
  const[currentUser,setCurrentUser]=useState(null);
  const[showSearch,setShowSearch]=useState(false);
  const[showNotifs,setShowNotifs]=useState(false);
  const[collapsed,setCollapsed]=useState(false);
  const[lang,setLang]=useState("en");
  const[simpleMode,setSimpleMode]=useState(false);
  const mainRef=useRef(null);
  const homeRole=useRef(null);

  useEffect(()=>{
    if(dark){document.body.classList.add("dark");}else{document.body.classList.remove("dark");}
  },[dark]);

  useEffect(()=>{
    const handler=(e)=>{
      if((e.ctrlKey||e.metaKey)&&e.key==="k"){e.preventDefault();setShowSearch(s=>!s);}
      if(e.key==="Escape"){setShowSearch(false);setShowNotifs(false);}
    };
    window.addEventListener("keydown",handler);
    return()=>window.removeEventListener("keydown",handler);
  },[]);

  // Browser history and role-aware navigation. Unknown destinations show a useful message.
  const nav=p=>{
    setPage(p);
    setMobileMenuOpen(false);
    const next="#/"+encodeURIComponent(p);
    if(window.location.hash!==next)window.history.pushState({page:p},"",next);
    if(mainRef.current)mainRef.current.scrollTop=0;
  };
  React.useEffect(()=>{
    const restore=()=>{
      const requested=decodeURIComponent(window.location.hash.replace(/^#\/?/,""))||"home";
      setPage(requested);
      setMobileMenuOpen(false);
    };
    window.addEventListener("popstate",restore);
    window.addEventListener("hashchange",restore);
    if(window.location.hash)restore();
    return()=>{window.removeEventListener("popstate",restore);window.removeEventListener("hashchange",restore);};
  },[]);

  const handleSignIn=(user, destination)=>{
    if(user.accountMode!=="demo" || !DEMO_USERS.some(u=>u.id===user.id)) return;
    // Normalize role first
    const roleMap={Youth:"Youth",Parent:"Family",Family:"Family",Veteran:"Veteran",School:"School",Provider:"Provider",Admin:"Admin"};
    const mappedRole=roleMap[user.role]||"Youth";
    // Calculate population from DOB before setting state
    if(user.dob){
      const age=calcAge(user.dob);
      if(age!==null){
        const pop=getEffectivePop(age,user.veteran||false);
        user.population=pop;
        user.calculatedAge=age;
      }
    }
    // Determine destination page
    const pageMap={Youth:"youth",Family:"family",Veteran:"veteran",School:"school",Provider:"provider",Admin:"coordinator"};
    const dest=pageMap[mappedRole]||"home";
    // Set all state in one synchronous batch — no setTimeout needed
    setCurrentUser(user);
    setRole(mappedRole);
    nav(destination || dest);
    setSignedIn(true);
    setDisclaimerAccepted(true);
    setShowOnboarding(false);
  };

  const handleSignOut=()=>{
    setSignedIn(false);
    setCurrentUser(null);
    setDisclaimerAccepted(false);
    setPage("home");
    onAccountSignOut?.();
  };
  const roleDefaults={Youth:"youth",Family:"family",Parent:"family",Veteran:"veteran",School:"school",Provider:"provider",Admin:"coordinator"};
  const setRoleNav=r=>{if(currentUser?.accountMode!=="demo")return;setRole(r);setShowOnboarding(false);nav(roleDefaults[r]||"home");};

  const openFromHome=destination=>{
    const role=homeRole.current || (destination==="impact" ? "Admin" : "Youth");
    homeRole.current=null;
    const sample=role==="Veteran" ? DEMO_USERS.find(user=>user.veteran) : DEMO_USERS.find(user=>user.role===role);
    if(sample)handleSignIn({...sample,role,accountMode:"demo"},destination);
  };

  // The public Home uses the original prototype screens and fictional records.
  // Real account operations remain in ConsumerApp behind API verification.
  if(accountLabel && (!signedIn || page==="home")) return <div className="prototype-home">
    <header><strong>EPSE-Thrive</strong><span>{accountLabel}</span>
      {onOpenAccount&&<button onClick={onOpenAccount}>Account services</button>}
      <button onClick={onAccountSignOut}>Sign out</button></header>
    <main>{error&&<p role="alert">{error}</p>}
      <p>Prototype · Fictional demonstration data</p>
      <Home setRole={role=>{homeRole.current=role;}} nav={openFromHome}/>
    </main>
  </div>;

  const routes={
    home:<Home nav={nav} setRole={setRoleNav}/>,
    youth:<YouthDash nav={nav} currentUser={currentUser}/>,
    explore:<ExploreCreate/>,
    wellness:<WellnessToolkit nav={nav}/>,
    journal:<JournalPage currentUser={currentUser}/>,
    mood:<MoodHistoryPage/>,
    family:<ParentDash nav={nav}/>,
    veteran:<VeteranDash nav={nav} currentUser={currentUser}/>,
    school:<SchoolForm/>,
    provider:<ProviderDash nav={nav}/>,
    coordinator:<CoordDash nav={nav}/>,
    cssrs:<CSSRSPage/>,
    trauma:<TraumaPage/>,
    safety:<SafetyPlanPage/>,
    treatment:<TreatmentPlanPage/>,
    notes:<SessionNotesPage/>,
    screening:<MoreScreeningsPage/>,
    providers:<ProviderMatchingPage/>,
    messages:<FamilyMessagesPage/>,
    progress:<ProgressPage/>,
    ehr:<EHRPage/>,
    consent:<ConsentPage/>,
    tracker:<TrackerPage/>,
    resources:<CrisisPage/>,
    appointments:<ApptPage/>,
    telehealth:<TelehealthPage/>,
    school_dash:<SchoolDistrictPage/>,
    analytics:<AnalyticsPage/>,
    impact:<ImpactReportPage/>,
    caregiver_tips:<CaregiverTipsPage/>,
    quick_referral:<QuickReferralPage/>,
    calendar:<AvailabilityCalendarPage/>,
    intake:<ClientIntakePage/>,
  };

  return(
    <>
      {!signedIn&&(
        <SignInPage onSignIn={handleSignIn} onAccountSignIn={onAccountSignIn} busy={busy} error={error}/>
      )}
      {signedIn&&!disclaimerAccepted&&(
        <DisclaimerModal onAccept={()=>setDisclaimerAccepted(true)}/>
      )}
      {showOnboarding&&page!=="home"&&disclaimerAccepted&&(
        <OnboardingModal role={role} onClose={()=>setShowOnboarding(false)}/>
      )}
      {showSearch&&<GlobalSearch nav={(p)=>{nav(p);}} onClose={()=>setShowSearch(false)}/>}
      {showNotifs&&<NotificationsPanel nav={(p)=>{nav(p);setShowNotifs(false);}} onClose={()=>setShowNotifs(false)}/>}
      {signedIn&&mobileMenuOpen&&<div className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Mobile navigation" style={{position:"fixed",inset:0,zIndex:2000,display:"flex"}}>
        <button aria-label="Close navigation" onClick={()=>setMobileMenuOpen(false)} style={{position:"absolute",inset:0,background:"rgba(0,0,0,.5)",border:0}}/>
        <div style={{position:"relative",width:"min(86vw,320px)",height:"100%",overflow:"auto"}}>
          <Sidebar page={page} nav={nav} role={role} dark={dark} setDark={setDark} collapsed={false} setCollapsed={setCollapsed} onSearch={()=>{setMobileMenuOpen(false);setShowSearch(true)}} currentUser={currentUser} onSignOut={()=>{setMobileMenuOpen(false);handleSignOut()}}/>
        </div>
      </div>}
      {signedIn&&<div className="app-shell" style={{display:"flex",height:"100vh",overflow:"hidden",background:"var(--bg)"}}>
        <Sidebar page={page} nav={nav} role={role} dark={dark} setDark={setDark} collapsed={collapsed} setCollapsed={setCollapsed} onSearch={()=>setShowSearch(true)} currentUser={currentUser} onSignOut={handleSignOut}/>
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",minWidth:0}}>
          <div className="mobile-nav-trigger" style={{padding:"8px 16px",background:"var(--card)",borderBottom:"1px solid var(--bdr)"}}>
            <button onClick={()=>setMobileMenuOpen(true)} aria-label="Open navigation" aria-expanded={mobileMenuOpen} style={{minHeight:44,minWidth:44,padding:"8px 12px",borderRadius:8,border:"1px solid var(--bdr)",background:"var(--card)",color:"var(--tx1)",fontSize:16}}>☰ Menu</button>
            <button onClick={()=>window.history.back()} style={{minHeight:44,marginLeft:8,padding:"8px 12px",borderRadius:8,border:"1px solid var(--bdr)",background:"var(--card)",color:"var(--tx1)"}}>← Back</button>
          </div>
          <RoleBar role={role} setRole={setRoleNav} nav={nav} onNotif={()=>setShowNotifs(s=>!s)} lang={lang} setLang={setLang} simpleMode={simpleMode} setSimpleMode={setSimpleMode} signedIn={signedIn} currentUser={currentUser}/>
          {/* Role Banner */}
          <RoleBanner role={role} page={page}/>
          {/* Breadcrumb */}
          <Breadcrumb page={page} nav={nav}/>
          {/* Language + Accessibility bar */}
          {(lang==="es"||simpleMode)&&(
            <div style={{background:"#FFFBEB",borderBottom:"1px solid #FCD34D",padding:"7px 28px",display:"flex",alignItems:"center",gap:16,fontSize:13,color:"#92400E",flexShrink:0}}>
              {lang==="es"&&<span>🌐 <strong>Modo español activo</strong> — Traducción de demostración. En la plataforma completa, todo el contenido estará completamente traducido.</span>}
              {simpleMode&&<span>📖 <strong>Simple reading mode active</strong> — Language simplified for accessibility.</span>}
              <div style={{marginLeft:"auto",display:"flex",gap:8}}>
                {lang==="es"&&<button onClick={()=>setLang("en")} style={{background:"none",border:"1px solid #FCD34D",borderRadius:"var(--r-xs)",padding:"3px 10px",cursor:"pointer",fontSize:12,fontWeight:700,color:"#92400E",fontFamily:"inherit"}}>Back to English</button>}
                {simpleMode&&<button onClick={()=>setSimpleMode(false)} style={{background:"none",border:"1px solid #FCD34D",borderRadius:"var(--r-xs)",padding:"3px 10px",cursor:"pointer",fontSize:12,fontWeight:700,color:"#92400E",fontFamily:"inherit"}}>Turn off simple mode</button>}
              </div>
            </div>
          )}
          <main className="main-area" ref={mainRef} id="main-content" style={{flex:1,overflowY:"auto",padding:"28px 32px",background:"var(--bg)"}} tabIndex={-1} aria-label="Page content">
            {/* Route guard — synchronous, no flash */}
            {(()=>{
              // Pages restricted to specific roles
              const ROLE_GUARDS = {
                youth:         ["Youth"],
                journal:       ["Youth","Veteran","Family"],
                mood:          ["Youth","Veteran","Family"],
                family:        ["Family"],
                veteran:       ["Veteran"],
                provider:      ["Provider"],
                coordinator:   ["Admin"],
                cssrs:         ["Provider","Admin"],
                trauma:        ["Provider","Admin"],
                notes:         ["Provider","Admin"],
                treatment:     ["Provider","Admin"],
                screening:     ["Provider","Admin"],
                school:        ["School","Admin"],
                quick_referral:["School","Admin"],
                school_dash:   ["School","Admin"],
                analytics:     ["Admin","Provider"],
                impact:        ["Admin"],
                intake:        ["Admin","Provider"],
                calendar:      ["Provider","Admin"],
                ehr:           ["Provider","Admin"],
              };
              const HOME_BY_ROLE = {
                Youth:"youth", Family:"family", Veteran:"veteran",
                School:"school", Provider:"provider", Admin:"coordinator",
              };
              const allowed = ROLE_GUARDS[page];
              const accessOk = !allowed || allowed.includes(role);
              // Synchronously determine what to render
              const renderPage = accessOk ? page : (HOME_BY_ROLE[role]||"home");
              // If mismatch, also update state so URL/breadcrumb stay in sync
              if(!accessOk) return <section role="alert" style={{padding:24}}><h2>Page not available for this account</h2><p>This area is not part of your current role.</p><button onClick={()=>nav(renderPage)}>Return to dashboard</button></section>;
              if(!Object.prototype.hasOwnProperty.call(routes,renderPage)) return <section role="alert" style={{padding:24}}><h2>Page not found</h2><p>This destination is not available.</p><button onClick={()=>nav("home")}>Go home</button></section>;
              return routes[renderPage];
            })()}
          </main>
        </div>
      </div>}
    </>
  );
}

// EPSE-Thrive Explore & Create: self-directed activities. No health data collected.
const activities = [
 {id:"ground",category:"Coping & Calm",title:"5–4–3–2–1 Grounding",minutes:5,steps:["Name five things you can see.","Notice four things you can feel.","Listen for three sounds.","Notice two scents.","Notice one taste or take a slow comfortable breath."]},
 {id:"breath",category:"Breathing",title:"Gentle Breathing",minutes:2,steps:["Breathe comfortably; don't force or hold your breath.","Follow the expanding and contracting circle.","Stop or return to normal breathing whenever you want."]},
 {id:"art",category:"Art & Creativity",title:"Draw Your Happy Place",minutes:15,steps:["Choose pencils, paint, or a digital canvas.","Draw a place—real or imagined—where you feel comfortable.","Add three details that make it yours."]},
 {id:"move",category:"Move & Exercise",title:"Five-Minute Movement Break",minutes:5,steps:["March or walk gently for one minute.","Roll shoulders slowly for thirty seconds.","Stretch arms comfortably.","Walk or move at your own pace for two minutes.","Cool down gently; stop if uncomfortable."]},
 {id:"cook",category:"Cook & Nourish",title:"Colorful Yogurt Bowl",minutes:5,steps:["Check ingredients for allergies.","Spoon plain yogurt into a bowl.","Add washed berries or sliced fruit.","Top with oats or seeds if suitable.","Enjoy; substitute dairy-free yogurt if preferred."]},
 {id:"craft",category:"Knit & Crochet",title:"First Crochet Chain",minutes:10,steps:["Gather yarn and a suitable crochet hook.","Make a slip knot and place it on the hook.","Wrap yarn over the hook and pull through the loop.","Repeat slowly to create a chain.","Try making ten chain stitches."]},
];
function ExploreCreate(){
 const [category,setCategory]=useState("All");
 const [selected,setSelected]=useState(null);
 const [favorites,setFavorites]=useState([]);
 const [step,setStep]=useState(0);
 const [phase,setPhase]=useState("In");
 const [running,setRunning]=useState(false);
 const categories=["All",...new Set(activities.map(x=>x.category)),"Create Music"];
 const visible=activities.filter(x=>category==="All"||x.category===category);
 React.useEffect(()=>{if(!running)return;const id=setInterval(()=>setPhase(p=>p==="In"?"Out":"In"),4000);return()=>clearInterval(id)},[running]);
 return <main style={{fontFamily:"system-ui",padding:20,maxWidth:920,margin:"auto",color:"#172554"}}>
 <button type="button" onClick={()=>document.getElementById("activities")?.focus()} style={{border:0,background:"transparent",textDecoration:"underline",color:"#007f78",cursor:"pointer"}}>Skip to activities</button><h1>Explore & Create</h1><p>Choose something you enjoy. No personal health information required.</p>
 <nav aria-label="Activity categories" style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:20}}>{categories.map(c=><button key={c} aria-pressed={category===c} onClick={()=>{setCategory(c);setSelected(null);setRunning(false)}} style={{padding:"10px 14px",borderRadius:22,border:"1px solid #008f86",background:category===c?"#007f78":"white",color:category===c?"white":"#163e5a",cursor:"pointer"}}>{c}</button>)}</nav>
 {category==="Create Music"?<section><h2>Create Music</h2><p>Explore original AI-generated music across genres. Music creation is coming after provider, licensing and safety review.</p></section>:<div id="activities" tabIndex={-1} style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:16}}>{visible.map(a=><article key={a.id} style={{border:"1px solid #cbd5e1",borderRadius:14,padding:18,background:"#fff"}}><small>{a.category} · {a.minutes} min</small><h2 style={{fontSize:20}}>{a.title}</h2><button onClick={()=>{setSelected(a.id);setStep(0);setRunning(false)}}>Try now</button>{" "}<button aria-pressed={favorites.includes(a.id)} onClick={()=>setFavorites(p=>p.includes(a.id)?p.filter(x=>x!==a.id):[...p,a.id])}>{favorites.includes(a.id)?"Saved ✓":"Save"}</button>{selected===a.id&&<section aria-label={a.title+" instructions"}><ol>{a.steps.map((s,i)=><li key={i} style={{fontWeight:i===step?"bold":"normal",margin:"8px 0"}}>{s}</li>)}</ol><button disabled={step===0} onClick={()=>setStep(s=>s-1)}>Previous</button>{" "}<button disabled={step===a.steps.length-1} onClick={()=>setStep(s=>s+1)}>Next</button>{a.id==="breath"&&<div style={{marginTop:16}}><div aria-live="polite" style={{width:120,height:120,borderRadius:"50%",background:"#99f6e4",display:"grid",placeItems:"center",margin:"16px auto",transform:running&&phase==="In"?"scale(1.2)":"scale(1)",transition:"transform 4s ease"}}>{running?(phase==="In"?"Breathe in":"Breathe out"):"At your pace"}</div><button onClick={()=>setRunning(x=>!x)}>{running?"Stop breathing guide":"Start breathing guide"}</button></div>}</section>}</article>)}</div>}
 <p style={{marginTop:28,fontSize:13}}>Activities are for general well-being and learning, not medical treatment. Stop any activity that causes discomfort.</p></main>;
}


const wellnessActivities = [
 {id:"ground",category:"Calm & Coping",title:"5–4–3–2–1 Grounding",minutes:5,steps:["Name five things you can see.","Notice four things you can feel.","Listen for three sounds.","Notice two scents.","Notice one taste or take a slow comfortable breath."]},
 {id:"breath",category:"Breathing",title:"Gentle Breathing",minutes:2,steps:["Breathe comfortably; don't force or hold your breath.","Follow the expanding and contracting circle.","Stop or return to normal breathing whenever you want."]},
 {id:"art",category:"Creative Expression",title:"Drawing: your happy place",minutes:15,steps:["Choose pencils, paint, or a digital canvas.","Draw a place—real or imagined—where you feel comfortable.","Add three details that make it yours."]},
 {id:"move",category:"Physical Fitness",title:"Exercise routine: a movement break",minutes:5,steps:["March or walk gently for one minute.","Roll shoulders slowly for thirty seconds.","Stretch arms comfortably.","Walk or move at your own pace for two minutes.","Cool down gently; stop if uncomfortable."]},
 {id:"cook",category:"Cook & Nourish",title:"Colorful Yogurt Bowl",minutes:5,steps:["Check ingredients for allergies.","Spoon plain yogurt into a bowl.","Add washed berries or sliced fruit.","Top with oats or seeds if suitable.","Enjoy; substitute dairy-free yogurt if preferred."]},
 {id:"craft",category:"Creative Expression",title:"Crocheting: your first chain",minutes:10,steps:["Gather yarn and a suitable crochet hook.","Make a slip knot and place it on the hook.","Wrap yarn over the hook and pull through the loop.","Repeat slowly to create a chain.","Try making ten chain stitches."]},
 {id:"body",category:"Calm & Coping",title:"Body scan meditation",minutes:5,steps:["Find a comfortable position.","Notice how your feet, shoulders and hands feel without trying to change anything.","Pause or stop whenever you want."]},
 {id:"journal",category:"Calm & Coping",title:"Mood journal",minutes:5,steps:["Choose a mood in your Wellness Journal.","Pick a prompt or write in your own words.","Reflect on one small step for tomorrow."]},
 {id:"music",category:"Music",title:"Calm playlist",minutes:10,steps:["Choose music you enjoy from your own library.","Keep the volume comfortable.","Notice how the music makes you feel. Switch songs or pause whenever you like."]},
 {id:"run",category:"Physical Fitness",title:"Running",minutes:10,steps:["Choose a safe place and a comfortable pace.","Start with walking if you prefer.","Take breaks as needed; stop if uncomfortable."]},
 {id:"dance",category:"Physical Fitness",title:"Dancing",minutes:10,steps:["Make room to move safely.","Put on a favorite song from your own library.","Move in a way that feels comfortable to you."]},
 {id:"yoga",category:"Physical Fitness",title:"Yoga",minutes:10,steps:["Choose gentle stretches you already know.","Move slowly without forcing a stretch.","Rest or stop if uncomfortable."]},
 {id:"sing",category:"Music",title:"Singing",minutes:10,steps:["Choose a song or melody you like.","Hum or sing at a comfortable volume.","Try writing a few lines of your own lyrics."]},
 {id:"sew",category:"Creative Expression",title:"Sewing",minutes:15,steps:["Choose a simple fabric project.","Ask for help with tools or needles when needed.","Work at your own pace and put tools away when finished."]},
];
function WellnessToolkit({nav}){
 const [category,setCategory]=useState("Calm & Coping");
 const [selected,setSelected]=useState("ground");
 const [favorites,setFavorites]=useState([]);
 const favorite=id=>setFavorites(saved=>saved.includes(id)?saved.filter(item=>item!==id):[...saved,id]);

 const [phase,setPhase]=useState("In");
 const [running,setRunning]=useState(false);
 const categories=[...new Set(wellnessActivities.map(x=>x.category)),"Create Music"];
 const visible=wellnessActivities.filter(x=>x.category===category);
 const activity=visible.find(x=>x.id===selected)||visible[0];
 useEffect(()=>{if(!running)return;const id=setInterval(()=>setPhase(p=>p==="In"?"Out":"In"),4000);return()=>clearInterval(id)},[running]);
 const changeCategory=value=>{setCategory(value);setSelected(wellnessActivities.find(a=>a.category===value)?.id||"");setRunning(false);setPhase("In");};
 return <div className="pg wellness-toolkit">
 <EW>Wellness</EW><h1>My Wellness Toolkit</h1><p>Choose what you need today. Your tools, tips and exercise will appear below.</p>
 <div className="toolkit-selectors">
  <label>Wellness area<select style={iSt} value={category} onChange={e=>changeCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
  {activity&&<label>Choose an activity<select style={iSt} value={activity.id} onChange={e=>{setSelected(e.target.value);setRunning(false);setPhase("In");}}>{visible.map(a=><option key={a.id} value={a.id}>{a.title}</option>)}</select></label>}
 </div>
 {category==="Create Music"?<Card><h2>Create Music</h2><p>Music creation is a planned feature. You can explore Singing and Calm playlist in Music now.</p><Btn onClick={()=>changeCategory("Music")}>Explore music activities</Btn></Card>:activity&&<section className="toolkit-detail" aria-label="Selected wellness activity" aria-live="polite">
  <Card>
   <div className="toolkit-activity-heading"><div><EW>{activity.category} · About {activity.minutes} minutes</EW><h2>{activity.title}</h2></div><button className="toolkit-favorite" aria-pressed={favorites.includes(activity.id)} onClick={()=>favorite(activity.id)}>{favorites.includes(activity.id)?"★ Favorite":"☆ Favorite"}</button></div>
   <div className="toolkit-guidance">
    <section><h3>Your exercise</h3><ol>{activity.steps.map((step,i)=><li key={i}>{step}</li>)}</ol>{activity.id==="journal"&&nav&&<Btn onClick={()=>nav("journal")}>Open Wellness Journal →</Btn>}
    {activity.id==="breath"&&<div className="toolkit-breathing"><div className="toolkit-breath-circle" style={{transform:running&&phase==="In"?"scale(1.12)":"scale(1)",transition:"transform 4s ease"}}>{running?(phase==="In"?"Breathe in":"Breathe out"):"At your pace"}</div><Btn onClick={()=>setRunning(x=>!x)}>{running?"Stop breathing guide":"Start breathing guide"}</Btn></div>}</section>
    <aside><h3>Tools & tips</h3><p>{["music","sing","dance"].includes(activity.id)?"Use music from your own library and keep the volume comfortable. This toolkit does not play or generate music yet.":["art","craft","sew"].includes(activity.id)?"Gather the materials listed in your exercise. Start with a small project and ask for help with unfamiliar tools.":activity.id==="cook"?"Check ingredients and allergies first. Ask for help with food preparation if needed.":"Choose a comfortable, safe space. Go at your own pace, adapt the activity to what works for you, and pause whenever you want."}</p><p className="toolkit-tip">There is no score to achieve. A small step counts.</p></aside>
   </div>
  </Card>
 </section>}
 {nav&&<div className="toolkit-footer-links"><button onClick={()=>nav("journal")}>Wellness Journal →</button><button onClick={()=>nav("resources")}>Support & crisis resources →</button></div>}
 <p className="journal-demo-note">Activities are for general well-being and learning. Favorites are temporary in this demo.</p>
 </div>;
}

export default App;
