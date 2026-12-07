import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

function Search() {
    const [searchParams] = useSearchParams();
    const [term, setTerm] = useState(searchParams.get('q') || '');
    const navigate = useNavigate();
    const { key, pathname } = useLocation();
    const timer = useRef();

    useEffect(() => {
        clearTimeout(timer.current);
        const q = searchParams.get('q') || '';
        setTerm(current => (current.trim() === q ? current : q));
    }, [key, searchParams]);

    function search(value) {
        clearTimeout(timer.current);
        const q = value.trim();
        navigate(q ? `/?q=${encodeURIComponent(q)}` : '/', { replace: pathname === '/' });
    }

    function handleChange(e) {
        const value = e.target.value;
        setTerm(value);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => search(value), 300);
    }

    function handleSubmit(e) {
        e.preventDefault();
        search(term);
    }

    return (
        <form className="Searchform" role="search" onSubmit={handleSubmit}>
            <svg className="Searchicon" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-4-4" />
            </svg>
            <input
                className="Searchbar"
                type="search"
                placeholder="Search"
                aria-label="Search posts"
                value={term}
                onChange={handleChange}
            />
        </form>
    );
}

export default Search;