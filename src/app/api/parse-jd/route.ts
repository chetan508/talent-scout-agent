import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { jd } = await req.json();
    
    if (!jd) {
      return NextResponse.json({ error: "Job Description is required" }, { status: 400 });
    }

    // SIMULATED LLM BEHAVIOR FOR JD PARSING
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const jdLower = jd.toLowerCase();
    
    // Simulate keyword extraction
    const allSkills = ["React", "Python", "Node.js", "TypeScript", "SQL", "AWS", "Docker", "Machine Learning", "Figma", "Agile"];
    const foundSkills = allSkills.filter(s => jdLower.includes(s.toLowerCase()));
    
    // Split into required vs preferred based on basic heuristics (simulation)
    const requiredSkills = foundSkills.slice(0, Math.ceil(foundSkills.length * 0.7));
    const preferredSkills = foundSkills.slice(Math.ceil(foundSkills.length * 0.7));

    if (requiredSkills.length === 0) {
        requiredSkills.push("Problem Solving", "Communication");
    }

    // Determine Experience
    let experienceLevel = 2; // Default
    if (jdLower.includes("senior") || jdLower.includes("5+")) experienceLevel = 5;
    if (jdLower.includes("lead") || jdLower.includes("8+")) experienceLevel = 8;
    if (jdLower.includes("junior")) experienceLevel = 1;

    // Determine Role
    let roleKeywords = ["Software Engineer"];
    if (jdLower.includes("data") || jdLower.includes("machine learning")) roleKeywords = ["Data Scientist", "Machine Learning Engineer"];
    if (jdLower.includes("product")) roleKeywords = ["Product Manager"];
    if (jdLower.includes("design") || jdLower.includes("figma")) roleKeywords = ["UX/UI Designer"];
    if (jdLower.includes("devops") || jdLower.includes("aws")) roleKeywords = ["DevOps Engineer", "Cloud Architect"];

    // Provide Reasoning
    const reasoning = `Extracted role: '${roleKeywords.join(", ")}' based on primary focus areas. Required experience set to ${experienceLevel}+ years based on seniority keywords. Found ${requiredSkills.length} core technical requirements and ${preferredSkills.length} preferred skills.`;

    const parsedData = {
      roleKeywords,
      requiredSkills,
      preferredSkills,
      experienceLevel,
      reasoning
    };

    return NextResponse.json({ parsedData });
  } catch (error) {
    return NextResponse.json({ error: "Failed to parse JD" }, { status: 500 });
  }
}
