import PostForm from './components/Forum_components/PostForm.jsx';


<Route path="/create" element={<PostForm />} />

function App() {
    return (
        <div>
            <PostForm />
        </div>
    );
}

export default App;