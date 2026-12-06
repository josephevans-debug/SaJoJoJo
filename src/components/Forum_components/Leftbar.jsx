import { Link } from 'react-router-dom';

function Leftbar() {
    return (
        <nav className="Leftbar" aria-label="Sections">
            <ul>
                <li><Link to="/">Home</Link></li>
                <li><Link to="/?sort=new">Newest</Link></li>
            </ul>
        </nav>
    );
}

export default Leftbar;
