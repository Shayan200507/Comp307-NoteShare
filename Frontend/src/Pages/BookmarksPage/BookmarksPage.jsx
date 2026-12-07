// Samuel Kinyua
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { getCurrentUser } from '../../api/auth';
import Header from '../../Components/Header/Header';
import NoteCard from '../../Components/NoteCard/NoteCard';
import styles from './BookmarksPage.module.css';

export default function BookmarksPage() {
    const navigate = useNavigate();
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        async function checkSession() {
            try {
                await getCurrentUser({ signal: controller.signal });
                setIsLoggedIn(true);
            } catch (error) {
                if (error.name !== 'AbortError') navigate('/', { replace: true });
            }
        }

        checkSession();
        return () => controller.abort();
    }, [navigate]);

    useEffect(() => {
        if (!isLoggedIn) return;
        const controller = new AbortController();

        async function loadBookmarks() {
            setLoading(true);
            setError('');
            try {
                const response = await fetch('http://localhost:8000/api/Content/getBookmarked', {
                    credentials: 'include',
                    signal: controller.signal,
                });
                if (response.status === 401) {
                    navigate('/', { replace: true });
                    return;
                }
                const data = await response.json();
                if (!response.ok) throw new Error(data.error);
                setNotes(data);
            } catch (error) {
                if (error.name !== 'AbortError') setError(error.message);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }

        loadBookmarks();
        return () => controller.abort();
    }, [isLoggedIn, navigate]);

    return (
        <>
            <Header pageName="Bookmarks" />
            <main className={styles.page}>
                <button className={styles.backButton} type="button" onClick={() => navigate('/home')}>
                    Back to Home
                </button>
                <h1>Bookmarked Notes</h1>
                {!isLoggedIn ? <p>Checking your session...</p> :
                    loading ? <p>Loading bookmarks...</p> :
                    error ? <p>{error}</p> :
                    notes.length === 0 ? <p>You haven't bookmarked any notes yet.</p> : (
                        <div className={styles.notes}>
                            {notes.map(note => <NoteCard key={note.id} note={note} />)}
                        </div>
                    )}
            </main>
        </>
    );
}
