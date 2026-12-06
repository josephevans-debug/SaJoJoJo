import { Link } from 'react-router-dom';

function Rightbar({ user }) {
    return (
        <aside className="Rightbar">
            <section>
                <h2>How it works</h2>
                <p>Comments on a post stay hidden until you add your own. Say what you think first, then see what everyone else said.</p>
                <ol>
                    <li>Read a post</li>
                    <li>Write your take</li>
                    <li>Unlock the comments</li>
                </ol>
            </section>
            {!user && (
                <section>
                    <h2>Not logged in?</h2>
                    <p>You can read posts, but you need an account to post, like or comment.</p>
                    <Link to="/login">Log in or sign up</Link>
                </section>
            )}
        </aside>
    );
}

export default Rightbar;
