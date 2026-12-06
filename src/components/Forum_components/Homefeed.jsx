import { useEffect, useState } from 'react';
import PostCard from './Postcard.jsx';
import './Css/Homefeed.css'
import { useSearchParams } from 'react-router-dom';
import Leftbar from './Leftbar.jsx';
import Rightbar from './Rightbar.jsx';

function Homefeed({ user }) {
    const [searchParams, setSearchParams] = useSearchParams();
    const q = searchParams.get('q') || '';
    const sort = searchParams.get('sort') === 'new' ? 'new' : 'top';

    function changeSort(newSort) {
        const params = new URLSearchParams(searchParams); 
         if (newSort === 'new') {
             params.set('sort', 'new');
         } else {
             params.delete('sort'); 
         }
        setSearchParams(params);
    }

    return (
        <div className="Feedlayout">
            <Leftbar user={user} />
            <div className="Feedpage">
                <div className="Feedtop">
                    <h1 className="Feedtitle">{q ? `Results for "${q}"` : 'Home'}</h1>
                    <div className="Sortbar">
                        <button
                            className={sort === 'top' ? 'Sortbtn Active' : 'Sortbtn'}
                            aria-pressed={sort === 'top'}
                            onClick={() => changeSort('top')}
                        >
                            Popular
                        </button>
                        <button
                            className={sort === 'new' ? 'Sortbtn Active' : 'Sortbtn'}
                            aria-pressed={sort === 'new'}
                            onClick={() => changeSort('new')}
                        >
                            Newest
                        </button>
                    </div>
                </div>
                <Feed key={`${q}-${sort}`} q={q} sort={sort} user={user} />
            </div>
            <Rightbar user={user} />
        </div>
    );
}

function Feed({ q, user, sort }) {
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
                    : `/api/posts?page=${page}&sort=${sort}`;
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
    }, [q, page, sort]);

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