import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { clearEditorSession } from "../utils/editorSession";
import { loginUser, registerUser } from "./cmsAuthApi";
import { useCmsAuthStore } from "./cmsAuthStore";

export default function CmsAuthPage({ mode }: { mode: "login" | "register" }) {
    const navigate = useNavigate();
    const setSession = useCmsAuthStore((s) => s.setSession);
    const isRegister = mode === "register";

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError("");
        setBusy(true);
        try {
            const res = isRegister
                ? await registerUser(name, email, password)
                : await loginUser(email, password);
            setSession(res.token, res.user);
            clearEditorSession();
            navigate("/cms");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="cms-auth-page">
            <form className="cms-auth-card" onSubmit={handleSubmit}>
                <h2>{isRegister ? "Create your account" : "Login"}</h2>

                {isRegister && (
                    <input placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
                )}
                <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                <input type="password" placeholder="Password (min 8 characters)" value={password}
                    onChange={(e) => setPassword(e.target.value)} required />

                {error && <p className="cms-auth-error">{error}</p>}

                <button className="btn btn-primary" type="submit" disabled={busy}>
                    {busy ? "Please wait…" : isRegister ? "Register" : "Login"}
                </button>

                <p className="cms-auth-switch">
                    {isRegister
                        ? <>Already have an account? <Link to="/cms/login">Login</Link></>
                        : <>Not registered yet? <Link to="/cms/register">Create an account</Link></>}
                </p>
                <p className="cms-auth-switch"><Link to="/cms">← Back to the builder</Link></p>
            </form>
        </div>
    );
}