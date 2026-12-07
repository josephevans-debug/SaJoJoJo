import './Css/Header.css'
import { useEffect, useRef, useState } from 'react'
import Search from './Search'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'

function Header({ user, onLogout, navOpen, onToggleNav }) {
    const navigate = useNavigate()
    const { pathname, search, state, key } = useLocation()
    const hasSections = pathname === '/' || pathname.startsWith('/post/')
    const from = ['/login', '/register'].includes(pathname) ? state?.from : pathname + search

    const [menuOpen, setMenuOpen] = useState(false)
    const menuRef = useRef(null)

    useEffect(() => {
        setMenuOpen(false)
    }, [key])

    useEffect(() => {
        if (!menuOpen) return
        const closeOutside = (e) => {
            if (!menuRef.current?.contains(e.target)) setMenuOpen(false)
        }
        const closeOnEscape = (e) => {
            if (e.key === 'Escape') {
                setMenuOpen(false)
                menuRef.current?.querySelector('.Profilebtn')?.focus()
            }
        }
        document.addEventListener('mousedown', closeOutside)
        document.addEventListener('keydown', closeOnEscape)
        return () => {
            document.removeEventListener('mousedown', closeOutside)
            document.removeEventListener('keydown', closeOnEscape)
        }
    }, [menuOpen])

    const handleLogout = async () => {
        await axios.post("/api/logout")
        setMenuOpen(false)
        onLogout()
        navigate("/")
    }

    return(
        <header className="Header">
            <div className="Headerleft">
                <Link to="/" className="Homebtn">
                    <svg className="Icon" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />
                    </svg>
                    Home
                </Link>
            </div>
            {hasSections && (
                <button
                    className="Menubtn"
                    aria-label="Open sections menu"
                    aria-expanded={navOpen}
                    aria-controls="sections-nav"
                    onClick={onToggleNav}
                >
                    <svg className="Icon" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M4 7h16M4 12h16M4 17h16" />
                    </svg>
                </button>
            )}
            <Search />
            <div className="Headerright">
                {!user && <Link to="/login" state={{ from }} className="Loginbtn">Log in</Link>}
                <button
                    className="Createbtn"
                    onClick={() => user ? navigate('/create') : navigate('/login', { state: { from: '/create' } })}
                >
                    <svg className="Icon" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 5v14M5 12h14" />
                    </svg>
                    Create Post
                </button>
                {user && (
                    <div className="Profile" ref={menuRef}>
                        <button
                            className="Profilebtn"
                            aria-label="Profile"
                            aria-expanded={menuOpen}
                            aria-haspopup="true"
                            aria-controls="profile-menu"
                            onClick={() => setMenuOpen(!menuOpen)}
                        >
                            {user.username.charAt(0).toUpperCase()}
                        </button>
                        {menuOpen && (
                            <div className="Profilemenu" id="profile-menu">
                                <span className="Username">{user.username}</span>
                                <button onClick={handleLogout}>Log out</button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </header>
    )
}

export default Header
