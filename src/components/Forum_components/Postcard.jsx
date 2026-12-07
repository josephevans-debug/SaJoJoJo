import { useNavigate, Link } from 'react-router-dom';
import './Css/Postcard.css';
import { useState } from 'react'
import DeleteButton from './DeleteButton.jsx';

function PostCard({ id, title, text, author, preview = false, likeCount = 0, likedByMe= false, canDelete = false, onDeleted }) {
    const navigate = useNavigate();
    const [liked, setLiked] = useState(likedByMe);
    const [count, setCount] = useState(likeCount);

    function openComments() {
        navigate(`/post/${id}`, { state: { focusComment: true }, replace: !preview });
    }

    async function toggleLike() {
        const res = await fetch(`/api/posts/${id}/like`, { method: 'POST' });
        if (res.status === 401) {
            navigate('/login');
            return;
        }
        const data = await res.json();
        setLiked(data.liked);
        setCount(data.likeCount);
    }

    async function deletePost() {
        const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
        if (!res.ok) {
            const data = await res.json().catch(() => ({}));
            throw new Error(data.error || 'Could not delete post');
        }
        onDeleted(id);
    }

    const Title = preview ? 'h2' : 'h1'

    return(
        <div className={preview ? 'Border Clickable' : 'Border'}>
            <div className="Textbox">
                {author && <span className="Author">Posted by {author}</span>}
                <Title>
                    {preview
                        ? <Link to={`/post/${id}`} className="Postlink">{title}</Link>
                        : title}
                </Title>
                <p className={preview ? 'Preview': undefined}>{text}</p>
            </div>
            <div className='Uibar'>
                <button
                    className={liked ? 'Likebtn Liked' : 'Likebtn'}
                    onClick={toggleLike}
                    aria-pressed={liked}
                    aria-label={`${liked ? 'Unlike' : 'Like'} (${count} likes)`}
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
                    </svg>
                    {count}
                </button>
                <button className='Commentbtn' onClick={openComments}>Comment</button>
                {canDelete && <DeleteButton label="Delete post" onConfirm={deletePost} />}
            </div>
        </div>
    )
}

export default PostCard