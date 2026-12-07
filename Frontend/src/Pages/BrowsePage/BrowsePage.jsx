// Samuel Kinyua
import { getCurrentUser } from '../../api/auth';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import Header from '../../Components/Header/Header';
import NoteCard from '../../Components/NoteCard/NoteCard';
import styles from './BrowsePage.module.css';

function BrowsePage() {
    const navigate = useNavigate();
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('most-recent');

    const filteredNotes = notes.filter(note =>
        note.title.toLowerCase().includes(search.toLowerCase()) ||
        note.course_code?.toLowerCase().includes(search.toLowerCase()) ||
        note.description.toLowerCase().includes(search.toLowerCase())
    );

    useEffect(() => {
        const controller = new AbortController();

        async function checkSession() {
            try {
                await getCurrentUser({ signal: controller.signal });
                setIsLoggedIn(true);
            } catch (error) {
                if (error.name !== 'AbortError') {
                    navigate('/', { replace: true });
                }
            }
        }

        checkSession();
        return () => controller.abort();
    }, [navigate]);

    useEffect(() => {
        if (!isLoggedIn) return;
        const controller = new AbortController();

        async function loadNotes() {
            setLoading(true);
            setError('');
            try {
                const response = await fetch(`http://localhost:8000/api/Content/filterSearch/${filter}`, {
                    credentials: 'include',
                    signal: controller.signal,
                });

                if (response.status === 401) {
                    navigate('/', { replace: true });
                    return;
                }
                if (!response.ok) throw new Error('Unable to load notes');

                setNotes(await response.json());
            } catch (error) {
                if (error.name !== 'AbortError') {
                    setError('Unable to load notes. Please refresh to try again.');
                }
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }

        loadNotes();
        return () => controller.abort();
    }, [isLoggedIn, navigate, filter]);

    return (
        <>
            <Header pageName="Browse" />
            <main className={styles.page}>
                <div className={styles.heading}>
                    <h1>Browse Notes</h1>
                    <select
                        className={styles.search}
                        value={filter}
                        onChange={event => setFilter(event.target.value)}
                    >
                        <option value="most-recent">Most recent</option>
                        <option value="most-bookmarks">Most bookmarks</option>
                        <option value="my-courses">My courses</option>
                    </select>
                    <input
                        className={styles.search}
                        type="search"
                        placeholder="Search notes..."
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                    />
                </div>
                {!isLoggedIn ? <p>Checking your session...</p> :
                    loading ? <p>Loading notes...</p> :
                    error ? <p>{error}</p> :
                    notes.length === 0 ? <p>No notes found for this filter.</p> :
                    filteredNotes.length === 0 ? <p>No matching notes found.</p> : (
                        <div className={styles.notes}>
                            {filteredNotes.map(note => <NoteCard key={note.id} note={note} />)}
                        </div>
                    )}
            </main>
        </>
    );
}

export default BrowsePage;
