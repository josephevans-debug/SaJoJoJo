import './Css/Header.css'
import Search from './Search'
import { Link } from 'react-router-dom';

function Header() {
    return(
        <header className="Header">
            <div className="Headerleft">
                <Link to="/" className="Homebtn">Home</Link>
            </div>
            <Search />
            <div className="Headerright">
                <button className="Createbtn">Create Post</button>
                <button className="Profilebtn" aria-label="Profile"></button>
            </div>
        </header>
    )
}

export default Header
