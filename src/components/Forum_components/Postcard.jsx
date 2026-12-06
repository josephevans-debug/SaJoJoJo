import { useNavigate } from 'react-router-dom';
import './Css/Postcard.css'

function PostCard({ id, title, text, author, preview = false }) {
    const navigate = useNavigate();

    function openPost() {
        if (preview) {
            navigate(`/post/${id}`);
        }
    }
    function openComments(e) {
        e.stopPropagation();
        navigate(`/post/${id}`, { state: { focusComment: true }, replace: !preview });
    }

    return(
        <div className={preview ? 'Border Clickable' : 'Border'} onClick={openPost}>
            <div className="Textbox">
                {author && <span className="Author">Posted by {author}</span>}
                <h3>{title}</h3>
                <p className={preview ? 'Preview': undefined}>{text}</p>
            </div>
            <div className='Uibar'>
                <button className='Likebtn'>Like</button>
                <button className='Commentbtn' onClick={openComments}>Comment</button>
            </div>
        </div>

    )
}

export default PostCard