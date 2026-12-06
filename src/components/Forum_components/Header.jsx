import { useNavigate } from 'react-router-dom'
import './Css/Header.css'
import axios from 'axios'

function Header({ user, onLogout }) {
    const navigate = useNavigate();

    const handleLogout = async () => {
        await axios.post("/api/logout")
        onLogout()
    }

    return(
        <header className="Header">
            <div className="Headerleft">
                <button className="Homebtn">Home</button>
            </div>
            <input
                className="Searchbar"
                type="search"
                placeholder="Search"
            />
            <div className="Headerright">
                {user && (
                    <>
                        <span className="Username">{user.username}</span>
                        <button className="Createbtn" onClick={handleLogout}>Log out</button>
                    </>
                )}
                <button className="Createbtn" onClick={() => navigate('/create')}>Create Post</button>
                <button className="Profilebtn" aria-label="Profile"></button>
            </div>
        </header>
    )
}

export default Header
