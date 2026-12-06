import { useEffect, useState, useCallback } from "react";
import CommentForm from "./CommentForm.jsx";

const FAKE_API = true;

const FAKE_COMMENTS = [
    { id: 101, body: "I totally agree with this.", author: { username: "Test_Saj_01" } },
    { id: 102, body: "Counterpoint: it depends.", author: { username: "Test_Saj_02" } },
];

async function loadComments(postId) {
    const res = await fetch(`/api/posts/${postId}/comments`);

    let data = null;
    try {
        data = await res.json();
    } catch {
    }

    if (!res.ok) {
        throw new Error(data?.error || `Could not load comments (status ${res.status})`);
    }
    return data;
}

function CommentSection({ postId }) {
    const [state, setState] = useState(null);
    const [error, setError] = useState("");
    const [fakeMine, setFakeMine] = useState([]);

    const refresh = useCallback(async () => {
        try {
            if (FAKE_API) {
                const unlocked = fakeMine.length > 0;
                setState({
                    unlocked,
                    count: FAKE_COMMENTS.length + fakeMine.length,
                    comments: unlocked ? [...FAKE_COMMENTS, ...fakeMine] : [],
                });
                return;
            }
            setState(await loadComments(postId));
        } catch (err) {
            setError(err.message);
        }
    }, [postId, fakeMine]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    function handleCommented(created) {
        if (FAKE_API) {
            setFakeMine((mine) => [...mine, created]);
        } else {
            refresh();
        }
    }

    return (
        <section>
            {error && <p role="alert">{error}</p>}
            {!state && !error && <p>Loading comments...</p>}

            {state?.unlocked && (
                <div>
                    <h4>Comments ({state.count})</h4>
                    {state.comments.map((c) => (
                        <div key={c.id}>
                            <strong>{c.author?.username}</strong>
                            <p>{c.body}</p>
                        </div>
                    ))}
                </div>
            )}

            {state && !state.unlocked && (
                <p>
                    {state.count > 0
                        ? `${state.count} comments. Share your own to see them.`
                        : "No comments yet. Be the first."}
                </p>
            )}

            <CommentForm postId={postId} onCommented={handleCommented} />
        </section>
    );
}

export default CommentSection;