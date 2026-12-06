import { useEffect, useState } from 'react';
import PostCard from './Postcard.jsx';
import './Css/Homefeed.css'
import { useSearchParams } from 'react-router-dom';

function Homefeed({ user }) {
    const [searchParams] = useSearchParams();
    const q = searchParams.get('q') || '';
    return <Feed key={q} q={q} user={user} />;
}

function Feed({ q, user }) {
    const [posts, setPosts] = useState([]);
    const [error, setError] = useState('');
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadPosts() {
            setLoading(true);
            try {
                const url = q
                    ? `/api/search?q=${encodeURIComponent(q)}&page=${page}`
                    : `/api/posts?page=${page}`;
                const res = await fetch(url);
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
    }, [q, page]);

    if (error) return <p>{error}</p>;
    if (q && !loading && posts.length === 0) return <p className="Nomatch">No posts match "{q}"</p>;

    return (
        <div>
            {posts.map(p => (
                <PostCard key={p.id} id={p.id} title={p.title} text={p.body} author={p.author?.username}
                likeCount={p.likeCount} likedByMe={!!p.likedByMe}
                canDelete={!!user && user.id === p.userId}
                onDeleted={(id) => setPosts(prev => prev.filter(post => post.id !== id))}
                preview/>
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