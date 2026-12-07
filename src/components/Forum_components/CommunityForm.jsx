import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Css/PostForm.css";

function CommunityForm() {
    const navigate = useNavigate();
    const [name, setName] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        if (submitting) return;
        if (!name.trim()) {
            setError("Community name is required.");
            return;
        }
        setSubmitting(true);
        setError("");
        try {
            const res = await fetch("/api/communities", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: name.trim() }),
            });
            if (res.status === 401) {
                navigate("/login", { state: { from: "/create-community" } });
                return;
            }
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || "Could not create community");
            navigate("/create");
        } catch (err) {
            setError(err.message);
            setSubmitting(false);
        }
    }

    return (
        <form className="PostForm" onSubmit={handleSubmit} noValidate>
            <h1>Create a community</h1>
            <label htmlFor="name">Community name</label>
            <input
                id="name"
                type="text"
                maxLength={50}
                value={name}
                onChange={(e) => setName(e.target.value)}
            />
            {error && <p role="alert">{error}</p>}
            <button type="submit" disabled={submitting}>
                {submitting ? "Creating..." : "Create community"}
            </button>
        </form>
    );
}

export default CommunityForm;
