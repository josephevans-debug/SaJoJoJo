import { useEffect, useState } from 'react';
import PostCard from './Postcard.jsx';
import './Css/Homefeed.css'
import { useSearchParams } from 'react-router-dom';

function Homefeed() {
    const [posts, setPosts] = useState([]);   
    const [error, setError] = useState('');
    const [searchParams] = useSearchParams();
    const q = searchParams.get('q') || '';

    useEffect(() => {                          
        async function loadPosts() {
            try {
                const url = q ? `/api/search?q=${encodeURIComponent(q)}` : '/api/posts';
                const res = await fetch(url);
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Could not load posts');
                setPosts(data);               
            } catch (err) {
                setError(err.message);
            }
        }
        loadPosts();
    }, [q]);

    if (error) return <p>{error}</p>;
    if (q && posts.length === 0) return <p> No posts match "{q}</p>

    return (
        <div>
            {posts.map(p => (
                <PostCard key={p.id} id={p.id} title={p.title} text={p.body} preview />
            ))}
        </div>
    );
}

export default Homefeed