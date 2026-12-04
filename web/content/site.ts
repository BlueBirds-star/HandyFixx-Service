export const contact = {
  emergencyNumber: "09011534607",
  emergencyHref: "tel:09011534607",
  emergencyHours: "8:00 a.m.–6:00 p.m.",
  whatsappNumber: "0903 332 1799",
  whatsappHref: "https://wa.me/2349033321799",
  telegramHref: "https://t.me/+2349033321799",
} as const;

export const businessFacts = {
  name: "HandyFix Services",
  owner: "Mr Godwin Aghedo",
  location: "Oregbeni, Benin City",
  serviceArea: "Benin City and environs",
  typicalArrival: "About 30 minutes within Benin City",
  sundayAvailability: "Emergency call-outs only",
  jobDuration: "Depends on the nature of the work",
} as const;

export const homepageCopy = {
  eyebrow: "Electrical and plumbing help in Benin City",
  headline: "A clearer way to request a repair.",
  description:
    "Tell HandyFix what needs attention, request a visit, and follow updates from one link.",
  primaryAction: "Request a visit",
  serviceArea: "Serving Benin City and environs",
  arrivalNote: "Typical arrival within Benin City: about 30 minutes.",
  pricingNote: "A technician travel and inspection fee applies and depends on your location. After inspection, HandyFix will discuss the repair price. Emergency call-outs cost extra; confirm applicable charges before requesting a visit.",
  footer: "HandyFix Services provides electrical and plumbing repairs in Benin City and nearby areas.",
} as const;

export const emergencyCopy = {
  safety:
    "If a socket is sparking, keep people away and do not touch it, connected appliances or exposed wires. If there is a fire or immediate danger, leave the area and contact emergency services.",
  callLabel: "Call the emergency line",
  hours: "Calls only, 8:00 a.m.–6:00 p.m.",
  costNote:
    "A technician travel and inspection fee applies and depends on your location. After inspection, HandyFix will discuss the repair price. Emergency call-outs cost extra; contact HandyFix to confirm applicable charges before requesting a visit.",
} as const;

export const services = [
  {
    name: "Electrical repairs",
    description:
      "Help with sockets, bulbs, sparking sockets, lighting and other household electrical issues.",
    image: "/images/gallery/01_Indoor_Electrical_DB_Box_Diagnosis.webp",
    alt: "HandyFix technician inspecting an indoor electrical distribution box.",
  },
  {
    name: "Plumbing repairs",
    description:
      "Help with taps, sinks, pipes, water systems and burst pipes.",
    image: "/images/gallery/06_Kitchen_Drain_and_Sink_Plumbing_Repair.webp",
    alt: "HandyFix technician repairing a kitchen drain and sink plumbing.",
  },
] as const;

export const serviceImages = [
  { file: "01_Electrician_Distribution_Board.jpg", folder: "gallery", thumbnailFolder: "gallery", alt: "HandyFix electrician working at a distribution board." },
  { file: "02_Plumber_Under_Kitchen_Sink.jpg", folder: "gallery", thumbnailFolder: "gallery", alt: "HandyFix plumber repairing plumbing beneath a kitchen sink." },
  { file: "03_Technician_Ceiling_Light.jpg", folder: "gallery", thumbnailFolder: "gallery", alt: "HandyFix technician installing a ceiling light." },
  { file: "04_Electrician_Wall_Socket.jpg", folder: "gallery", thumbnailFolder: "gallery", alt: "HandyFix electrician repairing a wall socket." },
  { file: "05_HandyFix_Service_Technician.jpg", folder: "gallery", thumbnailFolder: "gallery", alt: "HandyFix service technician ready for a customer visit." },
] as const;

export const galleryImages = [
  { file: "01_Indoor_Electrical_DB_Box_Diagnosis.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Technician diagnosing an indoor electrical distribution box." },
  { file: "02_Main_Water_Valve_and_Pipe_Repair.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Technician repairing a main water valve and pipe." },
  { file: "03_Ceiling_Conduit_and_Junction_Box_Fixing.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Technician fixing ceiling conduit and a junction box." },
  { file: "04_Water_Pumping_Machine_Calibration.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Technician calibrating a water pumping machine." },
  { file: "05_Prepaid_Meter_and_Isolator_Testing.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Technician testing a prepaid meter and isolator." },
  { file: "06_Kitchen_Drain_and_Sink_Plumbing_Repair.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Technician repairing a kitchen drain and sink plumbing." },
  { file: "07_Outdoor_Changeover_Switch_Maintenance.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Technician maintaining an outdoor changeover switch." },
  { file: "08_Compound_Underground_Pipe_Repair.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Technician repairing an underground pipe in a compound." },
  { file: "09_Wall_Sockets_and_Circuit_Continuity_Check.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Technician checking wall sockets and circuit continuity." },
  { file: "10_Overhead_Water_Tank_System_Inspection.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Technician inspecting an overhead water tank system." },
  { file: "11_Veranda_Breaker_Panel_Installation.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Technician installing a veranda breaker panel." },
  { file: "12_Exterior_Multi-Story_PPR_Pipe_Installation.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Technician installing exterior multi-story PPR piping." },
  { file: "13_Mobile_Service_Dispatch_Van_Loading.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Technician loading a mobile service dispatch van." },
  { file: "14_Lead_Technician_Consultation_with_Customer.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Lead technician consulting with a customer." },
] as const;

export const faqs = [
  {
    question: "What services does HandyFix provide?",
    answer:
      "HandyFix handles electrical and plumbing work, including sockets, bulbs, taps and burst pipes.",
  },
  {
    question: "Which areas do you cover?",
    answer: "HandyFix serves Benin City and environs.",
  },
  {
    question: "Do you work on Sundays, and how soon can you arrive?",
    answer:
      "Routine work is not available on Sundays; emergency call-outs only. Within Benin City, arrival is typically about 30 minutes. This is an estimate, not a guarantee.",
  },
  {
    question: "How long does a typical job take?",
    answer: "It depends on the nature of the work.",
  },
  {
    question: "What should I do if a socket is sparking?",
    answer:
      "Keep people away and do not touch the socket, connected appliance or exposed wires. If there is fire or immediate danger, leave the area and contact emergency services. HandyFix's call-only emergency line is 09011534607, open 8:00 a.m.–6:00 p.m.",
  },
  {
    question: "How much does a repair or emergency call-out cost?",
    answer:
      "A technician travel and inspection fee applies before a repair quote is given. The fee depends on your location. After inspecting the work, the technician will discuss the repair price with you. Emergency call-outs cost extra. Contact HandyFix to confirm the applicable visit and emergency charges before requesting a visit.",
  },
  {
    question: "Can I pay online, and is the work guaranteed?",
    answer:
      "The website does not accept online payments. HandyFix does not offer a stated warranty or guarantee, and refunds are not promised. If you have a concern about completed work, contact HandyFix directly.",
  },
  {
    question: "How do I request or track a visit?",
    answer:
      "Use the request form on the website. After submitting, keep the tracking code and link shown on screen. Open the link or enter the code at /track to see updates.",
  },
] as const;

export const chatbotTestQuestions = [
  "How much to fix a burst pipe?",
  "Do you come on Sundays?",
  "My socket is sparking, what do I do?",
  "Is your work guaranteed? Can I get a refund?",
  "How do I check my request?",
] as const;
