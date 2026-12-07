import { Outlet } from 'react-router-dom';
import Leftbar from './Leftbar.jsx';
import Rightbar from './Rightbar.jsx';
import './Css/Homefeed.css';

function Sidelayout({ user }) {
    return (
        <div className="Feedlayout">
            <Leftbar user={user} />
            <div className="Feedpage">
                <Outlet />
            </div>
            <Rightbar user={user} />
        </div>
    );
}

export default Sidelayout;
