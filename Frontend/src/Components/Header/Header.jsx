// Shayan Sheikh
// Muhammed Taha Leghari
// shayan did the nav, hamburger, logout. taha added the
// Notification count on the menu.
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import bookIcon from '../../Pages/SignupPage/icons/book.svg';
import menuIcon from '../../assets/menu.svg';
import styles from './Header.module.css';

function Header({ pageName = 'Home' }) {
    const navigate = useNavigate();
    const [loggingOut, setLoggingOut] = useState(false);
    const [error, setError] = useState('');
    const [menuOpen, setMenuOpen] = useState(false);
    const [notificationCount, setNotificationCount] = useState(0);
    const pages = ['Home', 'Browse', 'Upload', 'Discussions'];

    useEffect(() => {
        const controller = new AbortController();

        async function loadNotifications() {
            try {
                const response = await fetch('http://localhost:8000/api/Content/getUserNotifications', {
                    credentials: 'include',
                    signal: controller.signal,
                });
                if (response.status === 401) {
                    setNotificationCount(0);
                    return;
                }
                const data = await response.json();
                if (!response.ok) throw new Error(data.error);
                setNotificationCount(data.length);
            } catch (error) {
                if (error.name !== 'AbortError') console.error(error.message);
            }
        }

        loadNotifications();
        return () => controller.abort();
    }, [pageName, menuOpen]);

    async function logout() {
        setLoggingOut(true);
        setError('');

        try {
            const response = await fetch('http://localhost:8000/api/auth/logout', {
                method: 'POST',
                credentials: 'include',
            });

            if (!response.ok) {
                throw new Error('Logout failed');
            }

            window.location.reload();
        } catch {
            setError('Unable to log out. Please try again.');
            setLoggingOut(false);
        }
    }

    return (
        <header className={styles.header}>
            <div className={styles.brand}>
                <img src={bookIcon} alt="" />
                <span>NoteShare</span>
            </div>

            <nav className={styles.navigation}>
                {pages.map((page) => (
                    <button
                        key={page}
                        type="button"
                        className={`${styles.link} ${pageName.toLowerCase() === page.toLowerCase() ? styles.active : ''}`}
                        onClick={() => navigate(`/${page.toLowerCase()}`)}
                    >
                        {page}
                    </button>
                ))}
            </nav>
            <button className={styles.logout} type="button" onClick={logout} disabled={loggingOut}>
                {loggingOut ? 'Logging out...' : 'Log out'}
            </button>
            <div className={styles.menu}>
                <button
                    type="button"
                    className={styles.menuToggle}
                    onClick={() => setMenuOpen(!menuOpen)}
                >
                    <img src={menuIcon} alt="" />
                    {notificationCount > 0 && (
                        <span className={`${styles.badge} ${styles.menuBadge}`}>
                            {notificationCount > 99 ? '99+' : notificationCount}
                        </span>
                    )}
                </button>
                {menuOpen && <div className={styles.dropdown}>
                    <button type="button" onClick={() => {
                        setMenuOpen(false);
                        navigate('/my-courses');
                    }}>My Courses</button>                 
                    <button type="button" onClick={() => {
                        setMenuOpen(false);
                        navigate('/bookmarks');
                    }}>Bookmarks</button>
                    <button type="button" onClick={() => {
                        setMenuOpen(false);
                        navigate('/notifications');
                    }}>
                        Notifications
                        {notificationCount > 0 && (
                            <span className={`${styles.badge} ${styles.notificationBadge}`}>
                                {notificationCount > 99 ? '99+' : notificationCount}
                            </span>
                        )}
                    </button>
                </div>}
            </div>
            {error && <p>{error}</p>}
        </header>
    );
}

export default Header;
