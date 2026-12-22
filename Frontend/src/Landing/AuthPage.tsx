import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Eye, EyeOff, WandSparkles } from "lucide-react";
import { clearEditorSession } from "../Portals/CMS/utils/editorSession";
import { loginUser, registerUser } from "../Portals/CMS/auth/cmsAuthApi";
import { useCmsAuthStore } from "../Portals/CMS/auth/cmsAuthStore";
import { useCmsUser } from "../Portals/CMS/auth/useCmsUser";
import { getAllWebsites } from "../Portals/CMS/api/websiteApi";
import "./Auth.css";

type AuthPageProps = { mode: "login" | "signup" };
type FieldErrors = Partial<Record<"name" | "email" | "password" | "confirmPassword", string>>;

function safeReturnUrl(value: string | null): string | null {
    return value?.startsWith("/") && !value.startsWith("//") ? value : null;
}

function getNotice(value: string | null): string {
    if (value === "registered") return "Account created. Please log in.";
    if (value === "logged-out") return "You have been logged out.";
    if (value === "session-expired") return "Your session expired. Please log in again.";
    return "";
}

function getValidationErrors(mode: AuthPageProps["mode"], name: string, email: string, password: string, confirmPassword: string): FieldErrors {
    const errors: FieldErrors = {};
    if (mode === "signup" && !name.trim()) errors.name = "Please enter your name.";
    if (mode === "signup" && name.trim().length > 100) errors.name = "Name must be 100 characters or fewer.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = "Enter a valid email address.";
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        errors.password = "Use at least 8 characters, including a letter and a number.";
    }
    if (mode === "signup" && password !== confirmPassword) errors.confirmPassword = "Passwords do not match.";
    return errors;
}

export default function AuthPage({ mode }: AuthPageProps) {
    const location = useLocation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { loggedIn } = useCmsUser();
    const setSession = useCmsAuthStore((state) => state.setSession);
    const logout = useCmsAuthStore((state) => state.logout);
    const isSignup = mode === "signup";
    const [name, setName] = useState("");
    const [email, setEmail] = useState(() => {
        const state: unknown = location.state;
        if (
            mode === "login" &&
            typeof state === "object" &&
            state !== null &&
            "registeredEmail" in state &&
            typeof state.registeredEmail === "string"
        ) {
            return state.registeredEmail;
        }
        return "";
    });
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [serverError, setServerError] = useState("");
    const [busy, setBusy] = useState(false);
    const returnUrl = safeReturnUrl(searchParams.get("returnUrl"));
    const notice = getNotice(searchParams.get("notice"));

    if (loggedIn && !busy) return <Navigate to={returnUrl ?? "/cms/sites"} replace />;

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setServerError("");
        const validation = getValidationErrors(mode, name, email, password, confirmPassword);
        setFieldErrors(validation);
        if (Object.keys(validation).length > 0) return;

        setBusy(true);
        try {
            if (isSignup) {
                await registerUser(name.trim(), email.trim(), password);
                logout();
                const params = new URLSearchParams({ notice: "registered" });
                if (returnUrl) params.set("returnUrl", returnUrl);
                navigate(`/login?${params.toString()}`, {
                    state: { registeredEmail: email.trim() },
                });
                return;
            }

            const session = await loginUser(email.trim(), password);
            const websites = returnUrl ? [] : await getAllWebsites(session.token);
            setSession(session.token, session.user);
            clearEditorSession();
            navigate(returnUrl ?? (websites.length > 0 ? "/cms/sites" : "/cms?new=1"), { replace: true });
        } catch (error) {
            setServerError(error instanceof Error ? error.message : "Something went wrong. Please try again.");
        } finally {
            setBusy(false);
        }
    }

    const passwordToggle = (
        <button
            type="button"
            className="auth-password-toggle"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((visible) => !visible)}
        >
            {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
        </button>
    );

    return (
        <main className="auth-shell">
            <header className="auth-topbar">
                <Link className="auth-brand" to="/"><span><WandSparkles size={19} aria-hidden="true" /></span>Sitecraft</Link>
                <Link className="auth-back-home" to="/"><ArrowLeft size={15} aria-hidden="true" /> Back to home</Link>
            </header>
            <div className="auth-content">
                <section className="auth-card" aria-labelledby="auth-heading">
                    <div className="auth-card-mark"><WandSparkles size={20} aria-hidden="true" /></div>
                    <p className="auth-eyebrow">{isSignup ? "Start creating" : "Welcome back"}</p>
                    <h1 id="auth-heading">{isSignup ? "Create your account" : "Log in to Sitecraft"}</h1>
                    <p className="auth-subheading">
                        {isSignup ? "Your next great website is closer than you think." : "Pick up right where your ideas left off."}
                    </p>
                    {notice && <p className="auth-notice" role="status">{notice}</p>}

                    <form className="auth-form" onSubmit={handleSubmit} noValidate>
                        {isSignup && (
                            <div className="auth-field">
                                <label htmlFor="auth-name">Your name</label>
                                <input id="auth-name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} aria-invalid={!!fieldErrors.name} aria-describedby={fieldErrors.name ? "auth-name-error" : undefined} />
                                {fieldErrors.name && <span className="auth-field-error" id="auth-name-error">{fieldErrors.name}</span>}
                            </div>
                        )}
                        <div className="auth-field">
                            <label htmlFor="auth-email">Email address</label>
                            <input id="auth-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={!!fieldErrors.email} aria-describedby={fieldErrors.email ? "auth-email-error" : undefined} />
                            {fieldErrors.email && <span className="auth-field-error" id="auth-email-error">{fieldErrors.email}</span>}
                        </div>
                        <div className="auth-field">
                            <label htmlFor="auth-password">Password</label>
                            <div className="auth-password-wrap">
                                <input id="auth-password" type={showPassword ? "text" : "password"} autoComplete={isSignup ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} aria-invalid={!!fieldErrors.password} aria-describedby={fieldErrors.password ? "auth-password-error" : undefined} />
                                {passwordToggle}
                            </div>
                            {fieldErrors.password && <span className="auth-field-error" id="auth-password-error">{fieldErrors.password}</span>}
                            {isSignup && <span className="auth-field-hint">At least 8 characters, with a letter and a number.</span>}
                        </div>
                        {isSignup && (
                            <div className="auth-field">
                                <label htmlFor="auth-confirm-password">Confirm password</label>
                                <div className="auth-password-wrap">
                                    <input id="auth-confirm-password" type={showPassword ? "text" : "password"} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} aria-invalid={!!fieldErrors.confirmPassword} aria-describedby={fieldErrors.confirmPassword ? "auth-confirm-error" : undefined} />
                                    {passwordToggle}
                                </div>
                                {fieldErrors.confirmPassword && <span className="auth-field-error" id="auth-confirm-error">{fieldErrors.confirmPassword}</span>}
                            </div>
                        )}
                        {serverError && <p className="auth-server-error" role="alert">{serverError}</p>}
                        <button className="auth-submit" type="submit" disabled={busy}>
                            {busy ? "Please wait..." : isSignup ? "Create account" : "Log in"}
                            {!busy && <ArrowRight size={16} aria-hidden="true" />}
                        </button>
                    </form>

                    <p className="auth-switch">
                        {isSignup ? "Already have an account?" : "New to Sitecraft?"}{" "}
                        <Link to={`${isSignup ? "/login" : "/signup"}${returnUrl ? `?returnUrl=${encodeURIComponent(returnUrl)}` : ""}`}>
                            {isSignup ? "Log in" : "Create an account"}
                        </Link>
                    </p>
                </section>
                <p className="auth-footer-note">Make something worth sharing.</p>
            </div>
        </main>
    );
}
