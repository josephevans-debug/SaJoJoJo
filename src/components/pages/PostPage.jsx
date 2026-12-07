import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PostCard from '../Forum_components/Postcard.jsx';
import Comments from '../Forum_components/Comments.jsx';

function PostPage({ user, onLoggedOut }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const [post, setPost] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        async function loadPost() {
            try {
                const res = await fetch(`/api/posts/${id}`);
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Could not load post');
                setPost(data);
            } catch (err) {
                setError(err.message);
            }
        }
        loadPost();
    }, [id]);

    if (error) return <p className="Status Statuserror">{error}</p>;
    if (!post) return <p className="Status">Loading...</p>;

    return (
        <>
            <PostCard id={post.id} title={post.title} text={post.body} author={post.author?.username}
            likeCount={post.likeCount} likedByMe={!!post.likedByMe}
            canDelete={!!user && user.id === post.userId}
            onDeleted={() => navigate('/')} />
            <Comments key={post.id} postId={post.id} user={user} onLoggedOut={onLoggedOut} />
        </>
    );
}

export default PostPage;