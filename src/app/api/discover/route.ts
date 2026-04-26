import { NextResponse } from "next/server";
import { mockCandidates } from "@/data/mockCandidates";

export async function POST(req: Request) {
  try {
    const { parsedData, budget } = await req.json();
    
    if (!parsedData) {
      return NextResponse.json({ error: "Parsed JD data is required" }, { status: 400 });
    }

    // SIMULATED DISCOVERY & WEIGHTED MATCHING
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const results = mockCandidates.map((candidate) => {
      let roleScore = 0; // max 20
      let skillScore = 0; // max 50
      let expScore = 0; // max 30

      const reasons = [];

      // 1. Role Similarity (20%)
      const isRoleMatch = parsedData.roleKeywords.some((r: string) => 
        candidate.role.toLowerCase().includes(r.toLowerCase()) || 
        (r.toLowerCase().includes("engineer") && candidate.role.toLowerCase().includes("developer"))
      );
      if (isRoleMatch) {
        roleScore = 20;
        reasons.push(`Strong role alignment (${candidate.role}).`);
      } else {
        roleScore = 5; // Partial/No match
        reasons.push(`Role (${candidate.role}) differs from primary target.`);
      }

      // 2. Skill Overlap (50%)
      const matchingReqSkills = candidate.skills.filter(s => 
        parsedData.requiredSkills.some((reqSkill: string) => reqSkill.toLowerCase() === s.toLowerCase())
      );
      const matchingPrefSkills = candidate.skills.filter(s => 
        parsedData.preferredSkills.some((prefSkill: string) => prefSkill.toLowerCase() === s.toLowerCase())
      );
      
      const reqRatio = parsedData.requiredSkills.length > 0 ? matchingReqSkills.length / parsedData.requiredSkills.length : 1;
      skillScore = (reqRatio * 40) + (matchingPrefSkills.length > 0 ? 10 : 0);
      skillScore = Math.min(50, skillScore);
      
      if (matchingReqSkills.length > 0) {
        reasons.push(`Matches core skills: ${matchingReqSkills.join(", ")}.`);
      } else {
        reasons.push(`Lacks explicitly mentioned core skills.`);
      }

      // 3. Experience Alignment (30%)
      if (candidate.experience >= parsedData.experienceLevel) {
        expScore = 30;
        reasons.push(`Meets experience requirement (${candidate.experience}y >= ${parsedData.experienceLevel}y).`);
      } else {
        // Partial credit for being close
        const diff = parsedData.experienceLevel - candidate.experience;
        if (diff <= 2) {
          expScore = 15;
          reasons.push(`Slightly below experience requirement (${candidate.experience}y).`);
        } else {
          expScore = 0;
          reasons.push(`Significantly below experience requirement.`);
        }
      }

      const totalMatchScore = Math.round(roleScore + skillScore + expScore);
      
      const missingSkills = parsedData.requiredSkills.filter((reqSkill: string) => 
        !candidate.skills.some((s: string) => s.toLowerCase() === reqSkill.toLowerCase())
      );

      const structuredReasoning = {
        matchedSkills: matchingReqSkills.concat(matchingPrefSkills),
        missingSkills: missingSkills,
        experienceMatch: candidate.experience >= parsedData.experienceLevel ? "Yes" : "No"
      };

      let budgetAlignment = "Unknown";
      if (budget) {
        if (candidate.baseSalaryExpectation <= budget) {
          budgetAlignment = "Budget Aligned";
        } else if (candidate.baseSalaryExpectation <= budget * 1.15) {
          budgetAlignment = "Negotiable";
        } else {
          budgetAlignment = "Over Budget";
        }
      }

      return {
        candidate,
        matchScore: totalMatchScore,
        structuredReasoning,
        budgetAlignment,
        breakdown: { roleScore, skillScore, expScore }
      };
    });

    // Sort by match score descending
    results.sort((a, b) => b.matchScore - a.matchScore);

    // Return top 15 for the dashboard to simulate filtering down
    return NextResponse.json({ results: results.slice(0, 15) });
  } catch (error) {
    return NextResponse.json({ error: "Failed to discover candidates" }, { status: 500 });
  }
}
