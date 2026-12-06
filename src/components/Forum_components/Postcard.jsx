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

    return(
        <div className={preview ? 'Border Clickable' : 'Border'}>
            <div className="Textbox">
                {author && <span className="Author">Posted by {author}</span>}
                <h3>
                    {preview
                        ? <Link to={`/post/${id}`} className="Postlink">{title}</Link>
                        : title}
                </h3>
                <p className={preview ? 'Preview': undefined}>{text}</p>
            </div>
            <div className='Uibar'>
                <button className={liked ? 'Likebtn Liked' : 'Likebtn'} onClick={toggleLike}>
                    {liked ? 'Liked' : 'Like'} · {count}
                </button>
                <button className='Commentbtn' onClick={openComments}>Comment</button>
                {canDelete && <DeleteButton label="Delete post" onConfirm={deletePost} />}
            </div>
        </div>
    )
}

export default PostCard