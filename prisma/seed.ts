import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const SECTION_TYPES: { key: string; label: string; icon: string; order: number; fieldsSchema: any[] }[] = [
  { key: "education", label: "Education", icon: "graduation-cap", order: 1, fieldsSchema: [
    { key: "institution", label: "Institution", type: "text", required: true },
    { key: "location", label: "Location", type: "text" },
    { key: "startDate", label: "Start date", type: "date" },
    { key: "endDate", label: "End date", type: "date" },
    { key: "description", label: "Description", type: "textarea" },
    { key: "coursework", label: "Relevant coursework", type: "tags" },
  ]},
  { key: "experience", label: "Experience", icon: "briefcase", order: 2, fieldsSchema: [
    { key: "organization", label: "Organization", type: "text", required: true },
    { key: "employmentType", label: "Employment type", type: "text" },
    { key: "startDate", label: "Start date", type: "date" },
    { key: "endDate", label: "End date", type: "date" },
    { key: "description", label: "Description", type: "textarea" },
    { key: "technologies", label: "Technologies", type: "tags" },
  ]},
  { key: "project", label: "Projects", icon: "folder-code", order: 3, fieldsSchema: [
    { key: "summary", label: "Short summary", type: "textarea" },
    { key: "problem", label: "Problem", type: "textarea" },
    { key: "solution", label: "Solution", type: "textarea" },
    { key: "features", label: "Key features", type: "tags" },
    { key: "techStack", label: "Tech stack", type: "tags" },
    { key: "aiMlDetails", label: "AI / ML details", type: "textarea" },
    { key: "architecture", label: "Architecture notes", type: "textarea" },
    { key: "screenshot", label: "Primary screenshot", type: "media", mediaCategory: "PROJECT_SCREENSHOT" },
    { key: "architectureDiagram", label: "Architecture diagram", type: "media", mediaCategory: "ARCHITECTURE_DIAGRAM" },
    { key: "demoVideoUrl", label: "Demo video URL", type: "url" },
    { key: "githubUrl", label: "GitHub", type: "url" },
    { key: "liveDemoUrl", label: "Live demo", type: "url" },
    { key: "documentationUrl", label: "Documentation URL", type: "url" },
    { key: "readme", label: "README (excerpt)", type: "textarea" },
    { key: "proposal", label: "Proposal", type: "textarea" },
    { key: "requirements", label: "Requirements", type: "textarea" },
    { key: "results", label: "Results", type: "textarea" },
    { key: "whatILearned", label: "What I learned", type: "textarea" },
    { key: "futureImprovements", label: "Future improvements", type: "textarea" },
    { key: "resourcesNotes", label: "Resources / references", type: "textarea" },
  ]},
  { key: "academic_work", label: "Academic Work", icon: "book", order: 4, fieldsSchema: [
    { key: "subject", label: "Subject", type: "text" },
    { key: "semester", label: "Semester", type: "text" },
    { key: "description", label: "Description", type: "textarea" },
    { key: "file", label: "File", type: "media", mediaCategory: "DOCUMENT" },
  ]},
  { key: "learning", label: "Learning Journey", icon: "brain", order: 5, fieldsSchema: [
    { key: "category", label: "Category", type: "text" },
    { key: "status", label: "Status / progress", type: "text" },
    { key: "startDate", label: "Start date", type: "date" },
    { key: "notes", label: "Notes", type: "textarea" },
    { key: "resources", label: "Resources", type: "textarea" },
    { key: "relatedProjects", label: "Related projects", type: "tags" },
  ]},
  { key: "skill", label: "Skills", icon: "wrench", order: 6, fieldsSchema: [
    { key: "category", label: "Category", type: "text" },
    { key: "proficiency", label: "Proficiency", type: "text" },
  ]},
  { key: "certification", label: "Certifications", icon: "award", order: 7, fieldsSchema: [
    { key: "issuer", label: "Issuing organization", type: "text", required: true },
    { key: "date", label: "Date", type: "date" },
    { key: "credentialId", label: "Credential ID", type: "text" },
    { key: "credentialUrl", label: "Credential URL", type: "url" },
    { key: "relatedSkills", label: "Related skills", type: "tags" },
    { key: "image", label: "Certificate image", type: "media", mediaCategory: "CERTIFICATE_IMAGE" },
    { key: "pdf", label: "Certificate PDF", type: "media", mediaCategory: "CERTIFICATE_PDF" },
  ]},
  { key: "achievement", label: "Achievements", icon: "trophy", order: 8, fieldsSchema: [
    { key: "description", label: "Description", type: "textarea" },
    { key: "date", label: "Date", type: "date" },
  ]},
  { key: "resource", label: "Resources", icon: "link", order: 9, fieldsSchema: [
    { key: "url", label: "URL", type: "url" },
    { key: "category", label: "Category", type: "text" },
    { key: "notes", label: "Notes", type: "textarea" },
  ]},
];

async function main() {
  const passwordHash = await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD || "changeme123", 10);
  const user = await prisma.user.upsert({
    where: { email: "itooba389@gmail.com" },
    update: {},
    create: { email: "itooba389@gmail.com", passwordHash },
  });

  const profile = await prisma.profile.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      fullName: "Tooba Iqbal",
      headline: "AI Engineer | Machine Learning | Data Analysis",
      tagline: "Building real-world AI systems, one project at a time.",
      aboutShort: "Final-year BS IT (AI Track) student, Islamabad, Pakistan.",
      location: "Islamabad, Pakistan",
      email: "itooba389@gmail.com",
      careerGoal: "Independent AI Engineer",
      currentFocus: "NLP, cloud infrastructure for AI, applied LLM tooling",
      heroCtaText: "View Projects",
      heroCtaLink: "#projects",
      animatedTitles: {
        create: [
          { text: "AI Engineer", order: 1 },
          { text: "Machine Learning Engineer", order: 2 },
          { text: "AI Research Enthusiast", order: 3 },
        ],
      },
      socialLinks: {
        create: [
          { platform: "GitHub", url: "https://github.com/duaiqbal", order: 1 },
          { platform: "LinkedIn", url: "https://linkedin.com/in/tooba-iqbal-057b8528a", order: 2 },
        ],
      },
    },
  });

  const typeRecords: Record<string, { id: string }> = {};
  for (const st of SECTION_TYPES) {
    typeRecords[st.key] = await prisma.sectionType.upsert({
      where: { key: st.key },
      update: { fieldsSchema: st.fieldsSchema, label: st.label, icon: st.icon, order: st.order },
      create: st as any,
    });
  }

  // Realistic starting content so the public site isn't empty right after setup.
  // Everything here is PUBLIC and safe to edit or delete from the dashboard.
  const SAMPLE_ITEMS: { typeKey: string; title: string; data: Record<string, any>; order: number }[] = [
    {
      typeKey: "education", order: 1,
      title: "BS Information Technology (AI Track)",
      data: {
        institution: "COMSATS University Islamabad",
        location: "Islamabad, Pakistan",
        startDate: "2022-09-01",
        endDate: "2026-06-01",
        description: "Final-year coursework focused on machine learning, NLP, and applied AI systems.",
        coursework: ["Machine Learning", "Deep Learning", "NLP", "Cloud Computing", "Data Structures"],
      },
    },
    {
      typeKey: "project", order: 1,
      title: "AI Portfolio CMS",
      data: {
        summary: "A database-driven portfolio and content platform for showcasing AI/ML projects.",
        problem: "Static portfolio sites require a redeploy for every content change.",
        solution: "A generic content model plus an authenticated dashboard so every section is editable without touching code.",
        features: ["Generic content model", "Media library", "Animated hero titles", "Visibility controls"],
        techStack: ["Next.js", "Prisma", "PostgreSQL", "NextAuth", "Tailwind CSS"],
        githubUrl: "https://github.com/duaiqbal",
        whatILearned: "Designing a flexible schema that supports unlimited content types without migrations.",
      },
    },
    {
      typeKey: "learning", order: 1,
      title: "Retrieval-Augmented Generation (RAG)",
      data: {
        category: "LLM Engineering",
        status: "In progress",
        startDate: "2026-02-01",
        notes: "Building small RAG pipelines to understand chunking, embeddings, and retrieval quality trade-offs.",
      },
    },
    {
      typeKey: "skill", order: 1, title: "Python",
      data: { category: "Languages", proficiency: "Advanced" },
    },
    {
      typeKey: "skill", order: 2, title: "PyTorch",
      data: { category: "ML Frameworks", proficiency: "Intermediate" },
    },
    {
      typeKey: "skill", order: 3, title: "Next.js",
      data: { category: "Web Development", proficiency: "Advanced" },
    },
    {
      typeKey: "achievement", order: 1,
      title: "Dean's List",
      data: { description: "Recognized for academic performance in the AI track.", date: "2025-06-01" },
    },
  ];

  for (const sample of SAMPLE_ITEMS) {
    const sectionType = typeRecords[sample.typeKey];
    if (!sectionType) continue;
    const existing = await prisma.sectionItem.findFirst({
      where: { sectionTypeId: sectionType.id, title: sample.title },
    });
    if (existing) continue;
    await prisma.sectionItem.create({
      data: {
        userId: user.id,
        sectionTypeId: sectionType.id,
        title: sample.title,
        data: sample.data,
        visibility: "PUBLIC",
        order: sample.order,
      },
    });
  }

  console.log(`Seeded user ${user.email} — default password is "${process.env.SEED_ADMIN_PASSWORD || "changeme123"}". CHANGE THIS after first login.`);
}

main().finally(() => prisma.$disconnect());
