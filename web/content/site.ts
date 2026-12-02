export const contact = {
  emergencyNumber: "0901153407",
  emergencyHref: "tel:0901153407",
  emergencyHours: "8:00 a.m.–6:00 p.m.",
  whatsappNumber: "0903 332 1799",
  whatsappHref: "https://wa.me/2349033321799",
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
  pricingNote: "We see the job first, then tell you the cost.",
  footer: "HandyFix Services provides electrical and plumbing repairs in Benin City and nearby areas.",
} as const;

export const emergencyCopy = {
  safety:
    "If a socket is sparking, keep people away and do not touch it, connected appliances or exposed wires. If there is a fire or immediate danger, leave the area and contact emergency services.",
  callLabel: "Call the emergency line",
  hours: "Calls only, 8:00 a.m.–6:00 p.m.",
  costNote:
    "Emergency call-outs cost more. The price is discussed after the technician has seen the job.",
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
      "Keep people away and do not touch the socket, connected appliance or exposed wires. If there is fire or immediate danger, leave the area and contact emergency services. HandyFix's call-only emergency line is 0901153407, open 8:00 a.m.–6:00 p.m.",
  },
  {
    question: "How much does a repair or emergency call-out cost?",
    answer:
      "HandyFix does not give a price before seeing the job. Emergency call-outs cost more. The price is discussed after the technician has seen the work; the chatbot cannot provide an amount or estimate.",
  },
  {
    question: "Can I pay online, and is the work guaranteed?",
    answer:
      "The website does not accept online payments. HandyFix has no guarantee policy, so the chatbot must not promise a warranty or refund.",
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
