import { useEffect, useState } from 'react';
import PostCard from './Postcard.jsx';
import './Css/Homefeed.css'

function Homefeed() {
    const [posts, setPosts] = useState([]);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadPosts() {
            setLoading(true);
            try {
                const res = await fetch(`/api/posts?page=${page}`);
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Could not load posts');
                setPosts(prev => [
                    ...prev,
                    ...data.posts.filter(p => !prev.some(old => old.id === p.id)),
                ]);
                setHasMore(data.hasMore);
            } catch (err) {
                setError(err.message);
            }
            setLoading(false);
        }
        loadPosts();
    }, [page]);

    if (error) return <p>{error}</p>;

    return (
        <div>
            {posts.map(p => (
                <PostCard key={p.id} id={p.id} title={p.title} text={p.body} preview />
            ))}
            {hasMore && (
                <button
                    className="Loadmore"
                    disabled={loading}
                    onClick={() => setPage(page + 1)}
                >
                    {loading ? 'Loading...' : 'Load more'}
                </button>
            )}
        </div>
    );
}

export default Homefeed