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
  imageDisclosure: "Images are AI-generated illustrations and may not show actual customers or completed jobs.",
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
    image: "/images/large/HandyFix_Service_01.webp",
    alt: "Illustration of a technician inspecting a home electrical panel.",
  },
  {
    name: "Plumbing repairs",
    description:
      "Help with taps, sinks, pipes, water systems and burst pipes.",
    image: "/images/large/HandyFix_Service_03.webp",
    alt: "Illustration of a technician repairing plumbing beneath a sink.",
  },
] as const;

export const serviceImages = [
  { file: "HandyFix_Service_01.webp", folder: "large", thumbnailFolder: "tile", alt: "Illustration of a technician inspecting an electrical panel." },
  { file: "HandyFix_Service_02.webp", folder: "large", thumbnailFolder: "tile", alt: "Illustration of a service van outside a home." },
  { file: "HandyFix_Service_03.webp", folder: "large", thumbnailFolder: "tile", alt: "Illustration of a technician repairing plumbing under a sink." },
  { file: "HandyFix_Service_04.webp", folder: "large", thumbnailFolder: "tile", alt: "Illustration of a technician checking an overhead electrical fitting." },
  { file: "HandyFix_Service_05.webp", folder: "large", thumbnailFolder: "tile", alt: "Illustration of a technician working on blue household water pipes." },
  { file: "HandyFix_Service_06.webp", folder: "large", thumbnailFolder: "tile", alt: "Illustration of a technician checking an electrical connection." },
  { file: "HandyFix_Service_07.webp", folder: "large", thumbnailFolder: "tile", alt: "Illustration of a technician maintaining a household electrical switch." },
  { file: "HandyFix_Service_08.webp", folder: "large", thumbnailFolder: "tile", alt: "Illustration of a technician discussing a repair with a customer." },
  { file: "HandyFix_Service_09.webp", folder: "large", thumbnailFolder: "tile", alt: "Illustration of a technician meeting a customer and family at home." },
  { file: "HandyFix_Service_10.webp", folder: "large", thumbnailFolder: "tile", alt: "Illustration of a technician repairing an exterior water pipe." },
  { file: "HandyFix_Service_01.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Indoor electrical distribution box diagnosis." },
  { file: "HandyFix_Service_02.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Main water valve and pipe repair." },
  { file: "HandyFix_Service_03.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Ceiling conduit and junction box repair." },
  { file: "HandyFix_Service_04.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Water pumping machine calibration." },
  { file: "HandyFix_Service_05.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Kitchen drain and sink plumbing repair." },
  { file: "HandyFix_Service_06.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Outdoor changeover switch maintenance." },
  { file: "HandyFix_Service_07.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Underground compound pipe repair." },
  { file: "HandyFix_Service_08.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Wall socket and circuit continuity check." },
  { file: "HandyFix_Service_09.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Wall socket and circuit continuity check." },
  { file: "HandyFix_Service_10.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Overhead water tank system inspection." },
  { file: "HandyFix_Service_11.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Veranda breaker panel installation." },
  { file: "HandyFix_Service_12.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Exterior multi-story PPR pipe installation." },
  { file: "HandyFix_Service_13.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Mobile service dispatch van loading." },
  { file: "HandyFix_Service_14.webp", folder: "gallery", thumbnailFolder: "gallery", alt: "Lead technician consulting with a customer." },
] as const;

export const heroImages = [
  { file: "HandyFix_Service_01.webp", alt: "Illustration of a technician inspecting an electrical panel." },
  { file: "HandyFix_Service_03.webp", alt: "Illustration of a technician repairing plumbing beneath a sink." },
  { file: "HandyFix_Service_05.webp", alt: "Illustration of a technician fitting household water pipes." },
  { file: "HandyFix_Service_08.webp", alt: "Illustration of a technician discussing a repair with a customer." },
  { file: "HandyFix_Service_10.webp", alt: "Illustration of a technician repairing an exterior water pipe." },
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
