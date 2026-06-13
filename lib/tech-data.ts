export const techDetails: Record<string, string> = {
  "PixiJS": "High-performance 2D WebGL renderer for interactive browser games.",
  "Phaser": "Full-featured HTML5 game framework for desktop and mobile.",
  "GSAP": "Industry standard for high-performance JavaScript animations.",
  "HTML5": "Foundation for modern web experiences and canvas interactives.",
  "WebGL": "Low-level API for 2D and 3D graphics in the browser.",
  "React": "Declarative, component-based library for user interfaces.",
  "Next.js": "The React framework for production with SSR and edge support.",
  "Node.js": "Asynchronous event-driven JavaScript runtime for scalable backends.",
  "MongoDB": "NoSQL database for flexible and modern app architectures.",
  "Express": "Express is a minimal and flexible Node.js web application framework.",
  "TypeScript": "Strongly typed superset of JavaScript for large-scale apps.",
  "JavaScript": "The foundational dynamic scripting language powering the interactive web.",
  "Tailwind": "Utility-first CSS framework for rapid UI development.",
  "Electron.js": "Cross-platform desktop apps built with web technologies.",
  "React Native": "Real native mobile apps using React and JavaScript.",
  "Capacitor": "Cross-platform native runtime for modern web apps.",
  "VS Code": "Powerhouse code editor with deep ecosystem integration.",
  "GitHub": "World's leading platform for code hosting and collaboration.",
  "GitLab": "Complete DevOps platform for full lifecycle management.",
  "Figma": "The collaborative interface design tool for modern teams.",
  "Docker": "Containerization platform for consistent application delivery.",
  "ClickHouse": "Column-oriented database management system for real-time analytics.",
  "Elastic DB": "Distributed search and analytics engine for near real-time search.",
  "Kafka": "Distributed event store and stream-processing platform."
};

export const techIcons: Record<string, string> = {
  "React": "react",
  "Next.js": "nextdotjs",
  "Tailwind": "tailwindcss",
  "Framer Motion": "framer",
  "TypeScript": "typescript",
  "JavaScript": "javascript",
  "Node.js": "nodedotjs",
  "Unity": "unity",
  "Blender": "blender",
  "Three.js": "threedotjs",
  "GSAP": "greensock",
  "MongoDB": "mongodb",
  "Express": "express",
  "Electron.js": "electron",
  "React Native": "react",
  "Capacitor": "capacitor",
  "GitHub": "github",
  "GitLab": "gitlab",
  "Figma": "figma",
  "Docker": "docker",
  "HTML5": "html5",
  "WebGL": "webgl",
  "ClickHouse": "clickhouse",
  "Elastic DB": "elasticsearch",
  "Kafka": "apachekafka",
};

export const techOverrides: Record<string, string> = {
  "PixiJS": "https://pixijs.com/images/logo.svg",
  "Phaser": "https://www.vectorlogo.zone/logos/phaserio/phaserio-icon.svg",
  "VS Code": "https://www.vectorlogo.zone/logos/visualstudio_code/visualstudio_code-icon.svg",
  "R3F": "https://pmnd.rs/logo.svg",
};

export function getSimpleIconUrl(slug: string) {
  // Brand icons that are pitch black/dark are forced to render in white for high-contrast visibility
  const darkIcons = ["nextdotjs", "github", "express", "threedotjs", "unity"];
  const colorPath = darkIcons.includes(slug) ? "/fff" : "";
  return `https://cdn.simpleicons.org/${slug}${colorPath}`;
}

export const techUrls: Record<string, string> = {
  "PixiJS": "https://pixijs.com",
  "Phaser": "https://phaser.io",
  "GSAP": "https://greensock.com/gsap",
  "HTML5": "https://developer.mozilla.org/en-US/docs/Web/HTML",
  "WebGL": "https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API",
  "Matter.js": "https://brm.io/matter-js",
  "React": "https://react.dev",
  "Next.js": "https://nextjs.org",
  "Node.js": "https://nodejs.org",
  "MongoDB": "https://www.mongodb.com",
  "Express": "https://expressjs.com",
  "TypeScript": "https://www.typescriptlang.org",
  "JavaScript": "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
  "Tailwind": "https://tailwindcss.com",
  "Electron.js": "https://www.electronjs.org",
  "React Native": "https://reactnative.dev",
  "Capacitor": "https://capacitorjs.com",
  "VS Code": "https://code.visualstudio.com",
  "GitHub": "https://github.com",
  "GitLab": "https://about.gitlab.com",
  "Figma": "https://www.figma.com",
  "Docker": "https://www.docker.com",
  "Unity": "https://unity.com",
  "Blender": "https://www.blender.org",
  "Three.js": "https://threejs.org",
  "R3F": "https://docs.pmnd.rs/react-three-fiber",
  "Framer Motion": "https://www.framer.com/motion",
  "ClickHouse": "https://clickhouse.com",
  "Elastic DB": "https://www.elastic.co",
  "Kafka": "https://kafka.apache.org"
};
