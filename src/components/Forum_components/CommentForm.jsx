import { useState } from "react";
import { useNavigate } from "react-router-dom";

const MAX_COMMENT = 1000;

const FAKE_API = "success";

async function createComment(postId, body) {
    if (FAKE_API) {
        await new Promise((r) => setTimeout(r, 800));
        if (FAKE_API === "error") throw new Error("Fake server error");
        if (FAKE_API === "unauthorized") {
            const err = new Error("Please log in");
            err.status = 401;
            throw err;
        }
        return { id: Date.now(), body, author: { username: "you" } };
    }

    const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
    });

    let data = null;
    try {
        data = await res.json();
    } catch {
        // proxy errors and crashes aren't JSON
    }

    if (!res.ok) {
        const err = new Error(data?.error || `Could not post comment (status ${res.status})`);
        err.status = res.status;
        throw err;
    }
    return data;
}

function CommentForm({ postId, onCommented }) {
    const navigate = useNavigate();
    const [text, setText] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        if (submitting) return;

        const trimmed = text.trim();
        if (!trimmed) {
            setError("Comment can't be empty.");
            return;
        }
        if (trimmed.length > MAX_COMMENT) {
            setError(`Comment must be ${MAX_COMMENT} characters or fewer.`);
            return;
        }

        setError("");
        setSubmitting(true);
        try {
            const created = await createComment(postId, trimmed);
            setText("");
            if (onCommented) onCommented(created);
        } catch (err) {
            if (err.status === 401) {
                navigate("/login");
                return;
            }
            setError(err.message);
        }
        setSubmitting(false);
    }

    return (
        <form onSubmit={handleSubmit} noValidate>
            <label htmlFor="comment">Add a comment</label>
            <textarea
                id="comment"
                value={text}
                onChange={(e) => setText(e.target.value)}
            />
            {error && <p role="alert">{error}</p>}
            <button type="submit" disabled={submitting}>
                {submitting ? "Posting..." : "Comment"}
            </button>
        </form>
    );
}

export default CommentForm;