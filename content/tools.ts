type Tool = {
  name: string;
  /**
   * "mono" logos are one colour, so they take the colour of the text.
   * "wordmark" logos are too, and spell the name themselves.
   */
  logo?: "mono" | "wordmark";
};

/** Each one's logo is /logos/<id>.svg. */
export const tools = {
  amplify: { name: "AWS Amplify" },
  "api-gateway": { name: "API Gateway" },
  aws: { name: "Amazon Web Services" },
  c: { name: "C" },
  claude: { name: "Claude" },
  cloudfront: { name: "CloudFront" },
  cognito: { name: "Amazon Cognito" },
  cpp: { name: "C++" },
  dynamodb: { name: "DynamoDB" },
  express: { name: "Express", logo: "mono" },
  fastapi: { name: "FastAPI" },
  figma: { name: "Figma" },
  filament: { name: "Filament", logo: "wordmark" },
  firebase: { name: "Firebase" },
  gemini: { name: "Google Gemini" },
  lambda: { name: "AWS Lambda" },
  laravel: { name: "Laravel" },
  mongodb: { name: "MongoDB" },
  nextjs: { name: "Next.js", logo: "mono" },
  nodejs: { name: "Node.js" },
  openai: { name: "OpenAI", logo: "mono" },
  php: { name: "PHP" },
  postgresql: { name: "PostgreSQL" },
  prisma: { name: "Prisma", logo: "mono" },
  python: { name: "Python" },
  railway: { name: "Railway", logo: "mono" },
  react: { name: "React" },
  "rest-api": { name: "REST API", logo: "mono" },
  "route-53": { name: "Route 53" },
  s3: { name: "Amazon S3" },
  supabase: { name: "Supabase" },
  tailwindcss: { name: "Tailwind CSS" },
  terraform: { name: "Terraform" },
  typescript: { name: "TypeScript" },
  vercel: { name: "Vercel", logo: "mono" },
  vite: { name: "Vite" },
} satisfies Record<string, Tool>;

export type ToolId = keyof typeof tools;

export function getTool(id: ToolId): Tool {
  return tools[id];
}

export const toolsLabel = "tools I’ve worked with";

/**
 * Each row has to be wider than the page, or its loop would show a gap. The last one is AWS: the
 * main services Larpd runs on.
 */
export const toolRows: readonly (readonly ToolId[])[] = [
  [
    "typescript",
    "nextjs",
    "react",
    "tailwindcss",
    "vite",
    "figma",
    "claude",
    "openai",
    "gemini",
    "vercel",
    "railway",
    "terraform",
    "c",
    "cpp",
  ],
  [
    "nodejs",
    "express",
    "fastapi",
    "python",
    "laravel",
    "php",
    "filament",
    "rest-api",
    "prisma",
    "postgresql",
    "mongodb",
    "supabase",
    "firebase",
  ],
  [
    "aws",
    "lambda",
    "api-gateway",
    "dynamodb",
    "s3",
    "cloudfront",
    "cognito",
    "amplify",
    "route-53",
  ],
];
