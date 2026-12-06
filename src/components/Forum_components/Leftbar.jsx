import { Link, useNavigate } from 'react-router-dom';

function Leftbar({ user }) {
    const navigate = useNavigate();

    function createCommunity() {
        if (user) {
            navigate('/create-community');
        } else {
            navigate('/login', { state: { from: '/create-community' } });
        }
    }

    return (
        <nav className="Leftbar" aria-label="Sections">
            <ul>
                <li><Link to="/">Home</Link></li>
                <li><Link to="/?sort=new">Newest</Link></li>
            </ul>
            <button onClick={createCommunity}>Create community</button>
        </nav>
    );
}

export default Leftbar;
