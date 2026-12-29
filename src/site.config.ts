export type SkillGroup = { title: string; skills: string[][] };

export type Role = {
  title: string;
  period: string;
  current: boolean;
  points: string[];
};

export const site = {
  name: "Ganesh Chilkuri",
  monogram: "GC",
  title: "Java Backend Developer",
  headline:
    "Java Backend Developer | Spring Boot · Microservices · REST APIs | MongoDB · AWS | Enterprise Integration Engineer",
  description:
    "Ganesh Chilkuri is a Java backend developer in Hyderabad who builds Spring Boot services, REST APIs and enterprise integrations.",
  location: "Hyderabad, India",
  address: {
    locality: "Kukatpally, Hyderabad",
    region: "Telangana",
    country: "IN",
  },
  accent: "#f2ad45",

  email: "ganeshchilkuri@gmail.com",
  linkedin: "https://www.linkedin.com/in/ganesh-chilkuri",
  githubUsername: "Ganeshchilkuri",
  web3formsKey: process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "",
  resumeFileName: "Ganesh_Chilkuri_Resume.pdf",

  hero: {
    greeting: "Hi, I’m Ganesh.",
    role: ["Java Backend", "Developer."],
    pitch:
      "I build backend applications, REST APIs, and enterprise integrations — software that reliably moves data between systems.",
  },

  about: {
    lead: "I’m a software engineer at ITD Tech in Hyderabad. I build the Java services that sit between enterprise platforms and keep their data in step.",
    paragraphs: [
      "Most of my work is Spring Boot: connectors, sync pipelines, and the retry and tracking logic around them. Integration work taught me to plan for failure first. APIs throttle you, webhooks arrive twice, and a batch can stop halfway. I like building systems where each of those has a known answer.",
      "I started on the Salesforce side as an intern, working with Apex and Lightning Web Components, and moved to backend services when I joined full time. Right now I’m going deeper into distributed systems and backend architecture.",
    ],
    facts: [
      { label: "Now", value: "Software Engineer, ITD Tech" },
      { label: "Based in", value: "Hyderabad, India" },
      { label: "Looking for", value: "Java backend and Java full-stack roles" },
    ],
  },

  skills: [
    {
      title: "Languages",
      skills: [["Java 8/11/17", "SQL", "JavaScript", "Apex"]],
    },
    {
      title: "Backend",
      skills: [
        [
          "Spring Boot",
          "Spring MVC",
          "Spring Data JPA",
          "Hibernate",
          "Microservices",
          "RESTful APIs",
          "Maven",
        ],
      ],
    },
    {
      title: "Messaging & Integration",
      skills: [
        ["ActiveMQ", "Webhooks", "OAuth 2.0", "JWT", "SAML", "SSO", "mTLS"],
      ],
    },
    {
      title: "Databases & Cloud",
      skills: [["MongoDB", "MySQL", "Supabase", "AWS (EC2, S3, Lambda)"]],
    },
    {
      title: "Tools & Testing",
      skills: [
        [
          "Git",
          "GitHub",
          "GitLab CI/CD",
          "Postman",
          "Jira",
          "JUnit",
          "Mockito",
          "Agile/Scrum",
        ],
      ],
    },
    {
      title: "Frontend & Salesforce",
      skills: [
        ["React.js", "Next.js", "HTML", "CSS"],
        ["Apex", "LWC", "Visualforce", "SOQL", "Flows"],
      ],
    },
  ] satisfies SkillGroup[],

  employer: {
    name: "ITD Tech",
    formerly: "iTalent Digital",
    location: "Hyderabad",
    period: "Dec 2024 – Present",
    roles: [
      {
        title: "Software Engineer",
        period: "Sep 2025 – Present",
        current: true,
        points: [
          "Developing Java Spring Boot microservices and RESTful APIs powering integrations between the SmartConX platform and Gainsight Community, Marketo, and CheckStep.",
          "Implemented retry mechanisms with exponential backoff for failed webhook deliveries and automatic recovery of failed entities across third-party connectors.",
          "Built MongoDB-backed message status tracking and added database indexing for connector API queries.",
          "Secured a SAP-to-CheckStep connector with mTLS session-key authentication; handled 403/429 rate limiting on external APIs.",
          "Delivered rebuild, incremental, and bulk data sync pipelines and full-stack features across React and Spring Boot, using ActiveMQ for async messaging in Agile sprints.",
        ],
      },
      {
        title: "Software Engineer Intern",
        period: "Dec 2024 – Aug 2025",
        current: false,
        points: [
          "Developed Salesforce applications using Apex, Lightning Web Components, Visualforce, and REST APIs, including a Knowledge Article translation tracking service.",
          "Implemented OAuth 2.0, JWT, SAML, and SSO integrations using Named Credentials.",
        ],
      },
    ] satisfies Role[],
  },

  education: [
    {
      title: "B.Tech in Computer Science",
      detail: "Malla Reddy University, 2021 – 2025",
    },
  ],

  certifications: [
    { title: "Salesforce Platform Developer I", detail: "2025" },
    { title: "Salesforce AI Associate", detail: "2025" },
    { title: "Data Analytics with Python", detail: "NPTEL, 2024" },
    { title: "Programming in Java", detail: "NPTEL, 2023" },
  ],
};

export const navigation = [
  { label: "About", section: "about" },
  { label: "Skills", section: "skills" },
  { label: "Experience", section: "experience" },
  { label: "Case studies", section: "work" },
  { label: "Contact", section: "contact" },
];

export const githubUrl = site.githubUsername
  ? `https://github.com/${site.githubUsername}`
  : null;
