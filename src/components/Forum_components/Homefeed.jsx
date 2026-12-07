import { useEffect, useState } from 'react';
import PostCard from './Postcard.jsx';
import './Css/Homefeed.css'
import { useSearchParams } from 'react-router-dom';

function Homefeed({ user }) {
    const [searchParams] = useSearchParams();
    const q = searchParams.get('q') || '';
    const sort = searchParams.get('sort') === 'new' ? 'new' : 'top';
    const community = searchParams.get('community') || '';

    let title = 'Popular';
    if (q) title = `Results for "${q}"`;
    else if (community) title = `c/${community}`;
    else if (sort === 'new') title = 'Newest';

    return (
        <>
            <div className="Feedtop">
                <h1 className="Feedtitle">{title}</h1>
            </div>
            <Feed key={`${q}-${sort}-${community}`} q={q} sort={sort} community={community} user={user} />
        </>
    );
}

function Feed({ q, user, sort, community }) {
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
                    ? `/api/search?q=${encodeURIComponent(q)}&page=${page}&sort=${sort}`
                    : `/api/posts?page=${page}&sort=${sort}&community=${encodeURIComponent(community)}`;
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
    }, [q, page, sort, community]);

    if (error) return <p className="Status Statuserror">{error}</p>;
    if (q && !loading && posts.length === 0) return <p className="Nomatch">No posts match "{q}"</p>;
    if (community && !loading && posts.length === 0) return <p className="Nomatch">No posts in c/{community} yet</p>;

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