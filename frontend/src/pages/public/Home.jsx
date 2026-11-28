import { useNavigate } from "react-router-dom";
import hero3dImg from "../../assets/3d/hero-3d.webp";
import aiCore3dImg from "../../assets/3d/ai-core-3d.webp";
import { Icon3D, Tilt3DCard } from "../../components/Visual3D/Visual3D";
import {
  SparkleIcon,
  CheckSquareIcon,
  TargetIcon,
  FlameIcon,
  AnalyticsIcon,
  HealthIcon,
} from "../../components/Icons/AppIcons";
import "./Home.css";

function Home() {
  const navigate = useNavigate();

  const features = [
    {
      icon: <SparkleIcon size={20} />,
      color: "green",
      title: "AI Planning",
      description:
        "Get personalized schedules, prioritized tasks, and focus blocks synthesized around your life profile.",
    },
    {
      icon: <CheckSquareIcon size={20} />,
      color: "blue",
      title: "Smart Tasks",
      description:
        "Organize daily responsibilities with clear priority tiers, calendar timelines, and goal alignment.",
    },
    {
      icon: <TargetIcon size={20} />,
      color: "navy",
      title: "Goal Tracking",
      description:
        "Break ambitious milestones into measurable steps with live progress visualization and linked tasks.",
    },
    {
      icon: <FlameIcon size={20} />,
      color: "amber",
      title: "Daily Streaks",
      description:
        "Build lasting momentum through daily and weekly habit check-ins with active streak milestones.",
    },
    {
      icon: <AnalyticsIcon size={20} />,
      color: "purple",
      title: "Productivity Analytics",
      description:
        "Track 7-day execution velocity, habit consistency percentages, focus minutes, and sleep averages.",
    },
    {
      icon: <HealthIcon size={20} />,
      color: "cyan",
      title: "Health & Wellness",
      description:
        "Monitor hydration intake, sleep quality, workouts, and mindfulness rituals in one unified hub.",
    },
  ];

  return (
    <div className="home-page">
      {/* NAVBAR */}
      <header className="home-navbar">
        <div className="home-logo" onClick={() => navigate("/")}>
          <span className="home-logo-mark">
            <SparkleIcon size={17} />
          </span>
          <span>AI Life Scheduler</span>
        </div>

        <nav className="home-nav-links" aria-label="Primary navigation">
          <a href="#features">Features</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#about">Architecture</a>
        </nav>

        <div className="home-nav-actions">
          <button
            type="button"
            className="home-login-btn"
            onClick={() => navigate("/login")}
          >
            Sign In
          </button>

          <button
            type="button"
            className="home-signup-btn"
            onClick={() => navigate("/signup")}
          >
            Get Started
          </button>
        </div>
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="hero-section">
          <div className="hero-ambient-mesh" aria-hidden="true" />

          <div className="hero-content">
            <div className="hero-badge">
              <span className="hero-badge-dot" />
              <span>AI-Powered Personal Life Operating System</span>
            </div>

            <h1>
              Plan Your Life.
              <br />
              <span>Achieve More.</span>
            </h1>

            <p className="hero-description">
              AI Life Scheduler unifies your goals, tasks, habits, calendar, and
              health into one intelligent command center designed around how you
              actually live and work.
            </p>

            <div className="hero-actions">
              <button
                type="button"
                className="hero-primary-btn"
                onClick={() => navigate("/signup")}
              >
                <span>Start Planning Free</span>
                <span className="arrow">→</span>
              </button>

              <button
                type="button"
                className="hero-secondary-btn"
                onClick={() => navigate("/login")}
              >
                Sign In to Workspace
              </button>
            </div>

            <div className="hero-trust">
              <span><b>✓</b> Intelligent Schedule Synthesis</span>
              <span><b>✓</b> Real-Time Habit Streaks</span>
              <span><b>✓</b> Private & Secured</span>
            </div>
          </div>

          {/* 3D HERO VISUAL COMPOSITION */}
          <div className="hero-visual">
            <div className="hero-3d-backdrop">
              <img
                src={hero3dImg}
                alt="3D Isometric AI Calendar and Productivity Core"
                className="hero-3d-render"
                decoding="async"
              />
            </div>

            <Tilt3DCard className="hero-floating-widget">
              <div className="widget-top-row">
                <div>
                  <small>TODAY'S FOCUS SCORE</small>
                  <strong>Daily Execution</strong>
                </div>
                <span className="widget-status-pill">● Active</span>
              </div>

              <div className="widget-metrics-strip">
                <div className="w-metric">
                  <span>Goals</span>
                  <strong>4 Active</strong>
                </div>
                <div className="w-metric">
                  <span>Streak</span>
                  <strong>12 Days</strong>
                </div>
                <div className="w-metric accent">
                  <span>Completion</span>
                  <strong>84%</strong>
                </div>
              </div>

              <div className="widget-ai-note">
                <div className="w-ai-badge">
                  <SparkleIcon size={14} />
                </div>
                <p>
                  Deep focus block aligned cleanly with your preferred morning energy window.
                </p>
              </div>
            </Tilt3DCard>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section className="features-section" id="features">
          <div className="section-heading">
            <span className="section-eyebrow">CAPABILITIES</span>
            <h2>
              Everything you need to
              <br />
              orchestrate your day.
            </h2>
            <p>
              Precision execution tools combined with adaptive Gemini intelligence—without spreadsheet clutter.
            </p>
          </div>

          <div className="features-grid">
            {features.map((feat) => (
              <Tilt3DCard key={feat.title} className="feature-card">
                <Icon3D color={feat.color} size="md" className="feature-icon-3d">
                  {feat.icon}
                </Icon3D>
                <h3>{feat.title}</h3>
                <p>{feat.description}</p>
              </Tilt3DCard>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="how-section" id="how-it-works">
          <div className="section-heading">
            <span className="section-eyebrow">WORKFLOW</span>
            <h2>
              Your life, structured
              <br />
              in three steps.
            </h2>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-number">01</div>
              <h3>Calibrate your profile</h3>
              <p>
                Configure your wake schedule, work boundaries, focus capacity, and wellness targets in our 9-step onboarding wizard.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number">02</div>
              <h3>Define goals & rituals</h3>
              <p>
                Anchor high-leverage goals and build daily habits that track streaks automatically alongside your daily task list.
              </p>
            </div>

            <div className="step-card">
              <div className="step-number">03</div>
              <h3>Synthesize with AI</h3>
              <p>
                Generate tailored schedules powered by Gemini AI in Strict, Balanced, or Flexible mode and apply them in one click.
              </p>
            </div>
          </div>
        </section>

        {/* ABOUT / ARCHITECTURE HIGHLIGHT */}
        <section className="about-section" id="about">
          <div className="about-content">
            <span className="section-eyebrow">DESIGNED FOR CLARITY</span>
            <h2>
              Calm structure for
              <br />
              ambitious days.
            </h2>
            <p>
              Instead of juggling fragmented to-do apps, habit sheets, and notes, AI Life Scheduler brings execution and wellness into one harmonious system.
            </p>
            <p>
              Every insight is grounded strictly in your real goals, schedules, and health logs—so nothing feels robotic or disconnected.
            </p>
          </div>

          <div className="about-highlight-card">
            <div className="highlight-stat-row">
              <strong>AI Modes</strong>
              <span>Strict • Balanced • Flexible</span>
            </div>
            <div className="highlight-stat-row">
              <strong>9-Step Calibration</strong>
              <span>Deep routine personalization</span>
            </div>
            <div className="highlight-stat-row">
              <strong>Unified Telemetry</strong>
              <span>Goals, tasks, sleep & water synced</span>
            </div>
          </div>
        </section>

        {/* DARK STUDIO CTA */}
        <section className="cta-section">
          <div className="cta-inner-card">
            <div className="cta-visual-orb">
              <img
                src={aiCore3dImg}
                alt="3D AI Neural Core"
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="cta-text-col">
              <span className="cta-eyebrow">READY TO BEGIN?</span>
              <h2>
                Build better momentum,
                <br />
                one intentional day at a time.
              </h2>
              <p>
                Create your workspace in seconds and unlock personalized AI life architecture.
              </p>
              <button
                type="button"
                className="cta-action-btn"
                onClick={() => navigate("/signup")}
              >
                Create Your Account <span>→</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="home-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="home-logo dark">
              <span className="home-logo-mark">
                <SparkleIcon size={17} />
              </span>
              <span>AI Life Scheduler</span>
            </div>
            <p>Plan smarter. Live healthier. Execute consistently.</p>
          </div>

          <div className="footer-bottom">
            <p>© 2026 AI Life Scheduler. All rights reserved.</p>
            <p>Intelligent Personal Life Operating System</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Home;
