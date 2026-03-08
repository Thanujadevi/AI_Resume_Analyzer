import fs from "fs";
const pdfParse = require("pdf-parse");
import mammoth from "mammoth";

export async function parsePdf(filePath: string): Promise<string> {
  const dataBuffer = fs.readFileSync(filePath);
  const data = await pdfParse(dataBuffer);
  return data.text;
}

export async function parseDocx(filePath: string): Promise<string> {
  const result = await mammoth.extractRawText({ path: filePath });
  return result.value;
}

export type AnalysisResult = {
  score: number;
  matchPercentage: number;
  missingKeywords: string[];
  matchedKeywords: string[];
  formatIssues: string[];
};

export function analyzeResume(resumeText: string, roleKeywords: string[]): AnalysisResult {
  const normalizedText = resumeText.toLowerCase();
  
  const matchedKeywords: string[] = [];
  const missingKeywords: string[] = [];

  // Match keywords
  roleKeywords.forEach(kw => {
    const regex = new RegExp(`\\b${kw.toLowerCase().replace(/[.*+?^$\{()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (regex.test(normalizedText)) {
      matchedKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  });

  const matchPercentage = roleKeywords.length > 0 
    ? Math.round((matchedKeywords.length / roleKeywords.length) * 100) 
    : 0;

  // Format detection
  const formatIssues: string[] = [];
  
  // Check for common sections
  const requiredSections = ['education', 'experience'];
  requiredSections.forEach(section => {
    if (!normalizedText.includes(section)) {
      formatIssues.push(`Missing "${section}" section header.`);
    }
  });

  // Check length
  const wordCount = normalizedText.split(/\s+/).length;
  if (wordCount < 100) {
    formatIssues.push("Resume is very short, consider adding more details.");
  } else if (wordCount > 1000) {
    formatIssues.push("Resume is quite long, consider condensing to key highlights.");
  }

  // Calculate overall score (0-100)
  // Weight: 80% keyword match, 20% formatting
  let formatScore = 20;
  if (formatIssues.length > 0) {
    formatScore -= (formatIssues.length * 5); // Deduct 5 points per issue
  }
  if (formatScore < 0) formatScore = 0;

  const score = Math.round((matchPercentage * 0.8) + formatScore);

  return {
    score,
    matchPercentage,
    missingKeywords,
    matchedKeywords,
    formatIssues
  };
}
