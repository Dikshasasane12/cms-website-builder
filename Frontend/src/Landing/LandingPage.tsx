import { Link, useNavigate } from "react-router-dom";
import {
    ArrowRight,
    Check,
    ChevronRight,
    Globe2,
    LayoutTemplate,
    MousePointer2,
    PanelsTopLeft,
    Sparkles,
    WandSparkles,
} from "lucide-react";
import { useCmsAuthStore } from "../Portals/CMS/auth/cmsAuthStore";
import { useCmsUser } from "../Portals/CMS/auth/useCmsUser";
import "./Landing.css";

const features = [
    { icon: MousePointer2, title: "Drag-and-drop editor", text: "Build each page by moving sections exactly where you want them." },
    { icon: LayoutTemplate, title: "Ready-made templates", text: "Start with polished layouts and make every detail your own." },
    { icon: PanelsTopLeft, title: "Live preview", text: "See your design on desktop, tablet, and mobile as you work." },
    { icon: Check, title: "Save and publish", text: "Keep your work safe and return to it whenever inspiration strikes." },
    { icon: Sparkles, title: "Forms and submissions", text: "Collect messages and keep submissions alongside your website." },
    { icon: Globe2, title: "Custom domains", text: "Connect a domain and give your site a home of its own." },
];

const steps = [
    { number: "01", title: "Choose a starting point", text: "Pick a template or open a blank canvas for a fresh start." },
    { number: "02", title: "Make it yours", text: "Add sections, adjust the details, and preview every screen size." },
    { number: "03", title: "Save and share", text: "Save your website and publish it when you are ready." },
];

export default function LandingPage() {
    const navigate = useNavigate();
    const logout = useCmsAuthStore((state) => state.logout);
    const { loggedIn } = useCmsUser();

    function handleLogout() {
        logout();
        navigate("/login?notice=logged-out", { replace: true });
    }

    return (
        <main className="landing">
            <header className="landing-nav">
                <Link className="landing-brand" to="/" aria-label="Sitecraft home">
                    <span className="landing-brand-mark"><WandSparkles size={20} aria-hidden="true" /></span>
                    <span>Sitecraft</span>
                </Link>
                <nav aria-label="Main navigation">
                    <a href="#features">Features</a>
                    <a href="#how-it-works">How it works</a>
                </nav>
                <div className="landing-nav-actions">
                    {loggedIn ? (
                        <>
                            <Link className="landing-button landing-button-small" to="/cms/sites">My websites</Link>
                            <button className="landing-logout-link" type="button" onClick={handleLogout}>Log out</button>
                        </>
                    ) : (
                        <>
                            <Link className="landing-login-link" to="/login">Log in</Link>
                            <Link className="landing-button landing-button-small" to="/signup">Sign up</Link>
                        </>
                    )}
                </div>
            </header>

            <section className="landing-hero">
                <div className="landing-hero-copy">
                    <p className="landing-eyebrow"><span /> Your ideas, beautifully online</p>
                    <h1>A website that feels <span>like you.</span></h1>
                    <p className="landing-hero-subtitle">
                        Create a website you are proud to share. Design every page with a simple visual editor
                        and bring your next big idea to life.
                    </p>
                    <div className="landing-hero-actions">
                        <Link className="landing-button" to={loggedIn ? "/cms/sites" : "/signup"}>Get started <ArrowRight size={17} aria-hidden="true" /></Link>
                    </div>
                    <p className="landing-no-card">Free to get started <span aria-hidden="true">·</span> No design experience needed</p>
                </div>

                <div className="landing-hero-visual" role="img" aria-label="Illustration of the website builder editing a colorful sample website">
                    <div className="landing-orbit landing-orbit-one" />
                    <div className="landing-orbit landing-orbit-two" />
                    <div className="builder-mock">
                        <div className="builder-mock-top"><span /><span /><span /><b>My new website</b><i>Preview</i></div>
                        <div className="builder-mock-body">
                            <aside><span /><span /><span /><span /><span /></aside>
                            <div className="builder-mock-page">
                                <div className="mock-nav"><b>studio.</b><span>About&nbsp;&nbsp; Work&nbsp;&nbsp; Contact</span><em>Let's talk</em></div>
                                <div className="mock-hero">
                                    <div><small>INDEPENDENT CREATIVE STUDIO</small><strong>Make room<br />for wonder.</strong><p>Thoughtful design for a more colorful world.</p><i>Explore our work&nbsp; →</i></div>
                                    <div className="mock-art"><div className="mock-sun" /><div className="mock-plant" /><div className="mock-vase" /></div>
                                </div>
                                <div className="mock-footer"><span>Selected work</span><span>01 — 04</span></div>
                            </div>
                        </div>
                    </div>
                    <div className="landing-float-card landing-float-top"><span><Check size={15} /></span> Changes saved</div>
                    <div className="landing-float-card landing-float-bottom"><span className="landing-float-avatar">S</span><div><b>Looking great!</b><small>Your site is ready to share</small></div><ChevronRight size={16} /></div>
                </div>
            </section>

            <div className="landing-trust-row"><span>Everything you need to bring your site to life</span><i /><span>Simple by design</span><i /><span>Made for your ideas</span></div>

            <section className="landing-section landing-features" id="features">
                <div className="landing-section-heading">
                    <p className="landing-eyebrow">A better way to build</p>
                    <h2>All the tools. None of the hassle.</h2>
                    <p>From first draft to published site, everything you need is right where you need it.</p>
                </div>
                <div className="landing-features-grid">
                    {features.map(({ icon: Icon, title, text }) => (
                        <article className="landing-feature-card" key={title}>
                            <span className="landing-feature-icon"><Icon size={20} strokeWidth={1.8} aria-hidden="true" /></span>
                            <h3>{title}</h3>
                            <p>{text}</p>
                        </article>
                    ))}
                </div>
            </section>

            <section className="landing-how" id="how-it-works">
                <div className="landing-how-intro">
                    <p className="landing-eyebrow">Your site, your way</p>
                    <h2>From idea to online<br />in three simple steps.</h2>
                    <p>No complicated setup. Just a clear path from the idea in your head to the website on your screen.</p>
                    <Link to="/signup" className="landing-text-link">Start building <ArrowRight size={16} aria-hidden="true" /></Link>
                </div>
                <div className="landing-steps">
                    {steps.map((step) => (
                        <article className="landing-step" key={step.number}>
                            <span>{step.number}</span>
                            <div><h3>{step.title}</h3><p>{step.text}</p></div>
                        </article>
                    ))}
                </div>
            </section>

            <section className="landing-templates">
                <div className="landing-template-heading">
                    <div><p className="landing-eyebrow">A little inspiration</p><h2>A great place to start.</h2></div>
                    <Link to="/signup" className="landing-text-link">Explore templates <ArrowRight size={16} aria-hidden="true" /></Link>
                </div>
                <div className="landing-template-grid" aria-label="Sample website templates">
                    <article className="template-card template-studio" aria-label="Creative studio template preview">
                        <div className="template-art"><span>FIELD NOTES</span><b>Nature<br />is a good<br />place to start.</b><i /></div>
                        <p>Fieldnotes <span>Creative studio</span></p>
                    </article>
                    <article className="template-card template-cafe" aria-label="Cafe template preview">
                        <div className="template-art"><span>GOOD MORNING</span><b>A little<br />cup of<br />happy.</b><i /></div>
                        <p>Sunday Café <span>Food & drink</span></p>
                    </article>
                    <article className="template-card template-portfolio" aria-label="Portfolio template preview">
                        <div className="template-art"><span>PORTFOLIO — 2026</span><b>Ideas made<br />visible.</b><i /></div>
                        <p>Alex Morgan <span>Portfolio</span></p>
                    </article>
                </div>
            </section>

            <section className="landing-cta">
                <span className="landing-cta-sparkle"><Sparkles size={23} aria-hidden="true" /></span>
                <p className="landing-eyebrow">Ready when you are</p>
                <h2>Your next great website<br />starts right here.</h2>
                <p>Bring your ideas. We’ll help with the rest.</p>
                <Link className="landing-button landing-button-light" to={loggedIn ? "/cms/sites" : "/signup"}>Create your website <ArrowRight size={17} aria-hidden="true" /></Link>
            </section>

            <footer className="landing-footer">
                <Link className="landing-brand" to="/"><span className="landing-brand-mark"><WandSparkles size={18} aria-hidden="true" /></span><span>Sitecraft</span></Link>
                <p>Make something worth sharing.</p>
                <div><a href="#features">Features</a><Link to="/login">Log in</Link><Link to="/signup">Sign up</Link></div>
                <small>© {new Date().getFullYear()} Sitecraft. Built for your next big idea.</small>
            </footer>
        </main>
    );
}
