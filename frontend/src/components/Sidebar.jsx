import React, { useState, useEffect, useRef } from "react";
import {
  Menu,
  Sparkles,
  Trophy,
  Award,
  BookOpen,
} from "lucide-react";
import { toast } from "react-toastify";
import sidebarStyles from "./Sidebar.module.css";

const API_BASE = "http://localhost:4000";

export default function Sidebar() {
  const [selectedTech, setSelectedTech] = useState(null);
  const [selectedLevel, setSelectedLevel] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  const submittedRef = useRef(false);
  // theme: 'light' | 'dark'
  const [theme, setTheme] = useState('light');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const asideRef = useRef(null);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setIsSidebarOpen(true);
      else setIsSidebarOpen(false);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // ✅ Prevent body scroll on mobile when sidebar open
  useEffect(() => {
    if (window.innerWidth < 768) {
      document.body.style.overflow = isSidebarOpen ? "hidden" : "";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isSidebarOpen]);


  useEffect(() => {
    // initialize theme from localStorage or prefers-color-scheme
    try {
      const stored = localStorage.getItem('theme');
      if (stored === 'dark' || stored === 'light') {
        setTheme(stored);
        if (stored === 'dark') document.documentElement.classList.add('dark');
        else document.documentElement.classList.remove('dark');
      } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        setTheme('dark');
        document.documentElement.classList.add('dark');
      }
    } catch (err) {
      // ignore (localStorage may be unavailable)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem('theme', next);
    } catch (err) {}
    if (next === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  };
  // ✅ Placeholder questions and functions
  const [questions, setQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [questionCount, setQuestionCount] = useState(20); // number of questions to fetch (default to 20 per level)
  const [pendingTech, setPendingTech] = useState(null);
  const [showCountSelector, setShowCountSelector] = useState(false);
  const [pendingLevel, setPendingLevel] = useState(null);

  // fetch questions when technology, questionCount or selectedLevel changes
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!selectedTech) {
        setQuestions([]);
        return;
      }
      setLoadingQuestions(true);
      try {
        // request selected number of questions and optional level
        let url = `${API_BASE}/api/questions?technology=${encodeURIComponent(selectedTech)}&limit=${questionCount}`;
        if (selectedLevel) url += `&level=${encodeURIComponent(selectedLevel)}`;
        const res = await fetch(url);
        const json = await res.json();
        if (!mounted) return;
        if (json && json.success && Array.isArray(json.questions)) {
          setQuestions(json.questions);
          setCurrentQuestion(0);
          setUserAnswers({});
          setShowResults(false);
        } else {
          setQuestions([]);
        }
      } catch (err) {
        console.error('Failed to load questions', err);
        setQuestions([]);
      } finally {
        if (mounted) setLoadingQuestions(false);
      }
    };
    load();
    return () => { mounted = false };
  }, [selectedTech, questionCount, selectedLevel]);

  const handleAnswerSelect = (index) => {
    setUserAnswers((prev) => ({ ...prev, [currentQuestion]: index }));
    setTimeout(() => {
      if (currentQuestion + 1 < questions.length) setCurrentQuestion((prev) => prev + 1);
      else setShowResults(true);
    }, 600);
  };

  const handleLevelSelect = (levelId) => {
    setSelectedLevel(levelId);
    setCurrentQuestion(0);
    setUserAnswers({});
    setShowResults(false);
  };

  const handleTechSelect = (techId) => {
    // If same tech clicked, toggle off
    if (selectedTech === techId) {
      setSelectedTech(null);
      setSelectedLevel(null);
      setQuestionCount(20);
      setPendingTech(null);
      setShowCountSelector(false);
      setPendingLevel(null);
      return;
    }

    // open count & level selector before fetching questions
    setPendingTech(techId);
    setPendingLevel(null);
    setShowCountSelector(true);
    // scroll into view for UX
    setTimeout(() => {
      const el = asideRef.current?.querySelector(`[data-tech="${techId}"]`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
  };

  const confirmQuestionCount = (count) => {
    if (!pendingTech) return;
    setQuestionCount(count);
    setSelectedTech(pendingTech);
    // use pendingLevel if chosen, otherwise default to 'easy'
    setSelectedLevel(pendingLevel || 'easy');
    setCurrentQuestion(0);
    setUserAnswers({});
    setShowResults(false);
    submittedRef.current = false;
    setShowCountSelector(false);
    setPendingTech(null);
    if (window.innerWidth < 768) setIsSidebarOpen(true);
  };

  const cancelQuestionCount = () => {
    setPendingTech(null);
    setShowCountSelector(false);
  };

  // Select a level and immediately confirm 20 questions for that level
  const selectLevelAndConfirm = (level, count = 20) => {
    if (!pendingTech) return;
    setQuestionCount(count);
    setSelectedTech(pendingTech);
    setSelectedLevel(level);
    setCurrentQuestion(0);
    setUserAnswers({});
    setShowResults(false);
    submittedRef.current = false;
    setShowCountSelector(false);
    setPendingTech(null);
    if (window.innerWidth < 768) setIsSidebarOpen(true);
  };

  const calculateScore = () => {
    let correct = 0;
    questions.forEach((q, index) => {
      if (userAnswers[index] === q.correctIndex) correct++;
    });
    return {
      correct,
      total: questions.length,
      percentage: questions.length ? Math.round((correct / questions.length) * 100) : 0,
    };
  };

  const currentQ = questions[currentQuestion];
  const score = calculateScore();

  const selectedLevelLabel = selectedLevel
    ? (selectedLevel === 'easy' ? 'Easy' : selectedLevel === 'medium' ? 'Intermediate' : selectedLevel === 'hard' ? 'Advanced' : selectedLevel)
    : null;

  const getPerformanceStatus = () => {
    if (score.percentage >= 90)
      return {
        text: "Outstanding!",
        color: "bg-gradient-to-r from-amber-200 to-amber-300",
        icon: <Sparkles className="text-amber-800" />,
      };
    if (score.percentage >= 75)
      return {
        text: "Excellent!",
        color: "bg-gradient-to-r from-blue-200 to-indigo-200",
        icon: <Trophy className="text-blue-800" />,
      };
    if (score.percentage >= 60)
      return {
        text: "Good Job!",
        color: "bg-gradient-to-r from-green-200 to-teal-200",
        icon: <Award className="text-green-800" />,
      };
    return {
      text: "Keep Practicing",
      color: "bg-gradient-to-r from-gray-200 to-gray-300",
      icon: <BookOpen className="text-gray-800" />,
    };
  };

  const performance = getPerformanceStatus();
  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  // ✅ Fixed submitResult function (added try/catch)
  const submitResult = async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;

    try {
      const payload = {
        title: `${selectedTech?.toUpperCase()} - ${
          selectedLevel?.charAt(0).toUpperCase() + selectedLevel?.slice(1)
        } quiz`,
        technology: selectedTech,
        level: selectedLevel,
        totalQuestions: score.total,
        correct: score.correct,
        wrong: score.total - score.correct,
      };

      const res = await fetch(`${API_BASE}/results`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to submit results");
      console.log("✅ Result saved successfully!");
    } catch (err) {
      submittedRef.current = false;
      console.error(
        "Error saving result:",
        err?.response?.data || err.message || err
      );
      toast.error("Could not save result. Check console or network.");
    }
  };

  // ✅ Submit results when quiz ends
  useEffect(() => {
    if (showResults) submitResult();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showResults]);

  const TECH_ITEMS = [
    "HTML",
    "CSS",
    "JavaScript",
    "React",
    "Java",
    "Python",
    "OOPs",
    "DSA",
  ];

  const TECH_DESCRIPTIONS = {
    HTML: 'Learn HTML structure, tags, semantics and document structure.',
    CSS: 'Style webpages with selectors, layout, and responsive design.',
    JavaScript: 'Interactive behavior, DOM, functions, and ES features.',
    React: 'Build component-based UIs with hooks and state.',
    Java: 'Core Java syntax, OOP principles and collections.',
    Python: 'Readable syntax, standard library and scripting.',
    OOPs: 'Object-oriented concepts: encapsulation, inheritance, polymorphism.',
    DSA: 'Data structures and algorithms: arrays, trees, sorting and searching.'
  };

  const [levelCounts, setLevelCounts] = useState({ basic: 0, intermediate: 0, advanced: 0 });

  // fetch counts when pendingTech changes so we can show numbers in the difficulty selector
  useEffect(() => {
    let mounted = true;
    const loadCounts = async () => {
      if (!pendingTech) return;
      try {
        const res = await fetch(`${API_BASE}/api/questions/counts?technology=${encodeURIComponent(pendingTech)}`);
        const json = await res.json();
        if (!mounted) return;
        if (json && json.success && json.counts) {
          setLevelCounts(json.counts);
        } else {
          setLevelCounts({ basic: 0, intermediate: 0, advanced: 0 });
        }
      } catch (err) {
        console.error('Failed to load level counts', err);
        setLevelCounts({ basic: 0, intermediate: 0, advanced: 0 });
      }
    };
    loadCounts();
    return () => { mounted = false };
  }, [pendingTech]);

  return (
    <div>
      <main className={sidebarStyles.layout}>
          <aside className={sidebarStyles.leftPanel} ref={asideRef}>
          <div className={sidebarStyles.sidebarHeader} style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:8}}>
            <div>Technologies</div>
            <div style={{display:'flex',alignItems:'center',gap:8}}>
              <button onClick={toggleTheme} title="Toggle theme" style={{background:'transparent',border:'none',cursor:'pointer',color:'var(--muted)'}}>
                {theme === 'dark' ? '☀️' : '🌙'}
              </button>
            </div>
          </div>
          <div className={sidebarStyles.techList}>
            {TECH_ITEMS.map((t) => (
              <React.Fragment key={t}>
                <div
                  className={sidebarStyles.techItem}
                  data-tech={t}
                  onClick={() => handleTechSelect(t)}
                >
                  <span>{t}</span>
                  <span style={{ color: "var(--muted)" }}>{">"}</span>
                </div>

                {pendingTech === t && (
                  <div className={sidebarStyles.sidebarDifficulty}>
                    <div style={{ fontWeight: 700, padding: '8px 12px' }}>Select Difficulty</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '0 12px 12px 12px' }}>
                      <div className={sidebarStyles['level-easy'] ? sidebarStyles['level-easy'] : ''}>
                        <button
                          className={`${sidebarStyles.levelRow} ${sidebarStyles['level-easy'] || ''}`}
                          onClick={() => selectLevelAndConfirm('easy')}
                        >
                          <div className={sidebarStyles.levelInfo}><span>Easy</span></div>
                          <div className={sidebarStyles.countBadge}>{levelCounts.basic || 0} Qs</div>
                        </button>
                      </div>

                      <div className={sidebarStyles['level-medium'] ? sidebarStyles['level-medium'] : ''}>
                        <button
                          className={`${sidebarStyles.levelRow} ${sidebarStyles['level-medium'] || ''}`}
                          onClick={() => selectLevelAndConfirm('medium')}
                        >
                          <div className={sidebarStyles.levelInfo}><span>Intermediate</span></div>
                          <div className={sidebarStyles.countBadge}>{levelCounts.intermediate || 0} Qs</div>
                        </button>
                      </div>

                      <div className={sidebarStyles['level-hard'] ? sidebarStyles['level-hard'] : ''}>
                        <button
                          className={`${sidebarStyles.levelRow} ${sidebarStyles['level-hard'] || ''}`}
                          onClick={() => selectLevelAndConfirm('hard')}
                        >
                          <div className={sidebarStyles.levelInfo}><span>Advanced</span></div>
                          <div className={sidebarStyles.countBadge}>{levelCounts.advanced || 0} Qs</div>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </aside>

        <section className={sidebarStyles.contentPanel}>
          <div className={sidebarStyles.mobileHeader}>
            <button onClick={toggleSidebar} className={sidebarStyles.menuButton}>
              <Menu size={20} />
            </button>
          </div>

          {!selectedTech ? (
            pendingTech ? (
                <div className={`${sidebarStyles.welcomeContainer} card`}>
                  <h2>Welcome to the {pendingTech} quiz</h2>
                  <p style={{ color: "var(--muted)" }}>{TECH_DESCRIPTIONS[pendingTech] || 'Test your knowledge.'}</p>
                </div>
            ) : (
              <div className={`${sidebarStyles.welcomeContainer} card`}>
                <h2>Welcome to Tech Quiz Master</h2>
                <p style={{ color: "var(--muted)" }}>
                  Select a technology from the sidebar to start your quiz journey. Test your knowledge at basic, intermediate, or advanced levels.
                </p>
              </div>
            )
          ) : showResults ? (
            <div className={sidebarStyles.resultsContainer}>
              {selectedLevelLabel && (
                <div style={{ marginBottom: 8, fontWeight: 600, color: 'var(--muted)' }}>Level: {selectedLevelLabel}</div>
              )}
              <h2>Quiz Completed!</h2>
              <p>{performance.text}</p>
              <p>
                Score: {score.correct}/{score.total}
              </p>
              <p>Percentage: {score.percentage}%</p>
            </div>
          ) : currentQ ? (
            <div className={sidebarStyles.quizContainer}>
              {selectedLevelLabel && (
                <div style={{ marginBottom: 8, fontWeight: 600, color: 'var(--muted)' }}>Level: {selectedLevelLabel}</div>
              )}
              <h2>{currentQ.question}</h2>
              <div>
                {currentQ.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(index)}
                    disabled={userAnswers[currentQuestion] !== undefined}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className={sidebarStyles.loadingContainer}>
              <p>Loading questions...</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
