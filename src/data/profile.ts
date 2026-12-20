// All profile content lives here. Edit values in this file to update the whole site.
// Leave a link as "" until the real one is known: its buttons stay hidden.

export const profile = {
  name: "Adepu Vishal",
  handle: "VISHAL Adepu",
  initials: "AV",
  role: "Cyber Security · Full-Stack Development",
  location: "Hyderabad, Telangana, India",
  timeZone: "Asia/Kolkata",
  email: "adepuvishal17@gmail.com",
  links: {
    linkedin: "https://www.linkedin.com/in/vishaladepu/",
    github: "https://github.com/ADEPUVISHAL",
    resume: "https://drive.google.com/file/d/1fjsjNSX6GnHkVAlNQxp-PnpgR9J-80GT/view?usp=sharing",
  },
  summary:
    "M.Tech Cyber Security student who builds full-stack applications with Java, Spring Boot and React, and studies how they are attacked and defended.",
  about: [
    "I am pursuing an M.Tech in Cyber Security at JNTUH University College of Engineering, Jagtial, after a B.Tech in CSE (Cyber Security) from Geethanjali College of Engineering and Technology.",
    "My work sits between two disciplines: building web applications end to end, and assessing them for weaknesses. As a Cyber Security Intern at Supraja Technologies I completed 12 vulnerability assessments, reporting SQL Injection, XSS and password/OTP bypass findings.",
    "My projects range from an OTT streaming platform to a network intrusion detection system built on machine learning and deep learning models.",
  ],
} as const;

export type Education = { degree: string; school: string; when: string; detail?: string };
export const education: Education[] = [
  {
    degree: "M.Tech — Cyber Security",
    school: "JNTUH University College of Engineering, Jagtial",
    when: "Expected 2027",
  },
  {
    degree: "B.Tech — CSE (Cyber Security)",
    school: "Geethanjali College of Engineering and Technology",
    when: "2024",
    detail: "CGPA 7.73",
  },
];

export const experience = [
  {
    role: "Cyber Security Intern",
    company: "Supraja Technologies",
    when: "August 2022 — October 2022",
    points: [
      "Completed 12 vulnerability assessments.",
      "Reported SQL Injection, Cross-Site Scripting (XSS) and password/OTP bypass findings.",
    ],
    tools: ["Burp Suite", "Nmap", "Google Dorking"],
  },
] as const;

// Add real certifications and achievements here; sections appear once the lists have entries.
export const certifications: { title: string; issuer: string; year?: string }[] = [];
export const achievements: string[] = [];

export type SkillGroup = { id: string; label: string; skills: string[] };
export const skillGroups: SkillGroup[] = [
  { id: "languages", label: "Languages", skills: ["Java", "Python", "C", "C++", "JavaScript"] },
  { id: "frontend", label: "Frontend", skills: ["React", "Redux", "Material UI"] },
  { id: "backend", label: "Backend", skills: ["Spring Boot", "Flask", "REST APIs", "Maven"] },
  { id: "data", label: "Databases", skills: ["MongoDB", "MySQL", "PostgreSQL", "Firebase"] },
  { id: "cloud", label: "Cloud & DevOps", skills: ["AWS EC2", "Docker", "Git", "GitHub"] },
  { id: "security", label: "Security", skills: ["Burp Suite", "Nmap", "Google Dorking"] },
  { id: "ml", label: "ML & DL", skills: ["Random Forest", "KNN", "CNN", "LSTM"] },
  { id: "tools", label: "Tools", skills: ["Postman", "Swagger", "VMware"] },
];

export const quickSkills = [
  "Java", "Python", "JavaScript", "React", "Spring Boot", "Flask",
  "AWS EC2", "Docker", "Git", "MongoDB", "MySQL", "Cybersecurity",
];

export type Project = {
  id: string;
  code: string;
  title: string;
  kind: string;
  description: string;
  stack: string[];
};
export const projects: Project[] = [
  {
    id: "project-001",
    code: "001",
    title: "OTT Streaming Platform",
    kind: "Full-stack web application",
    description:
      "A streaming platform with a React front end talking to Spring Boot services over REST APIs, with MongoDB and MySQL for data. The application is containerised with Docker and deployed on AWS EC2.",
    stack: ["React", "Spring Boot", "REST APIs", "MongoDB", "MySQL", "Docker", "AWS EC2"],
  },
  {
    id: "project-002",
    code: "002",
    title: "Weather Application",
    kind: "Web application",
    description: "An application for looking up weather information.",
    stack: [],
  },
  {
    id: "project-003",
    code: "003",
    title: "Steganography Application",
    kind: "Security tool",
    description: "An application for hiding information inside other files.",
    stack: [],
  },
  {
    id: "project-004",
    code: "004",
    title: "Network Intrusion Detection System",
    kind: "Machine learning & deep learning",
    description:
      "An intrusion detection system trained on the KDDCup 99 dataset, comparing Random Forest and KNN with CNN and LSTM models, served through a Python and Flask application backed by MongoDB and Firebase.",
    stack: ["KDDCup 99", "Random Forest", "KNN", "CNN", "LSTM", "Python", "Flask", "MongoDB", "Firebase"],
  },
  {
    id: "project-005",
    code: "005",
    title: "Cyber Complaint Generator",
    kind: "Chatbot & file securing",
    description: "A cyber complaint generator with a chatbot and file securing.",
    stack: [],
  },
];

export function configuredLinks() {
  const out: { id: "email" | "linkedin" | "github" | "resume"; label: string; href: string }[] = [
    { id: "email", label: "Email", href: `mailto:${profile.email}` },
  ];
  if (profile.links.linkedin) out.push({ id: "linkedin", label: "LinkedIn", href: profile.links.linkedin });
  if (profile.links.github) out.push({ id: "github", label: "GitHub", href: profile.links.github });
  if (profile.links.resume) out.push({ id: "resume", label: "Resume", href: profile.links.resume });
  return out;
}
