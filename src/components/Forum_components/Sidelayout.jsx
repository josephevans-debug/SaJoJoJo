import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Leftbar from './Leftbar.jsx';
import Rightbar from './Rightbar.jsx';
import './Css/Homefeed.css';

function Sidelayout({ user, navOpen, onCloseNav }) {
    useEffect(() => {
        if (!navOpen) return;
        const closeOnEscape = (e) => {
            if (e.key === 'Escape') onCloseNav();
        };
        document.addEventListener('keydown', closeOnEscape);
        return () => document.removeEventListener('keydown', closeOnEscape);
    }, [navOpen, onCloseNav]);

    return (
        <div className="Feedlayout">
            {navOpen && <div className="Navbackdrop" onClick={onCloseNav} />}
            <Leftbar user={user} open={navOpen} onClose={onCloseNav} />
            <div className="Feedpage">
                <Outlet />
            </div>
            <Rightbar user={user} />
        </div>
    );
}

export default Sidelayout;
