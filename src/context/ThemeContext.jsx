import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState(() => {
        const saved = localStorage.getItem('als_theme');
        // Default to dark-aurora if nothing saved
        return saved || 'dark-aurora';
    });

    useEffect(() => {
        localStorage.setItem('als_theme', theme);

        // Remove old classes
        document.body.classList.remove('theme-dark-aurora', 'theme-light-professional');

        // Add new class
        document.body.classList.add(`theme-${theme}`);

        // Also set data attribute for CSS selectors
        document.documentElement.setAttribute('data-theme', theme);

    }, [theme]);

    const toggleTheme = (newTheme) => {
        setTheme(newTheme);
    };

    return (
        <ThemeContext.Provider value={{ theme, setTheme: toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};
