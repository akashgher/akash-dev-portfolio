import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { cache } from "react";
import { slugify } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import type { SearchItem } from "@/lib/types";

export type MdxCollection = "casestudies" | "blogs" | "writings";

export type RouteThemeKey = "home" | "projects" | "casestudies" | "blogs" | "writings" | "studio" | "store" | "labs" | "about";
export type AppearanceMode = "light" | "dark";
export type NavStyle = "pill" | "minimal" | "boxed";
export type ContainerWidth = "standard" | "wide" | "ultra" | "full";
export type CardStyle = "glass" | "minimal" | "solid";
export type AnimationLevel = "calm" | "rich" | "wild";
export type SiteThemeName = "fiesta" | "cosmos" | "earth" | "aurora" | "studio" | "market" | "paper" | "doodle" | "neon" | "amethyst";

export type IconStyle = "line" | "badge" | "minimal";
export type SiteIconConfig = {
  navbar: {
    enabled: boolean;
    style: IconStyle;
    items: Record<RouteThemeKey, string>;
  };
  sections: {
    enabled: boolean;
    style: IconStyle;
    homeCards: boolean;
    projectCards: boolean;
    casestudiesCards: boolean;
    blogCards: boolean;
    storeCards: boolean;
    labsCards: boolean;
    studioCards: boolean;
  };
};

export type TimelineType = "work" | "milestone" | "education";

export interface TimelineEntry {
  year: string;
  role: string;
  company: string;
  type: TimelineType;
  tags: string[];
  summary: string;
  metric: string;
}

export type SiteConfig = {
  siteName: string;
  tagline: string;
  footerText: string;
  adminNote?: string;
  appearance: AppearanceMode;
  navStyle: NavStyle;
  containerWidth: ContainerWidth;
  cardStyle: CardStyle;
  animationLevel: AnimationLevel;
  showAdminLink: boolean;
  showToc: boolean;
  homeCaseStudyLimit: number;
  hero: {
    eyebrow: string;
    title: string;
    description: string;
    primaryAction: { label: string; href: string };
    secondaryAction: { label: string; href: string };
    image: string;
    stats: [string, string][];
    features: { title: string; text: string; icon: string }[];
    focus: { label: string; text: string };
  };
  studio: {
    title: string;
    description: string;
    stats: { icon: string; value: string; text: string; accent: string }[];
  };
  principles: { title: string; text: string; icon: string }[];
  navigation: { key: string; href: string; label: string }[];
  footerLinks: { href: string; label: string }[];
  about: {
    title: string;
    description: string;
    stats: { icon: string; title: string; text: string; accent: string }[];
    stack: [string, string][];
  };
  routeThemes: Record<RouteThemeKey, SiteThemeName>;
  icons: SiteIconConfig;
  careerTimeline?: TimelineEntry[];
};

export const defaultSiteConfig: SiteConfig = {
  siteName: "Akash Interactive",
  tagline: "HTML5 / PixiJS game developer portfolio",
  footerText: "Akash Interactive - HTML5 games, PixiJS interfaces, playful web experiences, and creator assets.",
  adminNote: "MDX + JSON control center",
  appearance: "dark",
  navStyle: "pill",
  containerWidth: "wide",
  cardStyle: "glass",
  animationLevel: "rich",
  showAdminLink: true,
  showToc: true,
  homeCaseStudyLimit: 2,
  navigation: [
    { key: "home", href: "/", label: "Home" },
    { key: "casestudies", href: "/casestudies", label: "Case Studies" },
    { key: "projects", href: "/projects", label: "Projects" },
    { key: "blogs", href: "/blogs", label: "Blog" },
    { key: "writings", href: "/writings", label: "Writing" },
    { key: "studio", href: "/studio", label: "Studio" },
    { key: "store", href: "/store", label: "Store" },
    { key: "labs", href: "/labs", label: "Labs" },
    { key: "about", href: "/about", label: "About" }
  ],
  footerLinks: [
    { href: "/casestudies", label: "Case Studies" },
    { href: "/projects", label: "Projects" },
    { href: "/studio", label: "Studio" },
    { href: "/store", label: "Store" },
    { href: "/login", label: "Login" }
  ],
  hero: {
    eyebrow: "HTML5 Games / PixiJS / Creative Frontend",
    title: "I build high-performance web apps and immersive HTML5 games that captivate players.",
    description: "Full-stack developer specializing in React, PixiJS, and WebGL. I focus on creating smooth 60 FPS interactive experiences, modular game systems, and robust frontend architectures for modern browsers.",
    primaryAction: { label: "Explore case studies", href: "/casestudies" },
    secondaryAction: { label: "Hire the studio", href: "/studio" },
    image: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1600&q=80",
    stats: [
      ["5+", "Years Experience"],
      ["50+", "Live Projects"],
      ["99.9%", "Client Satisfaction"]
    ],
    features: [
      { 
        title: "Scalable Web Architecture", 
        text: "Building robust, maintainable frontend systems using Next.js, TypeScript, and modern state management.",
        icon: "Code2"
      },
      { 
        title: "HTML5 Game Development", 
        text: "Specialized in PixiJS and Phaser for cross-platform browser games with smooth 60fps performance.",
        icon: "Gamepad2"
      },
      { 
        title: "Interactive UI/UX", 
        text: "Creating high-fidelity interfaces with Framer Motion and GSAP for a premium user experience.",
        icon: "Sparkles"
      }
    ],
    focus: { label: "current focus", text: "HTML5 mini-games and juicy UI systems" }
  },
  studio: {
    title: "A small creative technology studio for browser games, launch visuals, and playful digital products.",
    description: "We combine game feel, bright art direction, technical implementation, and polished web presentation to turn ideas into memorable interactive experiences.",
    stats: [
      {
        icon: "Radar",
        value: "2-6 weeks",
        text: "Typical sprint length for HTML5 mini-games, campaign microsites, and creator storefront systems.",
        accent: "orbit"
      },
      {
        icon: "Sparkles",
        value: "Launch-ready",
        text: "Deliverables are structured so they can move from prototype to live site without rewrites.",
        accent: "laser"
      }
    ]
  },
  about: {
    title: "Crafting high-performance web experiences and immersive browser games.",
    description: "I am a senior frontend engineer and game developer with a passion for building interactive worlds. With over 5 years of experience in the industry, I specialize in bridging the gap between traditional web development and high-performance game engineering. My goal is to create products that are not only functional but also deeply engaging and delightful to use.",
    stats: [
      {
        icon: "Gamepad2",
        title: "Gameplay & Interaction",
        text: "I specialize in creating fluid, responsive interaction models and gameplay mechanics that feel \"juicy\" and intuitive.",
        accent: "orbit"
      },
      {
        icon: "Braces",
        title: "Full-Stack Capabilities",
        text: "From building complex frontend architectures in React to developing robust backend services and game servers.",
        accent: "electric"
      },
      {
        icon: "Layers3",
        title: "Technical Art & Tools",
        text: "I bridge the gap between art and code, developing custom shaders, asset pipelines, and internal tools for creative teams.",
        accent: "laser"
      }
    ],
    stack: [
      [
        "Game Development",
        "PixiJS, Phaser, GSAP, HTML5, WebGL, Matter.js, ClickHouse, Elastic DB, Kafka, RGS"
      ],
      [
        "Web Development",
        "React, Next.js, Node.js, MongoDB, Express, JavaScript, Tailwind"
      ],
      [
        "Cross-Platform",
        "Electron.js, React Native, Capacitor"
      ],
      [
        "Design & Tools",
        "VS Code, GitHub, GitLab, Figma, Docker"
      ]
    ]
  },
  principles: [
    {
      icon: "Gamepad2",
      title: "Performance First",
      text: "Every interaction is optimized for 60fps. I prioritize smooth rendering and low-latency feedback in every project."
    },
    {
      icon: "Sparkles",
      title: "Creative Engineering",
      text: "Combining artistic vision with technical precision to build interfaces that are both beautiful and functionally robust."
    },
    {
      icon: "Boxes",
      title: "Modular Architecture",
      text: "Building scalable systems using modern frameworks and patterns, ensuring long-term maintainability and ease of iteration."
    }
  ],
  routeThemes: {
    home: "fiesta",
    projects: "doodle",
    casestudies: "neon",
    blogs: "earth",
    writings: "paper",
    studio: "studio",
    store: "market",
    labs: "cosmos",
    about: "aurora",
  },
  icons: {
    navbar: {
      enabled: true,
      style: "badge",
      items: {
        home: "Home",
        projects: "LayoutGrid",
        casestudies: "Library",
        blogs: "BookOpen",
        writings: "PenLine",
        studio: "Sparkles",
        store: "ShoppingBag",
        labs: "Atom",
        about: "UserRound",
      },
    },
    sections: {
      enabled: true,
      style: "badge",
      homeCards: true,
      projectCards: true,
      casestudiesCards: true,
      blogCards: true,
      storeCards: true,
      labsCards: true,
      studioCards: true,
    },
  },
  careerTimeline: [
    {
      year: "2026",
      role: "Software Engineer",
      company: "GI Tech",
      type: "work",
      tags: ["RGS (Remote Game Server)", "HTML5 Clients", "Electron Apps", "Real-Time Dev"],
      summary: "Built a complete slot game framework, HTML5 client, Remote Game Server (RGS), custom QA tools, Chrome extensions for testing, and an Electron-based desktop app for an in-house custom slot game editor. Currently engineering a high-speed real-time RGS for operator integration designed to support millions of concurrent users using a cutting-edge backend stack.",
      metric: "Million+ CCU RGS"
    },
    {
      year: "2025",
      role: "Game Architect & Software Engineer",
      company: "GI Tech iGames",
      type: "work",
      tags: ["Slot Architecture", "Game Design", "Rapid Shipping"],
      summary: "Designed and engineered a complete slot gaming architecture from the ground up, successfully building and shipping 5 to 6 premium slot games within a few months.",
      metric: "5-6 slot games"
    },
    {
      year: "2024",
      role: "Freelance Game Developer",
      company: "Contract / Freelance",
      type: "work",
      tags: ["Slot Gaming", "Frontend Games", "PixiJS", "HTML5"],
      summary: "Provided contract-based development for slot game client engines, interactive visual mechanics, and browser-based games.",
      metric: "Independent"
    },
    {
      year: "2022",
      role: "Software Engineer (Casino Gaming)",
      company: "Ivy Comptech (Entain India)",
      type: "work",
      tags: ["PixiJS", "Slot Architecture", "Casino Gaming", "Game Loop"],
      summary: "Specialized in PixiJS-based rendering systems, slot game configuration, math architectures, and premium real-money casino gaming modules.",
      metric: "PixiJS & Slots"
    },
    {
      year: "2021",
      role: "MERN Stack Intern",
      company: "Newton School",
      type: "work",
      tags: ["React", "Node.js", "MongoDB", "Express"],
      summary: "Completed rigorous web development certification and built multiple end-to-end full-stack applications with state management and API integrations.",
      metric: "MERN Certified"
    },
    {
      year: "2021",
      role: "CSE Graduation",
      company: "University",
      type: "education",
      tags: ["Computer Science", "B.Tech", "Engineering"],
      summary: "Graduated with a Bachelor's degree in Computer Science and Engineering (CSE), acquiring fundamental knowledge in systems, networks, and algorithms.",
      metric: "B.Tech CSE"
    },
    {
      year: "2020",
      role: "Full Stack Developer Intern",
      company: "Internship",
      type: "work",
      tags: ["Full Stack", "JavaScript", "HTML/CSS"],
      summary: "Kickstarted engineering career by working on business workflows, UI integrations, and frontend features as a full-stack developer intern.",
      metric: "First Step"
    }
  ]
};
export type PublishStatus = "draft" | "published" | "archived";

export type Metric = {
  label: string;
  value: string;
};

export type MdxFrontmatter = {
  title: string;
  slug: string;
  summary?: string;
  excerpt?: string;
  coverImage?: string;
  videoUrl?: string;
  client?: string;
  role?: string;
  year?: string;
  discipline?: string;
  impact?: string;
  techStack?: string[];
  tags?: string[];
  metrics?: Metric[];
  gallery?: string[];
  status?: PublishStatus;
  publishedAt?: string;
  featured?: boolean;
};

export type MdxEntry = {
  slug: string;
  frontmatter: MdxFrontmatter;
  content: string;
};

export type LicenseTier = {
  name: string;
  priceCents: number;
  terms?: string;
  stripePriceId?: string;
};

export type Product = {
  id: string;
  title: string;
  slug: string;
  shortDesc?: string;
  headline?: string;
  description: string;
  category: string[];
  priceCents: number;
  currency: string;
  previewImages: string[];
  previewVideo?: string;
  modelPreviewUrl?: string;
  licenseTiers: LicenseTier[];
  assetFileKey: string;
  assetFileName?: string;
  status: "draft" | "active" | "archived";
  featured?: boolean;
  sortOrder?: number;
  stripePriceId?: string;
  features?: string[];
  filesIncluded?: string[];
  compatibleWith?: string[];
  version?: string;
  difficulty?: string;
};

export type Service = {
  title: string;
  slug: string;
  summary: string;
  deliverables?: string[];
  engagement?: string;
};

export type Testimonial = {
  name: string;
  company: string;
  role?: string;
  quote: string;
};

export type Lead = {
  id: string;
  name: string;
  email: string;
  company?: string;
  budget?: string;
  message: string;
  source: string;
  status: "NEW" | "CONTACTED" | "WON" | "LOST";
  createdAt: string;
};


export type LabExperiment = {
  slug: string;
  title: string;
  summary: string;
  image?: string;
  status?: string;
  focus?: string;
  category?: string;
  tags?: string[];
  metrics?: Metric[];
};

export type CourseLesson = {
  title: string;
  content: string;
  type: "theory" | "practice" | "quiz";
  estimatedMinutes: number;
};

export type CourseModule = {
  title: string;
  description: string;
  lessons: CourseLesson[];
};

export type Course = {
  id: string;
  slug: string;
  title: string;
  description: string;
  instructor: string;
  duration: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  modules: number;
  category: string;
  image: string;
  url: string;
  isFree: boolean;
  tags: string[];
};

export type Order = {
  id: string;
  email: string;
  productSlug: string;
  productTitle: string;
  totalCents: number;
  currency: string;
  stripeCheckoutSession?: string;
  status: "DEMO" | "PENDING" | "PAID" | "FAILED";
  createdAt: string;
};

export type ProjectCard = {
  id: string;
  title: string;
  feature: string;
  description?: string;
  gallery?: string[];
  tags?: string[];
  techStack?: string[];
  role?: string;
  featuresList?: string[];
  coverImage: string;
  liveDemoUrl?: string;
  sourceCodeUrl?: string;
  caseStudyUrl?: string;
};

const contentRoot = path.join(process.cwd(), "content");

const safeSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function ensureSafeSlug(slug: string) {
  const clean = slugify(slug);
  if (!clean || !safeSlugPattern.test(clean)) {
    throw new Error(`Invalid slug: ${slug}`);
  }
  return clean;
}

async function ensureDir(dir: string) {
  await fs.mkdir(dir, { recursive: true });
}

async function readJsonFile<T>(relativePath: string, fallback: T): Promise<T> {
  try {
    const file = await fs.readFile(path.join(contentRoot, relativePath), "utf8");
    return JSON.parse(file) as T;
  } catch {
    return fallback;
  }
}

async function writeJsonFile<T>(relativePath: string, data: T) {
  try {
    const filePath = path.join(contentRoot, relativePath);
    await ensureDir(path.dirname(filePath));
    await fs.writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  } catch (error) {
    console.error(`[FS Write Error] Failed to write to JSON file "${relativePath}":`, error);
  }
}

export const getMdxBySlug = async (collection: MdxCollection, slug: string): Promise<MdxEntry | null> => {
  let safeSlug: string;
  try {
    safeSlug = ensureSafeSlug(slug);
    const filePath = path.join(contentRoot, collection, `${safeSlug}.mdx`);
    const file = await fs.readFile(filePath, "utf8");
    const parsed = matter(file);
    const frontmatter = parsed.data as MdxFrontmatter;

    return {
      slug: safeSlug,
      frontmatter: {
        ...frontmatter,
        slug: frontmatter.slug || safeSlug,
        title: frontmatter.title || safeSlug,
        status: frontmatter.status || "published",
      },
      content: parsed.content,
    };
  } catch {
    return null;
  }
};

export const getAllMdx = cache(async (collection: MdxCollection, includeDrafts = false): Promise<MdxEntry[]> => {
  const dir = path.join(contentRoot, collection);
  await ensureDir(dir);
  const files = await fs.readdir(dir);

  const entries = await Promise.all(
    files
      .filter((file) => file.endsWith(".mdx"))
      .map((file) => getMdxBySlug(collection, file.replace(/\.mdx$/, "")))
  );

  return entries
    .filter((entry): entry is MdxEntry => Boolean(entry))
    .filter((entry) => includeDrafts || entry.frontmatter.status === "published")
    .sort((a, b) => {
      const featured = Number(Boolean(b.frontmatter.featured)) - Number(Boolean(a.frontmatter.featured));
      if (featured !== 0) return featured;
      const aDate = new Date(a.frontmatter.publishedAt || 0).getTime();
      const bDate = new Date(b.frontmatter.publishedAt || 0).getTime();
      return bDate - aDate;
    });
});

export async function writeMdxEntry(collection: MdxCollection, data: MdxFrontmatter, body: string) {
  const slug = ensureSafeSlug(data.slug || data.title);
  const filePath = path.join(contentRoot, collection, `${slug}.mdx`);
  await ensureDir(path.dirname(filePath));

  const frontmatter: MdxFrontmatter = {
    ...data,
    slug,
    title: data.title || slug,
    status: data.status || "published",
    publishedAt: data.publishedAt || new Date().toISOString().slice(0, 10),
  };

  const file = matter.stringify(body.trim() ? body : `# ${frontmatter.title}\n`, frontmatter);
  try {
    await fs.writeFile(filePath, file, "utf8");
  } catch (error) {
    console.error(`[FS Write Error] Failed to write to MDX file "${filePath}":`, error);
  }
  return slug;
}

export const getAllProducts = cache(async (includeDrafts = false): Promise<Product[]> => {
  const dir = path.join(contentRoot, "products");
  await ensureDir(dir);
  const files = await fs.readdir(dir);

  const products = await Promise.all(
    files
      .filter((file) => file.endsWith(".json"))
      .map(async (file) => readJsonFile<Product | null>(path.join("products", file), null))
  );

  return products
    .filter((product): product is Product => Boolean(product))
    .filter((product) => includeDrafts || product.status === "active")
    .sort((a, b) => {
      const featured = Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      if (featured !== 0) return featured;
      return (a.sortOrder || 999) - (b.sortOrder || 999) || a.title.localeCompare(b.title);
    });
});

export const getProductBySlug = async (slug: string): Promise<Product | null> => {
  let safeSlug: string;
  try {
    safeSlug = ensureSafeSlug(slug);
  } catch {
    return null;
  }
  return readJsonFile<Product | null>(path.join("products", `${safeSlug}.json`), null);
};

export async function writeProduct(product: Product) {
  const slug = ensureSafeSlug(product.slug || product.title);
  const normalized: Product = {
    ...product,
    id: product.id || slug,
    slug,
    currency: product.currency || "usd",
    category: product.category || [],
    previewImages: product.previewImages || [],
    licenseTiers: product.licenseTiers || [],
    status: product.status || "active",
  };
  await writeJsonFile(path.join("products", `${slug}.json`), normalized);
  return slug;
}

export const getServices = async () => {
  return readJsonFile<Service[]>("services.json", []);
};

export async function getTestimonials() {
  return readJsonFile<Testimonial[]>("testimonials.json", []);
}

export async function getLeads() {
  return readJsonFile<Lead[]>(path.join("data", "leads.json"), []);
}

export async function appendLead(input: Omit<Lead, "id" | "status" | "createdAt" | "source"> & { source?: string }) {
  const leads = await getLeads();
  const lead: Lead = {
    id: `lead_${Date.now()}`,
    name: input.name,
    email: input.email,
    company: input.company,
    budget: input.budget,
    message: input.message,
    source: input.source || "studio.sky.in",
    status: "NEW",
    createdAt: new Date().toISOString(),
  };
  leads.unshift(lead);
  await writeJsonFile(path.join("data", "leads.json"), leads);
  return lead;
}

export async function getOrders() {
  return readJsonFile<Order[]>(path.join("data", "orders.json"), []);
}

export async function appendOrder(input: Omit<Order, "id" | "createdAt">) {
  const orders = await getOrders();
  const order: Order = {
    id: `order_${Date.now()}`,
    ...input,
    createdAt: new Date().toISOString(),
  };
  orders.unshift(order);
  await writeJsonFile(path.join("data", "orders.json"), orders);
  return order;
}


export const getLabs = async () => {
  return readJsonFile<LabExperiment[]>("labs.json", []);
};

export function parseCourseMarkdown(markdownText: string): any {
  const frontmatterMatch = markdownText.match(/^---\r?\n([\s\S]+?)\r?\n---\r?\n([\s\S]*)$/);
  if (!frontmatterMatch) {
    throw new Error("Missing YAML frontmatter at the top of the file.");
  }
  
  const yamlText = frontmatterMatch[1];
  const bodyText = frontmatterMatch[2];
  
  const metadata: Record<string, any> = {};
  yamlText.split(/\r?\n/).forEach((line) => {
    const parts = line.split(":");
    if (parts.length >= 2) {
      const key = parts[0].trim();
      const val = parts.slice(1).join(":").trim().replace(/^['"]|['"]$/g, "");
      
      if (key === "tags") {
        metadata[key] = val.replace(/[\[\]]/g, "").split(",").map(t => t.trim()).filter(Boolean);
      } else if (key === "isFree") {
        metadata[key] = val === "true";
      } else {
        metadata[key] = val;
      }
    }
  });

  const chapters: any[] = [];
  let currentChapter: any = null;
  let currentLesson: any = null;

  const lines = bodyText.split(/\r?\n/);
  let expectingLessonTitle = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    if (expectingLessonTitle) {
      if (line.startsWith("# ")) {
        if (currentLesson) {
          currentLesson.content += line + "\n";
        }
        expectingLessonTitle = false;
        continue;
      } else if (line.trim() !== "") {
        expectingLessonTitle = false;
      }
    }
    
    if (line.startsWith("# ")) {
      if (currentLesson) {
        currentLesson.content = currentLesson.content.trim();
        currentLesson = null;
      }
      
      const title = line.substring(2).trim();
      currentChapter = {
        title,
        description: "",
        lessons: []
      };
      chapters.push(currentChapter);
    }
    else if (line.startsWith("## ")) {
      if (!currentChapter) {
        currentChapter = {
          title: "Introduction",
          description: "",
          lessons: []
        };
        chapters.push(currentChapter);
      }
      
      if (currentLesson) {
        currentLesson.content = currentLesson.content.trim();
      }
      
      const title = line.substring(3).trim();
      currentLesson = {
        title,
        type: "theory",
        estimatedMinutes: 10,
        content: ""
      };
      currentChapter.lessons.push(currentLesson);
      
      let metadataLinesParsed = 0;
      
      for (let j = i + 1; j < lines.length; j++) {
        const nextLine = lines[j].trim();
        
        if (nextLine === "---") {
          metadataLinesParsed = (j - i);
          break;
        }
        
        if (nextLine.startsWith("#") || nextLine === "") {
          break;
        }
        
        const nextLineParts = nextLine.split(":");
        if (nextLineParts.length >= 2) {
          const key = nextLineParts[0].trim().toLowerCase();
          const val = nextLineParts.slice(1).join(":").trim().replace(/^['"]|['"]$/g, "");
          
          if (key === "type") {
            if (val === "theory" || val === "practice" || val === "quiz") {
              currentLesson.type = val;
            }
          } else if (key === "duration" || key === "estimatedminutes" || key === "minutes") {
            const parsed = parseInt(val, 10);
            if (!isNaN(parsed)) {
              currentLesson.estimatedMinutes = parsed;
            }
          }
        } else {
          break;
        }
      }
      
      if (metadataLinesParsed > 0) {
        i += metadataLinesParsed;
        expectingLessonTitle = true;
      }
    }
    else {
      if (currentLesson) {
        currentLesson.content += line + "\n";
      } else if (currentChapter) {
        if (line.trim()) {
          currentChapter.description = (currentChapter.description + " " + line.trim()).trim();
        }
      }
    }
  }
  
  if (currentLesson) {
    currentLesson.content = currentLesson.content.trim();
  }
  
  return {
    ...metadata,
    chapters
  };
}

export const getLocalCourses = async (): Promise<Course[]> => {
  try {
    const coursesRoot = path.join(process.cwd(), "content", "courses");
    await fs.mkdir(coursesRoot, { recursive: true });
    
    const scanDir = async (dir: string): Promise<string[]> => {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      const files: string[] = [];
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          const subFiles = await scanDir(fullPath);
          files.push(...subFiles);
        } else if (entry.isFile() && (entry.name.endsWith(".md") || entry.name.endsWith(".mdx"))) {
          files.push(fullPath);
        }
      }
      return files;
    };

    const filePaths = await scanDir(coursesRoot);
    const courses: Course[] = [];

    for (const filePath of filePaths) {
      const file = path.basename(filePath);
      try {
        const fileContent = await fs.readFile(filePath, "utf8");
        const parsedData = parseCourseMarkdown(fileContent);
        const modulesCount = parsedData.chapters?.length || 0;

        courses.push({
          id: parsedData.id || parsedData.slug || file.replace(/\.mdx?$/, ""),
          slug: parsedData.slug || file.replace(/\.mdx?$/, ""),
          title: parsedData.title || file.replace(/\.mdx?$/, ""),
          description: parsedData.description || "",
          instructor: parsedData.instructor || "",
          duration: parsedData.duration || "",
          level: (parsedData.level || "Beginner") as any,
          modules: modulesCount,
          category: parsedData.category || "",
          image: parsedData.image || "",
          url: parsedData.url || "",
          isFree: typeof parsedData.isFree === "boolean" ? parsedData.isFree : true,
          tags: parsedData.tags || [],
        });
      } catch (err) {
        console.warn(`[Local Course Load] Skipping file "${file}":`, err);
      }
    }

    return courses;
  } catch (error) {
    console.error("[Local Course Load] Failed to load local courses:", error);
    return [];
  }
};

export const getCourses = async (): Promise<Course[]> => {
  const localCourses = await getLocalCourses();
  const freeCourses = localCourses.filter((c) => c.isFree);

  try {
    const supabase = await createClient();
    if (supabase) {
      // ONLY fetch paid courses from Supabase
      const { data, error } = await supabase
        .from("courses")
        .select("*")
        .eq("is_free", false)
        .order("created_at", { ascending: true });

      if (!error && data) {
        const dbPaidCourses = data.map((course: any) => ({
          id: course.id || course.slug,
          slug: course.slug,
          title: course.title,
          description: course.description,
          instructor: course.instructor,
          duration: course.duration,
          level: course.level,
          category: course.category,
          image: course.image,
          url: course.url,
          isFree: course.is_free,
          tags: course.tags || [],
        }));

        // Merge free local courses and paid database courses
        return [...freeCourses, ...dbPaidCourses];
      }
    }
  } catch (error) {
    console.error("Failed to fetch paid courses from Supabase:", error);
  }
  return localCourses;
};

export const getFreeCourses = async (): Promise<Course[]> => {
  const courses = await getCourses();
  return courses.filter((c) => c.isFree);
};

export const getProjectCards = cache(async () => {
  return readJsonFile<ProjectCard[]>(path.join("data", "projects.json"), []);
});

export async function saveProjectCards(projects: ProjectCard[]) {
  await writeJsonFile(path.join("data", "projects.json"), projects);
}

export async function getContentByTag(tag: string) {
  const [blogs, casestudies, writings, projects] = await Promise.all([
    getAllMdx("blogs"),
    getAllMdx("casestudies"),
    getAllMdx("writings"),
    getProjectCards(),
  ]);

  const normalizedTag = tag.toLowerCase();

  const filteredBlogs = blogs.filter((b) => 
    b.frontmatter.tags?.some(t => t.toLowerCase() === normalizedTag) || 
    b.frontmatter.techStack?.some(t => t.toLowerCase() === normalizedTag)
  );

  const filteredCaseStudies = casestudies.filter((c) => 
    c.frontmatter.tags?.some(t => t.toLowerCase() === normalizedTag) || 
    c.frontmatter.techStack?.some(t => t.toLowerCase() === normalizedTag)
  );

  const filteredWritings = writings.filter((w) => 
    w.frontmatter.tags?.some(t => t.toLowerCase() === normalizedTag)
  );

  const filteredProjects = projects.filter((p) => 
    p.tags?.some(t => t.toLowerCase() === normalizedTag) || 
    p.techStack?.some(t => t.toLowerCase() === normalizedTag)
  );

  return {
    blogs: filteredBlogs,
    casestudies: filteredCaseStudies,
    writings: filteredWritings,
    projects: filteredProjects,
    tag,
  };
}


export const getSiteConfig = cache(async (): Promise<SiteConfig> => {
  const saved = await readJsonFile<Partial<SiteConfig>>("site-config.json", {});
  return {
    ...defaultSiteConfig,
    ...saved,
    routeThemes: {
      ...defaultSiteConfig.routeThemes,
      ...(saved.routeThemes || {}),
    },
    icons: {
      navbar: {
        ...defaultSiteConfig.icons.navbar,
        ...(saved.icons?.navbar || {}),
        items: {
          ...defaultSiteConfig.icons.navbar.items,
          ...(saved.icons?.navbar?.items || {}),
        },
      },
      sections: {
        ...defaultSiteConfig.icons.sections,
        ...(saved.icons?.sections || {}),
      },
    },
  };
});

export async function writeSiteConfig(config: SiteConfig) {
  const normalized: SiteConfig = {
    ...defaultSiteConfig,
    ...config,
    routeThemes: {
      ...defaultSiteConfig.routeThemes,
      ...(config.routeThemes || {}),
    },
    icons: {
      navbar: {
        ...defaultSiteConfig.icons.navbar,
        ...(config.icons?.navbar || {}),
        items: {
          ...defaultSiteConfig.icons.navbar.items,
          ...(config.icons?.navbar?.items || {}),
        },
      },
      sections: {
        ...defaultSiteConfig.icons.sections,
        ...(config.icons?.sections || {}),
      },
    },
  };
  await writeJsonFile("site-config.json", normalized);
  return normalized;
}

export const getGlobalSearchItems = cache(async (): Promise<SearchItem[]> => {
  const [casestudies, projects, blogs, writings, products] = await Promise.all([
    getAllMdx("casestudies"),
    getProjectCards(),
    getAllMdx("blogs"),
    getAllMdx("writings"),
    getAllProducts(),
  ]);

  const allItems: SearchItem[] = [
    ...casestudies.map((item) => ({
      title: item.frontmatter.title,
      href: `/casestudies/${item.slug}`,
      type: "project" as const,
      summary: item.frontmatter.summary || item.frontmatter.excerpt,
      tags: [...(item.frontmatter.tags || []), ...(item.frontmatter.techStack || [])],
    })),
    ...projects.map((item) => ({
      title: item.title,
      href: `/projects`,
      type: "project" as const,
      summary: item.feature,
      tags: [],
    })),
    ...blogs.map((item) => ({
      title: item.frontmatter.title,
      href: `/blogs/${item.slug}`,
      type: "blog" as const,
      summary: item.frontmatter.excerpt || item.frontmatter.summary,
      tags: item.frontmatter.tags || [],
    })),
    ...writings.map((item) => ({
      title: item.frontmatter.title,
      href: `/writings/${item.slug}`,
      type: "writing" as const,
      summary: item.frontmatter.excerpt || item.frontmatter.summary,
      tags: item.frontmatter.tags || [],
    })),
    ...products.map((item) => ({
      title: item.title,
      href: `/store/product/${item.slug}`,
      type: "asset" as const,
      summary: item.shortDesc || item.headline,
      tags: [...(item.category || []), ...(item.compatibleWith || []), ...(item.features || [])],
    })),
  ];

  const uniqueTags = new Set<string>();
  allItems.forEach(item => {
    item.tags?.forEach(tag => uniqueTags.add(tag));
  });

  const tagItems: SearchItem[] = Array.from(uniqueTags).map(tag => ({
    title: tag,
    href: `/tags/${encodeURIComponent(tag)}`,
    type: "tag" as const,
    summary: "Browse all content with this topic",
    tags: [tag]
  }));

  return [...allItems, ...tagItems];
});
