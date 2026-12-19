import { useNavigate } from "react-router-dom";
import { useCmsUser } from "./useCmsUser";
import { useCmsAuthStore } from "./cmsAuthStore";

export default function CmsAuthBar() {
    const navigate = useNavigate();
    const { loggedIn, displayName } = useCmsUser();
    const logout = useCmsAuthStore((s) => s.logout);

    if (loggedIn) {
        return (
            <div className="cms-user" title={displayName}>
                <span className="cms-user-avatar">{displayName.charAt(0).toUpperCase()}</span>
                <span className="cms-user-name">{displayName}</span>
                <button
                    className="btn btn-secondary"
                    onClick={() => { logout(); navigate("/login?notice=logged-out", { replace: true }); }}
                >
                    Logout
                </button>
            </div>
        );
    }

    return null;
}