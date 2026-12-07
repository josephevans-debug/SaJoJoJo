import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Css/PostForm.css";

const MAX_TITLE = 100;
const MAX_BODY = 5000;
const MAX_COMMUNITY = 50;

const FAKE_API = null;

async function createPost(post) {
    if (FAKE_API) {
        await new Promise((r) => setTimeout(r, 800));
        if (FAKE_API === "error") throw new Error("Fake server error");
        if (FAKE_API === "unauthorized") {
            const err = new Error("Please log in");
            err.status = 401;
            throw err;
        }
        return { id: 1, ...post };
    }

    const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(post),
    });

    let data = null;
    try {
        data = await res.json();
    } catch {
    }

    if (!res.ok) {
        const err = new Error(data?.error || `Could not create post (status ${res.status})`);
        err.status = res.status;
        throw err;
    }
    return data;
}

function PostForm() {
    const navigate = useNavigate();
    const [title, setTitle] = useState("");
    const [body, setBody] = useState("");
    const [community, setCommunity] = useState("");
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");
    const [communities, setCommunities] = useState([]);

    useEffect(() => {
        fetch("/api/communities")
            .then((res) => (res.ok ? res.json() : []))
            .then(setCommunities);
    }, []);

    function validate() {
        const newErrors = {};

        if (!title.trim()) {
            newErrors.title = "Title is required.";
        } else if (title.trim().length > MAX_TITLE) {
            newErrors.title = `Title must be ${MAX_TITLE} characters or fewer.`;
        }

        if (!body.trim()) {
            newErrors.body = "Body is required.";
        } else if (body.trim().length > MAX_BODY) {
            newErrors.body = `Body must be ${MAX_BODY} characters or fewer.`;
        }

        if (!community.trim()) {
            newErrors.community = "Community is required.";
        } else if (community.trim().length > MAX_COMMUNITY) {
            newErrors.community = `Community must be ${MAX_COMMUNITY} characters or fewer.`;
        }

        return newErrors;
    }

    async function handleSubmit(e) {
        e.preventDefault();
        if (submitting) return;

        const newErrors = validate();
        setErrors(newErrors);
        setSubmitError("");
        if (Object.keys(newErrors).length > 0) return;

        setSubmitting(true);
        try {
            const created = await createPost({
                title: title.trim(),
                body: body.trim(),
                community: community.trim(),
            });
            navigate(`/post/${created.id}`);
        } catch (err) {
            if (err.status === 401) {
                navigate("/login", { state: { from: "/create" } });
                return;
            }
            setSubmitError(err.message);
            setSubmitting(false);
        }
    }

    return (
        <form className="PostForm" onSubmit={handleSubmit} noValidate>
            <h1>Create a post</h1>
            <label htmlFor="community">Community</label>
            <select
                id="community"
                value={community}
                onChange={(e) => setCommunity(e.target.value)}
            >
                <option value="">Pick a community</option>
                {communities.map((c) => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                ))}
            </select>
            {errors.community && <p role="alert">{errors.community}</p>}

            <label htmlFor="title">Title</label>
            <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
            />
            {errors.title && <p role="alert">{errors.title}</p>}

            <label htmlFor="body">Body</label>
            <textarea
                id="body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
            />
            {errors.body && <p role="alert">{errors.body}</p>}

            {submitError && <p role="alert">{submitError}</p>}

            <button type="submit" disabled={submitting}>
                {submitting ? "Posting..." : "Post"}
            </button>
        </form>
    );
}

export default PostForm;