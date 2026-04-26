import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { candidate, roleData } = await req.json();
    
    if (!candidate) {
      return NextResponse.json({ error: "Candidate data is required" }, { status: 400 });
    }

    // SIMULATED MULTI-TURN OUTREACH & INTENT CLASSIFICATION
    await new Promise((resolve) => setTimeout(resolve, 300));

    let interestScore = 50;
    const chatTranscript = [];
    let intent = "Moderately Interested";
    let structuredInterest: any = {};

    // Turn 1: Intro & Interest
    chatTranscript.push({
      sender: "AI Recruiter",
      message: `Hi ${candidate.name.split(' ')[0]}, I'm an AI Talent Scout. I came across your profile and was impressed by your background in ${candidate.skills[0] || 'tech'}. Are you open to exploring new opportunities?`
    });

    if (candidate.baseInterestLevel === "High") {
      interestScore = Math.floor(Math.random() * 21) + 80; // 80-100
      intent = "Highly Interested";
      
      structuredInterest = {
        lookingStatus: "Actively looking",
        sentiment: "Positive",
        budgetAlignment: candidate.baseSalaryExpectation <= 1600000 ? "Within range" : "Above range",
        availability: candidate.availability
      };
      
      chatTranscript.push({
        sender: candidate.name,
        message: "Hi! Yes, I am actively looking right now. What kind of role is this?"
      });
      
      // Turn 2: Salary
      chatTranscript.push({
        sender: "AI Recruiter",
        message: "It's a fast-paced role that aligns well with your experience. The base salary range is up to $160k. Does that align with your expectations?"
      });
      
      const salaryResponse = candidate.baseSalaryExpectation <= 160000 
        ? "Yes, that's perfectly in line with what I'm looking for."
        : `Actually, I'm currently targeting closer to $${(candidate.baseSalaryExpectation / 1000).toFixed(0)}k. Is there flexibility?`;
        
      chatTranscript.push({
        sender: candidate.name,
        message: salaryResponse
      });

      // Turn 3: Notice Period
      chatTranscript.push({
        sender: "AI Recruiter",
        message: "Understood. One last thing, what is your current notice period or availability?"
      });
      chatTranscript.push({
        sender: candidate.name,
        message: `I am available ${candidate.availability.toLowerCase()}.`
      });

    } else if (candidate.baseInterestLevel === "Medium") {
      interestScore = Math.floor(Math.random() * 30) + 50; // 50-79
      intent = "Moderately Interested";
      
      structuredInterest = {
        lookingStatus: "Passive",
        sentiment: "Neutral",
        budgetAlignment: candidate.baseSalaryExpectation <= 1600000 ? "Within range" : "Above range",
        availability: candidate.availability
      };

      chatTranscript.push({
        sender: candidate.name,
        message: "Hello. I'm not actively looking, but I'm always open to hearing about interesting projects. What's the tech stack?"
      });
      
      chatTranscript.push({
        sender: "AI Recruiter",
        message: `The stack heavily features ${candidate.skills.slice(0,2).join(" and ")}. Does that sound like something you'd want to work on?`
      });
      
      chatTranscript.push({
        sender: candidate.name,
        message: "Yes, I enjoy working with those technologies. I might be open to a quick 10-minute chat to learn more."
      });

    } else {
      interestScore = Math.floor(Math.random() * 50); // 0-49
      intent = "Not Interested";
      
      structuredInterest = {
        lookingStatus: "Not looking",
        sentiment: "Negative",
        budgetAlignment: "N/A",
        availability: "Not specified"
      };

      chatTranscript.push({
        sender: candidate.name,
        message: "Hi, thanks for reaching out. I just started a new role recently, so I'm not looking to move right now."
      });
      chatTranscript.push({
        sender: "AI Recruiter",
        message: "Completely understand! Congrats on the new role. Would it be okay if we keep in touch for the future?"
      });
      chatTranscript.push({
        sender: candidate.name,
        message: "Sure, feel free to reach out down the line. Thanks."
      });
    }

    return NextResponse.json({ 
      interestScore, 
      intent,
      structuredInterest,
      chatTranscript 
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to simulate outreach" }, { status: 500 });
  }
}
