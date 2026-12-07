import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import DeleteButton from './DeleteButton.jsx';
import './Css/Comments.css';

function CommentForm({ postId, parentId = null, placeholder, label, onPosted, onExpired }) {
    const draftKey = `comment-draft-${postId}-${parentId ?? 'top'}`;
    const [text, setText] = useState(() => sessionStorage.getItem(draftKey) ?? '');
    const [error, setError] = useState('');
    const [sending, setSending] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setSending(true);
        try {
            const res = await fetch(`/api/posts/${postId}/comments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ body: text, parentId }),
            });
            if (res.status === 401) {
                sessionStorage.setItem(draftKey, text);
                await onExpired(parentId);
                return;
            }
            const json = await res.json();
            if (!res.ok) throw new Error(json.error || 'Could not post comment');
            sessionStorage.removeItem(draftKey);
            setText('');
            setError('');
            await onPosted();
        } catch (err) {
            setError(err.message);
        } finally {
            setSending(false);
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            {error && <p>{error}</p>}
            <textarea
                value={text}
                maxLength={1000}
                placeholder={placeholder}
                onChange={e => setText(e.target.value)}
            />
            <button disabled={sending || !text.trim()}>{label}</button>
        </form>
    );
}

function Comment({ comment, canDelete = false, confirmLabel, onDelete }) {
    return (
        <>
            <strong>{comment.author?.username}</strong>
            <p>{comment.body}</p>
            {canDelete && (
                <DeleteButton
                    label="Delete"
                    confirmLabel={confirmLabel}
                    onConfirm={() => onDelete(comment.id)}
                />
            )}
        </>
    );
}

function countSentence(count) {
    if (typeof count !== 'number') return '';
    if (count === 0) return 'There are no comments on this post yet.';
    if (count === 1) return 'There is 1 comment on this post.';
    return `There are ${count} comments on this post.`;
}

function lockedMessage(count) {
    if (count === 0) return countSentence(count);
    return `${countSentence(count)} Comment to see what others have said.`.trim();
}

function loggedOutMessage(count) {
    const invite = count === 0
        ? 'Log in to be the first to comment.'
        : 'Log in and comment to see what others have said.';
    return `${countSentence(count)} ${invite}`.trim();
}

function Comments({ postId, user, onLoggedOut }) {
    const replyKey = `comment-reply-${postId}`;
    const [data, setData] = useState(null);
    const [loggedOut, setLoggedOut] = useState(null);
    const [error, setError] = useState('');
    const [replyingTo, setReplyingTo] = useState(() => Number(sessionStorage.getItem(replyKey)) || null);
    const [expired, setExpired] = useState(false);
    const { key, state } = useLocation();
    const sectionRef = useRef(null);

    const load = useCallback(async () => {
        try {
            const res = await fetch(`/api/posts/${postId}/comments`);
            if (res.status === 401) {
                onLoggedOut(null);
                const countRes = await fetch(`/api/posts/${postId}/comments/count`);
                const countJson = await countRes.json();
                if (!countRes.ok) throw new Error(countJson.error || 'Could not load comments');
                setData(null);
                setLoggedOut(countJson);
                setError('');
                return;
            }
            const json = await res.json();
            if (!res.ok) throw new Error(json.error || 'Could not load comments');
            setData(json);
            setLoggedOut(null);
            setError('');
        } catch (err) {
            setError(err.message);
        }
    }, [postId, onLoggedOut]);

    useEffect(() => {
        load();
    }, [load]);

    const ready = Boolean(data || loggedOut);

    useEffect(() => {
        if (!state?.focusComment || !ready) return;
        const target = sectionRef.current.querySelector('textarea, a');
        target?.focus();
        target?.scrollIntoView({ block: 'center' });
    }, [key, state, ready]);

    async function handleExpired(parentId) {
        if (parentId !== null) sessionStorage.setItem(replyKey, parentId);
        setExpired(true);
        await load();
    }

    function toggleReply(id) {
        sessionStorage.removeItem(replyKey);
        setReplyingTo(replyingTo === id ? null : id);
    }

    async function handleDelete(id) {
        const res = await fetch(`/api/comments/${id}`, { method: 'DELETE' });
        if (res.status !== 401 && !res.ok) {
            const json = await res.json().catch(() => ({}));
            throw new Error(json.error || 'Could not delete comment');
        }
        setReplyingTo(current => (current === id ? null : current));
        await load();
    }

    async function handleReplied() {
        sessionStorage.removeItem(replyKey);
        setReplyingTo(null);
        await load();
    }

    const comments = data?.comments ?? [];

    return (
        <div className="Comments" ref={sectionRef}>
            {error && <p>{error}</p>}
            {loggedOut && (
                <div className="Locked">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M8 11V8a4 4 0 0 1 8 0v3M6 11h12v9H6z" />
                    </svg>
                    <p>
                        {expired
                            ? 'Your login expired. Log in again to post. What you typed is saved.'
                            : loggedOutMessage(loggedOut.count)}
                    </p>
                    <Link to="/login" state={{ from: `/post/${postId}` }} className="Commentlogin">
                        Log in
                    </Link>
                </div>
            )}
            {data && (
                <CommentForm
                    postId={postId}
                    placeholder="Write a comment"
                    label="Post comment"
                    onPosted={load}
                    onExpired={handleExpired}
                />
            )}
            {data && !data.hasCommented && (
                <div className="Locked">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M8 11V8a4 4 0 0 1 8 0v3M6 11h12v9H6z" />
                    </svg>
                    <p>{lockedMessage(data.count)}</p>
                </div>
            )}
            {comments.filter(c => !c.parentId).map(c => (
                <div key={c.id} className="Comment">
                    <Comment
                        comment={c}
                        canDelete={!!user && user.id === c.userId}
                        confirmLabel={comments.some(r => r.parentId === c.id) ? 'Delete with replies' : 'Confirm delete'}
                        onDelete={handleDelete}
                    />
                    <button onClick={() => toggleReply(c.id)}>
                        {replyingTo === c.id ? 'Cancel' : 'Reply'}
                    </button>
                    <div className="Replies">
                        {comments.filter(r => r.parentId === c.id).map(r => (
                            <div key={r.id}>
                                <Comment
                                    comment={r}
                                    canDelete={!!user && user.id === r.userId}
                                    onDelete={handleDelete}
                                />
                            </div>
                        ))}
                        {replyingTo === c.id && (
                            <CommentForm
                                postId={postId}
                                parentId={c.id}
                                placeholder="Write a reply"
                                label="Post reply"
                                onPosted={handleReplied}
                                onExpired={handleExpired}
                            />
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}

export default Comments;
