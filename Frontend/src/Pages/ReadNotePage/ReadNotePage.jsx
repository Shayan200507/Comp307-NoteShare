// Matthew Bailet
// Samuel Kinyua
// Shayan Sheikh
// Pdf viewer + download/delete is matthew. dictionary on the side is samuel.
// bookmark button is shayan.
import { getCurrentUser } from '../../api/auth';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import Header from '../../Components/Header/Header';
import styles from './ReadNotePage.module.css';
import bookmarkOutline from '../../assets/bookmark-outline.svg';
import bookmarkFilled from '../../assets/bookmark-filled.svg';

export default function ReadNotePage() {
    const navigate = useNavigate();
    const { noteId } = useParams();
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [note, setNote] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [downloading, setDownloading] = useState(false);
    const [downloadError, setDownloadError] = useState('');
    const [userId, setUserId] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState('');

    async function deleteNote() {
        if (deleting) return;
        setDeleting(true);
        setDeleteError('');
        try {
            const response = await fetch(`http://localhost:8000/api/Content/deleteNote/${encodeURIComponent(noteId)}`, {
                method: 'DELETE',
                credentials: 'include',
            });
            if (response.status === 401) {
                navigate('/', { replace: true });
                return;
            }
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            navigate(-1);
        } catch (error) {
            setDeleteError(error.message);
        } finally {
            setDeleting(false);
        }
    }
    const [word, setWord] = useState('');
    const [definition, setDefinition] = useState(null);
    const [dictionaryLoading, setDictionaryLoading] = useState(false);
    const [dictionaryError, setDictionaryError] = useState('');
    const [isBookmarked, setIsBookmarked] = useState(null);
    const [bookmarkCount, setBookmarkCount] = useState(null);
    const [bookmarkSaving, setBookmarkSaving] = useState(false);
    const [bookmarkError, setBookmarkError] = useState('');
    const [refresh, setRefresh] = useState(0)

    useEffect(() => {
        if (!isLoggedIn) return;
        const controller = new AbortController();

        async function loadBookmarkStatus() {
            setIsBookmarked(null);
            setBookmarkCount(null);
            setBookmarkError('');
            try {
                const response = await fetch(`http://localhost:8000/api/Content/getBookmarkStatus/${encodeURIComponent(noteId)}`, {
                    credentials: 'include',
                    signal: controller.signal,
                });
                if (response.status === 401) {
                    navigate('/', { replace: true });
                    return;
                }
                const data = await response.json();
                if (!response.ok) throw new Error(data.error);
                setIsBookmarked(data.isBookmarked);
                setBookmarkCount(data.bookmarkCount);
            } catch (error) {
                if (error.name !== 'AbortError') setBookmarkError(error.message);
            }
        }

        loadBookmarkStatus();
        return () => controller.abort();
    }, [isLoggedIn, noteId, navigate, refresh]);

    async function toggleBookmark() {
        if (bookmarkSaving || isBookmarked === null) return;
        setBookmarkSaving(true);
        setBookmarkError('');
        try {
            const endpoint = isBookmarked ? 'removeBookmark' : 'addBookmark';
            const response = await fetch(`http://localhost:8000/api/Content/${endpoint}/${encodeURIComponent(noteId)}`, {
                method: isBookmarked ? 'DELETE' : 'POST',
                credentials: 'include',
            });
            if (response.status === 401) {
                navigate('/', { replace: true });
                return;
            }
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            setRefresh(value => value + 1);
        } catch (error) {
            setBookmarkError(error.message);
        } finally {
            setBookmarkSaving(false);
        }
    }

    async function lookupWord(formData) {
        if (dictionaryLoading) return;
        const searchWord = formData.get('word').trim();
        setDictionaryError('');
        setDefinition(null);
        if (!searchWord) {
            setDictionaryError('Please enter a word');
            return;
        }

        setDictionaryLoading(true);
        try {
            const response = await fetch(`http://localhost:8000/api/Content/checkDictionary/${encodeURIComponent(searchWord)}`, {
                credentials: 'include',
            });
            if (response.status === 401) {
                navigate('/', { replace: true });
                return;
            }
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            setDefinition(data);
        } catch (error) {
            setDictionaryError(error.message);
        } finally {
            setDictionaryLoading(false);
        }
    }

    async function downloadNote() {
        setDownloading(true);
        setDownloadError('');
        try {
            const response = await fetch(note.pdfUrl, { credentials: 'include' });
          

            if (!response.ok) throw new Error("Download failed");

            const blob = await response.blob();
            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = url;
            link.download = `${note.title}.pdf`;
            link.click();

            URL.revokeObjectURL(url);
        } catch {
            setDownloadError('Unable to download the PDF. Please try again.');
        } finally {
            setDownloading(false);
        }
    }

    useEffect(() => {
        const controller = new AbortController();

        async function checkSession() {
            try {
                const user = await getCurrentUser({ signal: controller.signal });
                setUserId(user.id);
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

        async function loadNote() {
            setLoading(true);
            setError('');
            try {
                const response = await fetch(`http://localhost:8000/api/Content/retrieveFile/${encodeURIComponent(noteId)}`, {
                    credentials: 'include',
                    signal: controller.signal,
                });
                if (response.status === 401) {
                    navigate('/', { replace: true });
                    return;
                }
                if (response.status === 404) {
                    setError('Note not found.');
                    return;
                }
                if (!response.ok) throw new Error('Unable to load this note. Please refresh to try again.');

                setNote(await response.json());
            } catch (error) {
                if (error.name !== 'AbortError') {
                    setError('Unable to load this note. Please refresh to try again.');
                }
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }

        loadNote();
        return () => controller.abort();
    }, [isLoggedIn, noteId, navigate]);

    return (
        <>
            <Header pageName="Browse" />
            <main className={styles.page}>
                <button className={styles.backButton} type="button" onClick={() => navigate(-1)}>Back</button>
                {!isLoggedIn ? <p>Checking your session...</p> :
                    loading ? <p>Loading note...</p> :
                    error ? <p>{error}</p> : note && (
                        <div className={styles.content}>
                        <article className={styles.note}>
                            <div className={styles.noteHeader}>
                                <h1>{note.title}</h1>
                                <div className={styles.noteActions}>
                                {note.pdfUrl && (
                                    <button className={styles.backButton} type="button" onClick={downloadNote} disabled={downloading}>
                                        {downloading ? 'Downloading...' : 'Download'}
                                    </button>
                                )}
                                {userId === note.user_id && (
                                    <button className={`${styles.backButton} ${styles.deleteButton}`} type="button" onClick={deleteNote} disabled={deleting}>
                                        {deleting ? 'Deleting...' : 'Delete'}
                                    </button>
                                )}
                                    <button
                                        className={`${styles.backButton} ${styles.bookmarkButton}`}
                                        type="button"
                                        onClick={toggleBookmark}
                                        disabled={isBookmarked === null || bookmarkSaving}
                                    
                                        title={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
                                    >
                                        <img src={isBookmarked ? bookmarkFilled : bookmarkOutline} alt="" />
                                        <span>{bookmarkCount === null ? '...' : bookmarkCount}</span>
                                    </button>
                                </div>
                            </div>
                            {downloadError && <p>{downloadError}</p>}
                            {deleteError && <p>{deleteError}</p>}
                            {bookmarkError && <p>{bookmarkError}</p>}
                            <p>{note.description}</p>
                            <p>Uploaded: {note.uploaded_at?.slice(0, 10)}</p>
                            {note.pdfUrl && (
                                <>
                                <iframe
                                    className={styles.pdf}
                                    src={note.pdfUrl}
                                    title={`PDF: ${note.title}`}
                                />
                                <a
                                    className={`${styles.backButton} ${styles.openPdf}`}
                                    href={note.pdfUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >Open PDF</a>
                                </>
                            )}
                        </article>
                        <aside className={styles.dictionary}>
                            <h2>Dictionary</h2>
                            <form className={styles.dictionaryForm} action={lookupWord}>
                                <label htmlFor="dictionary-word">Look up a word</label>
                                <input
                                    id="dictionary-word"
                                    name="word"
                                    value={word}
                                    onChange={event => setWord(event.target.value)}
                                    required
                                    disabled={dictionaryLoading}
                                />
                                <button className={styles.backButton} type="submit" disabled={dictionaryLoading}>
                                    {dictionaryLoading ? 'Searching...' : 'Search'}
                                </button>
                            </form>
                            {dictionaryError && <p>{dictionaryError}</p>}
                            {definition && (
                                <>
                                    <h3>{definition.word}</h3>
                                    <p>{definition.definition}</p>
                                </>
                            )}
                        </aside>
                        </div>
                    )}
            </main>
        </>
    );
}
