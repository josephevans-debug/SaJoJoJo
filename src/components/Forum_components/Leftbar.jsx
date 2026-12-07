import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';

function Leftbar({ user, open = false, onClose }) {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const community = searchParams.get('community');
    const onNewest = searchParams.get('sort') === 'new';
    const { pathname, key } = useLocation();
    const onFeed = pathname === '/';
    const closeRef = useRef(null);
    const [communities, setCommunities] = useState([]);

    useEffect(() => {
        fetch('/api/communities')
            .then((res) => (res.ok ? res.json() : []))
            .then(setCommunities);
    }, []);

    useEffect(() => {
        onClose?.();
    }, [key, onClose]);

    useEffect(() => {
        if (open) closeRef.current?.focus();
    }, [open]);

    function createCommunity() {
        if (user) {
            navigate('/create-community');
        } else {
            navigate('/login', { state: { from: '/create-community' } });
        }
    }

    return (
        <nav id="sections-nav" className={open ? 'Leftbar Open' : 'Leftbar'} aria-label="Sections">
            <button className="Closenav" ref={closeRef} onClick={onClose} aria-label="Close menu">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                </svg>
            </button>
            <Link to="/" aria-current={onFeed && !community && !onNewest ? 'page' : undefined}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 17l5-5 4 4 7-8" />
                </svg>
                Popular
            </Link>
            <Link to="/?sort=new" aria-current={!community && onNewest ? 'page' : undefined}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="12" r="8" />
                    <path d="M12 8v4l3 2" />
                </svg>
                Newest
            </Link>
            <p className="Sidelabel">Communities</p>
            <button onClick={createCommunity}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" />
                </svg>
                Create community
            </button>
            {communities.map((c) => (
                <Link
                    key={c.id}
                    to={`/?community=${encodeURIComponent(c.name)}`}
                    aria-current={c.name === community ? 'page' : undefined}
                >
                    c/{c.name}
                </Link>
            ))}
        </nav>
    );
}

export default Leftbar;
