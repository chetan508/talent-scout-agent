# Scout AI | Autonomous Talent Scout MVP

An AI-Powered Talent Scouting & Engagement Agent built for the hackathon. This system acts as a fully autonomous top-of-funnel recruiter.

## Overview
Recruiters spend hours sifting through profiles and chasing candidate interest. Scout AI automates this by:
1. Parsing a Job Description (JD) to extract structured requirements with reasoning.
2. Discovering and ranking candidates from a robust database using a weighted Matching Engine.
3. Engaging top candidates conversationally to assess intent (Interested, Neutral, Not Interested).
4. Outputting a transparent, explainable shortlist that can be exported directly to an ATS.

## Advanced Features
- **Intelligent JD Parsing**: Extracts required skills, preferred skills, and experience levels, outputting structured JSON and the AI's reasoning.
- **Explainable Matching Engine**: Computes a Match Score based on Skill Overlap (50%), Experience Alignment (30%), and Role Similarity (20%). Generates human-readable text explaining *why* the score was given.
- **Conversational Outreach Simulation**: A state-machine agent that conducts multi-turn interviews, asking candidates about salary expectations, notice periods, and role fit, mimicking real LLM context-memory.
- **Startup-Grade UI**: A Next.js front-end featuring Fake LinkedIn-style cards, dynamic filtering/sorting, an "AI Reasoning" transparency toggle, and CSV data export.

## Architecture & Logic

```mermaid
graph TD
    A[Recruiter] -->|Pastes JD| B(Frontend UI - Next.js)
    B -->|POST /api/parse-jd| C{Parsing Agent}
    C -->|Structured JSON + Reasoning| D{Discovery Agent}
    D -->|Query| E[(Candidate Database)]
    D -->|Weighted Match Score & Explainability| F{Outreach Agent}
    F -->|Multi-Turn Chat Simulation| E
    F -->|Intent Classification & Interest Score| G(Ranking Engine)
    G -->|Ranked Shortlist| B
    B -->|Export CSV / View Chat Transcripts| H[Recruiter Dashboard]
```

## Setup Instructions

This project requires Node.js (v18+) to run locally.

1. **Clone the repository** (if applicable) or navigate to the project directory.
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Run the development server**:
   ```bash
   npm run dev
   ```
4. **Open in Browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)

## Sample Data & Inputs
- **Sample JD**: Paste the following into the JD input area:
  > "We are looking for a Senior React Developer with 5+ years of experience. You should be comfortable with Node.js and TypeScript, and have experience building scalable systems. AWS knowledge is a plus."
- **Candidate Dataset**: The mock database contains 20+ detailed profiles covering Software Engineers, Data Scientists, PMs, and Designers, each with seeded behavioral profiles (Salary expectations, Availability, Interest Level) to drive the simulated LLM chat dynamically.

## Scoring Logic
- **Match Score (0-100)**: (Skill Ratio * 50) + (Experience Alignment * 30) + (Role Similarity * 20).
- **Interest Score (0-100)**: Determined dynamically by the Outreach Agent.
  - *Interested* (85-100): Salary expectations and role align.
  - *Neutral* (60-80): Passively looking, requires negotiation.
  - *Not Interested* (10-40): Recently started a new role.
- **Final Ranking Score**: `(Match Score * 0.7) + (Interest Score * 0.3)`.
- **Budget Alignment**: Checks candidate's base salary expectations against the defined maximum budget (INR) to flag candidates as 'Budget Aligned', 'Negotiable', or 'Over Budget'.
