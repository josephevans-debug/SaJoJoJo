import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

function Search() {
    const [searchParams] = useSearchParams();
    const [term, setTerm] = useState(searchParams.get('q') || '');
    const navigate = useNavigate();

    function handleSubmit(e) {
        e.preventDefault();             
        const q = term.trim();
        navigate(q ? `/?q=${encodeURIComponent(q)}` : '/');
    }
    return (
        <form className="Searchform" onSubmit={handleSubmit}>
            <input
                className="Searchbar"
                type="search"
                placeholder="Search"
                value={term}
                onChange={e => setTerm(e.target.value)}
            />
        </form>
    );
}

export default Search;