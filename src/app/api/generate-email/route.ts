import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { candidate, roleData, matchScore } = await req.json();
    
    if (!candidate) {
      return NextResponse.json({ error: "Candidate data is required" }, { status: 400 });
    }

    // SIMULATED LLM EMAIL GENERATION
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const roleName = roleData.roleKeywords[0] || "Open Role";
    const highlightSkill = candidate.skills.find((s: string) => roleData.requiredSkills.includes(s)) || candidate.skills[0];

    const emailBody = `Subject: Exploring the ${roleName} role with us

Hi ${candidate.name.split(' ')[0]},

I came across your profile and was really impressed by your background, particularly your experience with ${highlightSkill} and your past work at ${candidate.pastRoles[0].split('@')[1]?.trim() || 'your previous roles'}.

We are currently looking for a ${roleName} to join our team and help build out our core platform. Given your ${candidate.experience} years of experience and your strong technical foundation, I believe you would be an exceptional fit for what we are trying to achieve (our system actually flagged your profile as a ${matchScore}% match for this specific requirement).

Would you be open to a quick 15-minute chat next week to discuss this further?

Best regards,
Talent Acquisition Team`;

    return NextResponse.json({ email: emailBody });
  } catch (error) {
    return NextResponse.json({ error: "Failed to generate email" }, { status: 500 });
  }
}
