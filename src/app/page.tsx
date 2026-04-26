"use client";

import { useState, useEffect } from "react";
import styles from "./page.module.css";
import { Sparkles, Download, UserCheck, MessageCircle, X, BrainCircuit, Briefcase, MapPin, IndianRupee, Mail, BarChart3 } from "lucide-react";

type Stage = "INPUT" | "PARSING" | "DISCOVERING" | "OUTREACH" | "DASHBOARD";

interface CandidateResult {
  candidate: any;
  matchScore: number;
  structuredReasoning: any;
  breakdown: any;
  interestScore?: number;
  intent?: string;
  structuredInterest?: any;
  chatTranscript?: any[];
  finalScore?: number;
  whySelected?: string;
  budgetAlignment?: string;
}

const AnimatedCounter = ({ value, suffix = "" }: { value: number, suffix?: string }) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    if (start === end) return;
    
    let totalDuration = 1000;
    let step = Math.max(1, Math.ceil(end / (totalDuration / 10)));

    let timer = setInterval(() => {
      start += step;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 10);
    
    return () => clearInterval(timer);
  }, [value]);

  return <span>{count}{suffix}</span>;
}

export default function Home() {
  const sampleJDs = [
    {
      title: "Senior Frontend Engineer",
      jd: "We are looking for a Senior React Developer with 5+ years of experience. You should be comfortable with Node.js, Next.js, and TypeScript, and have a strong eye for UI/UX design. Experience building scalable design systems is required.",
      budget: "1500000"
    },
    {
      title: "Data Scientist",
      jd: "Seeking a Data Scientist to join our analytics team. Must have 3+ years experience with Python, Pandas, and SQL. Experience with Machine Learning (TensorFlow or PyTorch) is highly preferred. You will be building predictive models for user churn.",
      budget: "1350000"
    },
    {
      title: "Cloud Architect",
      jd: "Looking for an experienced Cloud Architect to lead our infrastructure team. You must have deep expertise in AWS, Kubernetes, and Terraform. Security background and experience with large-scale enterprise migrations are required.",
      budget: "2000000"
    }
  ];

  const [stage, setStage] = useState<Stage>("INPUT");
  const [jd, setJd] = useState("");
  const [budget, setBudget] = useState("");
  const [results, setResults] = useState<CandidateResult[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateResult | null>(null);
  const [showAIReasoning, setShowAIReasoning] = useState(true);
  const [sortBy, setSortBy] = useState("final");
  const [filterIntent, setFilterIntent] = useState("All");
  const [generatedEmail, setGeneratedEmail] = useState("");
  const [isGeneratingEmail, setIsGeneratingEmail] = useState(false);
  const [parsedRoleData, setParsedRoleData] = useState<any>(null);

  const startScouting = async () => {
    if (!jd.trim()) return;

    setStage("PARSING");
    
    // 1. Parse JD
    const parseRes = await fetch("/api/parse-jd", {
      method: "POST",
      body: JSON.stringify({ jd })
    });
    const { parsedData } = await parseRes.json();
    setParsedRoleData(parsedData);

    setStage("DISCOVERING");
    
    // 2. Discover Matches with Budget
    const discoverRes = await fetch("/api/discover", {
      method: "POST",
      body: JSON.stringify({ parsedData, budget: budget ? parseInt(budget) : null })
    });
    const { results: matchedCandidates } = await discoverRes.json();

    setStage("OUTREACH");

    // 3. Simulate Outreach for top candidates concurrently
    const finalResults = [...matchedCandidates];
    
    await Promise.all(finalResults.map(async (res, i) => {
      const outreachRes = await fetch("/api/simulate-outreach", {
        method: "POST",
        body: JSON.stringify({ candidate: res.candidate, roleData: parsedData })
      });
      const outreachData = await outreachRes.json();
      finalResults[i].interestScore = outreachData.interestScore;
      finalResults[i].intent = outreachData.intent;
      finalResults[i].structuredInterest = outreachData.structuredInterest;
      finalResults[i].chatTranscript = outreachData.chatTranscript;
      
      // Final Score Calculation (70% Match, 30% Interest)
      finalResults[i].finalScore = Math.round((finalResults[i].matchScore * 0.7) + ((outreachData.interestScore || 0) * 0.3));

      // Generate "Why Selected" summary
      const match = finalResults[i].matchScore;
      const interest = outreachData.interestScore || 0;
      
      if (interest < 50) {
        finalResults[i].whySelected = "Rejected: Candidate is not open to new roles";
      } else if (match >= 80 && interest >= 80) {
        finalResults[i].whySelected = "Strong skill overlap + high engagement";
      } else if (match >= 80 && interest >= 50) {
        finalResults[i].whySelected = "Strong skill overlap + interested";
      } else if (match < 60 && interest >= 80) {
        finalResults[i].whySelected = "Low skill match but very high interest";
      } else if (interest >= 80) {
        finalResults[i].whySelected = "Moderate skill match + high engagement";
      } else {
        finalResults[i].whySelected = "Moderate skills + interested";
      }
    }));

    finalResults.sort((a, b) => (b.finalScore || 0) - (a.finalScore || 0));
    setResults(finalResults);
    setStage("DASHBOARD");
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return styles.high;
    if (score >= 50) return styles.medium;
    return styles.low;
  };

  const loadSample = (index: number) => {
    if (index === -1) {
      setJd("");
      setBudget("");
      return;
    }
    setJd(sampleJDs[index].jd);
    setBudget(sampleJDs[index].budget);
  };

  const displayedResults = results
    .filter(r => filterIntent === "All" || r.intent === filterIntent)
    .sort((a, b) => {
      if (sortBy === "final") return (b.finalScore || 0) - (a.finalScore || 0);
      if (sortBy === "match") return b.matchScore - a.matchScore;
      if (sortBy === "interest") return (b.interestScore || 0) - (a.interestScore || 0);
      return 0;
    });

  const generateEmail = async () => {
    if (!selectedCandidate) return;
    setIsGeneratingEmail(true);
    const res = await fetch("/api/generate-email", {
      method: "POST",
      body: JSON.stringify({ 
        candidate: selectedCandidate.candidate, 
        roleData: parsedRoleData,
        matchScore: selectedCandidate.matchScore
      })
    });
    const data = await res.json();
    setGeneratedEmail(data.email);
    setIsGeneratingEmail(false);
  };

  const closeModel = () => {
    setSelectedCandidate(null);
    setGeneratedEmail("");
  };

  // Analytics Calculations
  const interestedCount = results.filter(r => r.intent === "Highly Interested").length;
  const avgMatchScore = Math.round(results.reduce((acc, curr) => acc + curr.matchScore, 0) / (results.length || 1));
  const budgetAlignedCount = results.filter(r => r.budgetAlignment === "Budget Aligned").length;

  return (
    <main className={styles.main}>
      <div className={styles.ambientGlow1}></div>
      <div className={styles.ambientGlow2}></div>
      
      <header className={styles.header}>
        <div className={styles.heroBadge}>✨ Introducing Scout Agent V2</div>
        <h1 className={`${styles.heading1} text-gradient`}>Autonomous AI Talent Sourcing</h1>
        <p className={styles.subtitle}>
          Stop searching. Start engaging. Scout AI autonomously parses your requirements, 
          discovers top-tier talent, and conducts multi-turn outreach interviews to deliver a highly qualified, intent-verified shortlist.
        </p>
      </header>

      {stage === "INPUT" && (
        <section className={`${styles.inputSection} animate-fade-in`}>
          <div className={`${styles.glassPanel} ${styles.inputCard}`}>
            <div className={styles.inputCardHeader}>
              <h3 className={styles.heading3} style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'space-between' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Briefcase size={20} color="var(--accent-primary)" /> Define Your Role & Budget</span>
                <select 
                  className={styles.select} 
                  onChange={(e) => loadSample(Number(e.target.value))}
                  defaultValue="-1"
                  style={{ fontSize: "0.85rem", padding: "4px 8px" }}
                >
                  <option value="-1">Or load a Sample Demo Role...</option>
                  {sampleJDs.map((sample, idx) => (
                    <option key={idx} value={idx}>{sample.title}</option>
                  ))}
                </select>
              </h3>
            </div>
            <textarea 
              className={styles.textarea}
              placeholder="Paste your comprehensive Job Description here... E.g., We are looking for a Senior React Developer with 5+ years of experience in modern web technologies..."
              value={jd}
              onChange={(e) => setJd(e.target.value)}
            />
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "10px" }}>
              <IndianRupee size={20} color="var(--text-secondary)" />
              <input 
                type="number" 
                className={styles.input} 
                placeholder="Maximum Base Salary Budget (INR) e.g. 1500000" 
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              />
            </div>
            <div className={styles.inputFooter}>
              <div className={styles.statsContainer}>
                <div className={styles.statItem}><UserCheck size={16}/> 20+ Global Candidates</div>
                <div className={styles.statItem}><BrainCircuit size={16}/> Neural Matching Engine</div>
              </div>
              <button 
                className={styles.button} 
                onClick={startScouting}
                disabled={!jd.trim()}
              >
                <Sparkles size={20} />
                Deploy AI Scout
              </button>
            </div>
          </div>
        </section>
      )}

      {(stage === "PARSING" || stage === "DISCOVERING" || stage === "OUTREACH") && (
        <div className={styles.loadingContainer}>
          <div className={styles.spinner}></div>
          <h2 className={`${styles.heading2} ${styles.pulsingText}`}>
            {stage === "PARSING" && "Parsing job description..."}
            {stage === "DISCOVERING" && "Matching candidates..."}
            {stage === "OUTREACH" && "Simulating outreach..."}
          </h2>
          <p className={styles.subtitle}>Analyzing candidate fit and engagement...</p>
        </div>
      )}

      {stage === "DASHBOARD" && (
        <section className={`${styles.dashboard} animate-fade-in`}>
          
          <div className={styles.analyticsBar}>
            <div className={styles.analyticsItem}>
              <span className={styles.analyticsLabel}>Total Scanned</span>
              <span className={styles.analyticsValue}><AnimatedCounter value={results.length} /></span>
            </div>
            <div className={styles.analyticsItem}>
              <span className={styles.analyticsLabel}>Highly Interested</span>
              <span className={`${styles.analyticsValue} ${styles.high}`}><AnimatedCounter value={interestedCount} /></span>
            </div>
            <div className={styles.analyticsItem}>
              <span className={styles.analyticsLabel}>Avg Match Score</span>
              <span className={styles.analyticsValue}><AnimatedCounter value={avgMatchScore} suffix="%" /></span>
            </div>
            {budget && (
              <div className={styles.analyticsItem}>
                <span className={styles.analyticsLabel}>Budget Aligned</span>
                <span className={`${styles.analyticsValue} ${styles.medium}`}><AnimatedCounter value={budgetAlignedCount} /></span>
              </div>
            )}
          </div>
          
          <div style={{ textAlign: "center", marginBottom: "1.5rem", color: "var(--text-secondary)", fontSize: "0.85rem" }}>
            Candidates Evaluated: 20 | Top Matches Shortlisted: {results.length}
          </div>

          <div className={styles.controlsBar}>
            <div className={styles.toggleContainer} onClick={() => setShowAIReasoning(!showAIReasoning)}>
              <div className={`${styles.toggle} ${showAIReasoning ? styles.on : ''}`}>
                <div className={styles.toggleKnob}></div>
              </div>
              <BrainCircuit size={16} /> Show AI Reasoning
            </div>
            
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginRight: "1rem" }}>
                Final Score = (0.7 × Match) + (0.3 × Interest)
              </span>
              <select className={styles.select} value={filterIntent} onChange={(e) => setFilterIntent(e.target.value)}>
                <option value="All">All Intents</option>
                <option value="Highly Interested">Highly Interested</option>
                <option value="Moderately Interested">Moderately Interested</option>
                <option value="Not Interested">Not Interested</option>
              </select>
              <select className={styles.select} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="final">Sort by Final Score</option>
                <option value="match">Sort by Match Score</option>
                <option value="interest">Sort by Interest Score</option>
              </select>
              <button className={styles.button} onClick={() => setStage("INPUT")} style={{ margin: 0, padding: "0.5rem 1rem", fontSize: "0.9rem" }}>
                New Search
              </button>
            </div>
          </div>

          {showAIReasoning && parsedRoleData && (
            <div className={styles.aiReasoningBox} style={{ margin: "0 0 var(--spacing-lg) 0", borderRadius: "12px", borderLeft: "4px solid var(--accent-primary)", background: "rgba(99, 102, 241, 0.05)" }}>
              <h3 className={styles.heading3} style={{ marginBottom: "8px", color: "var(--accent-primary)" }}>AI Parsed Job Requirements</h3>
              <ul style={{ margin: 0, paddingLeft: "20px", fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                <li><strong>Skills:</strong> {parsedRoleData.requiredSkills.join(", ")} {parsedRoleData.preferredSkills.length > 0 && `(Preferred: ${parsedRoleData.preferredSkills.join(", ")})`}</li>
                <li><strong>Experience Required:</strong> {parsedRoleData.experienceLevel}+ years</li>
                <li><strong>Role Keywords:</strong> {parsedRoleData.roleKeywords.join(", ")}</li>
              </ul>
            </div>
          )}

          <div className={styles.candidateGrid}>
            {displayedResults.map((res, idx) => (
              <div 
                key={idx} 
                className={styles.profileCard}
                onClick={() => setSelectedCandidate(res)}
                style={{ animationDelay: `${idx * 0.08}s` }}
              >
                <div className={styles.profileBanner}></div>
                <div className={styles.profileHeader}>
                  <img src={res.candidate.avatar} alt={res.candidate.name} className={styles.avatarLg} />
                  <div style={{ paddingBottom: "10px" }}>
                    <h3 className={styles.heading3} style={{ lineHeight: 1 }}>{res.candidate.name}</h3>
                    <div style={{ display: "flex", gap: "10px", fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "4px" }}>
                      <span style={{display: 'flex', alignItems:'center', gap:'4px'}}><Briefcase size={12}/> {res.candidate.role}</span>
                      <span style={{display: 'flex', alignItems:'center', gap:'4px'}}><MapPin size={12}/> {res.candidate.location}</span>
                    </div>
                  </div>
                </div>
                
                <div className={styles.profileContent}>
                  <div className={styles.skillsContainer}>
                    {res.candidate.skills.slice(0, 5).map((skill: string) => (
                      <span key={skill} className={styles.skillBadge}>{skill}</span>
                    ))}
                    {res.candidate.skills.length > 5 && <span className={styles.skillBadge}>+{res.candidate.skills.length - 5}</span>}
                  </div>

                  {res.budgetAlignment && res.budgetAlignment !== "Unknown" && (
                    <div className={`${styles.budgetBadge} ${
                      res.budgetAlignment === "Budget Aligned" ? styles.bgSuccess : 
                      res.budgetAlignment === "Negotiable" ? styles.bgWarning : styles.bgDanger
                    }`}>
                      <IndianRupee size={12} /> {res.budgetAlignment} (₹{res.candidate.baseSalaryExpectation / 100000}L)
                    </div>
                  )}

                  {showAIReasoning && res.whySelected && (
                    <div style={{ marginTop: "12px", padding: "8px", background: "rgba(255,255,255,0.03)", borderRadius: "6px", border: "1px solid rgba(255,255,255,0.05)" }}>
                      <p style={{ fontSize: "0.8rem", fontStyle: "italic", color: res.whySelected.startsWith("Rejected") ? "var(--danger)" : "var(--accent-primary)" }}>
                        {res.whySelected.startsWith("Rejected") ? "Why Rejected:" : "Why Selected:"} {res.whySelected.replace("Rejected: ", "")}
                      </p>
                    </div>
                  )}

                  <div className={styles.scores}>
                    <div className={styles.scoreItem}>
                      <span className={styles.scoreLabel}>Final Rank</span>
                      <span className={`${styles.scoreValue} ${getScoreColor(res.finalScore || 0)}`}>{res.finalScore}</span>
                    </div>
                    <div className={styles.scoreItem}>
                      <span className={styles.scoreLabel}>Match</span>
                      <span className={`${styles.scoreValue} ${getScoreColor(res.matchScore)}`}>{res.matchScore}</span>
                    </div>
                    <div className={styles.scoreItem}>
                      <span className={styles.scoreLabel}>Interest</span>
                      <span className={`${styles.scoreValue} ${getScoreColor(res.interestScore || 0)}`}>{res.interestScore}</span>
                    </div>
                    <div className={styles.scoreItem} style={{ marginLeft: "auto", textAlign: "right" }}>
                      <span className={styles.scoreValue} style={{ fontSize: "0.9rem", color: res.intent === "Highly Interested" ? "var(--success)" : res.intent === "Moderately Interested" ? "var(--warning)" : "var(--danger)" }}>
                        {res.intent}
                      </span>
                    </div>
                  </div>

                  <div className={styles.profileHoverDetails}>
                    <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "8px", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {res.candidate.bio}
                    </p>
                    <div style={{ fontSize: "0.75rem", color: "var(--accent-primary)" }}>
                      <strong>Past Roles:</strong> {res.candidate.pastRoles?.slice(0, 2).join(", ")}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {selectedCandidate && (
        <div className={styles.modalOverlay} onClick={closeModel}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <button className={styles.closeButton} onClick={closeModel}><X /></button>
            
            <div className={styles.profileBanner} style={{ borderRadius: "var(--border-radius-lg) var(--border-radius-lg) 0 0" }}></div>
            
            <div className={styles.modalBody}>
              {/* Left Column: Profile & Match Details */}
              <div>
                <div style={{ display: "flex", gap: "1rem", alignItems: "flex-end", marginTop: "-60px", marginBottom: "1rem" }}>
                  <img src={selectedCandidate.candidate.avatar} alt={selectedCandidate.candidate.name} className={styles.avatarLg} />
                  <div style={{ paddingBottom: "10px" }}>
                    <h2 className={styles.heading2} style={{ lineHeight: 1 }}>{selectedCandidate.candidate.name}</h2>
                    <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginTop: "4px" }}>
                      {selectedCandidate.candidate.role} • {selectedCandidate.candidate.experience}y exp
                    </p>
                  </div>
                </div>

                <p style={{ color: "var(--text-secondary)", marginBottom: "1rem" }}>{selectedCandidate.candidate.bio}</p>
                
                <h3 className={styles.heading3} style={{ fontSize: "1.1rem", marginBottom: "0.5rem" }}>Past Roles</h3>
                <ul style={{ color: "var(--text-secondary)", fontSize: "0.9rem", paddingLeft: "1.2rem", marginBottom: "1rem" }}>
                  {selectedCandidate.candidate.pastRoles.map((r: string) => <li key={r}>{r}</li>)}
                </ul>

                {showAIReasoning && selectedCandidate.structuredReasoning && (
                  <>
                    <h3 className={styles.heading3} style={{ fontSize: "1.1rem", marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <BrainCircuit size={18} /> Match Reasoning
                    </h3>
                    <div className={styles.aiReasoningBox} style={{ margin: 0, borderRadius: "var(--border-radius-sm)" }}>
                      <ul style={{ fontSize: "0.85rem", paddingLeft: "20px" }}>
                        <li><strong>Skills Matched:</strong> {selectedCandidate.structuredReasoning.matchedSkills.join(", ") || "None"}</li>
                        <li><strong>Skills Missing:</strong> {selectedCandidate.structuredReasoning.missingSkills.join(", ") || "None"}</li>
                        <li><strong>Experience Match:</strong> {selectedCandidate.structuredReasoning.experienceMatch}</li>
                      </ul>
                    </div>
                  </>
                )}
              </div>

              {/* Right Column: Chat Simulation */}
              <div style={{ display: "flex", flexDirection: "column" }}>
                <h3 className={styles.heading3} style={{ fontSize: "1.1rem", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <MessageCircle size={18} /> Outreach Simulation
                </h3>
                
                <div className={styles.chatTranscript}>
                  {selectedCandidate.chatTranscript?.map((chat, idx) => (
                    <div 
                      key={idx} 
                      className={`${styles.chatBubble} ${styles.chatBubbleAnimated} ${chat.sender === "AI Recruiter" ? styles.agent : styles.candidate}`}
                      style={{ animationDelay: `${idx * 0.3}s` }}
                    >
                      <div className={styles.senderName}>{chat.sender}</div>
                      <div>{chat.message}</div>
                    </div>
                  ))}
                </div>

                {showAIReasoning && selectedCandidate.structuredInterest && (
                  <>
                    <h3 className={styles.heading3} style={{ fontSize: "1.1rem", marginTop: "1rem", marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <BrainCircuit size={18} /> Interest Reasoning
                    </h3>
                    <div className={styles.aiReasoningBox} style={{ marginTop: 0, borderRadius: "var(--border-radius-sm)" }}>
                      <ul style={{ fontSize: "0.85rem", paddingLeft: "20px" }}>
                        <li>{selectedCandidate.structuredInterest.lookingStatus}</li>
                        <li>Response sentiment: {selectedCandidate.structuredInterest.sentiment}</li>
                        <li>Budget alignment: {selectedCandidate.structuredInterest.budgetAlignment}</li>
                        <li>Availability: {selectedCandidate.structuredInterest.availability}</li>
                      </ul>
                    </div>
                  </>
                )}
                
                {showAIReasoning && (
                  <div style={{ marginTop: "1rem", padding: "12px", background: "rgba(255,255,255,0.02)", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.05)" }}>
                    <p style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--text-primary)" }}>
                      Final Score: {selectedCandidate.finalScore}/100
                    </p>
                    <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "4px" }}>
                      = (0.7 × {selectedCandidate.matchScore}) + (0.3 × {selectedCandidate.interestScore})
                    </p>
                    <p style={{ fontSize: "0.85rem", color: selectedCandidate.whySelected?.startsWith("Rejected") ? "var(--danger)" : "var(--accent-primary)", marginTop: "8px", fontStyle: "italic" }}>
                      {selectedCandidate.whySelected?.startsWith("Rejected") ? "Why Rejected:" : "Why Selected:"} {selectedCandidate.whySelected?.replace("Rejected: ", "")}
                    </p>
                  </div>
                )}

                <div style={{ marginTop: "1.5rem" }}>
                  <h3 className={styles.heading3} style={{ fontSize: "1.1rem", marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <Mail size={18} /> Take Action
                  </h3>
                  {!generatedEmail && !isGeneratingEmail && (
                    <button className={`${styles.button} ${styles.outline}`} onClick={generateEmail} style={{ width: "100%", justifyContent: "center" }}>
                      <Sparkles size={16} /> Generate Personalized Outreach Email
                    </button>
                  )}
                  {isGeneratingEmail && (
                    <div style={{ textAlign: "center", padding: "1rem" }}>
                      <div className={styles.spinner} style={{ width: "30px", height: "30px", borderWidth: "2px", margin: "0 auto" }}></div>
                      <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginTop: "0.5rem" }}>AI is crafting the perfect email...</p>
                    </div>
                  )}
                  {generatedEmail && (
                    <div className={styles.generatedEmailBox}>
                      <pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: "0.9rem", lineHeight: 1.5 }}>
                        {generatedEmail}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
