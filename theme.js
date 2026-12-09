/* Picks the light or dark theme before the page paints and runs the toggle in the sidebar.
   Every page loads this in <head>, right after the color-scheme meta tag, and the styles key
   their dark colors off data-theme="dark" on <html>.

   The site follows the device setting until someone presses the toggle. A choice that differs
   from the device is saved in localStorage and carries across pages and visits. Pressing the
   toggle back to the device's own setting clears the saved choice, so the site follows the
   device again. Pages that draw colors from script listen for the themechange event. */
(function () {
    var KEY = 'theme';
    var root = document.documentElement;
    var system = window.matchMedia('(prefers-color-scheme: dark)');

    function saved() {
        try {
            var theme = localStorage.getItem(KEY);
            return theme === 'light' || theme === 'dark' ? theme : null;
        } catch (e) {
            return null;
        }
    }

    function deviceTheme() {
        return system.matches ? 'dark' : 'light';
    }

    function syncButton(theme) {
        var button = document.querySelector('.theme-toggle');
        if (!button) return;
        button.setAttribute('aria-pressed', String(theme === 'dark'));
        button.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    }

    function apply(theme) {
        var changed = root.getAttribute('data-theme') !== theme;
        root.setAttribute('data-theme', theme);
        var meta = document.querySelector('meta[name="color-scheme"]');
        if (meta) meta.content = theme;
        syncButton(theme);
        if (changed && document.readyState !== 'loading') {
            document.dispatchEvent(new CustomEvent('themechange', { detail: { theme: theme } }));
        }
    }

    apply(saved() || deviceTheme());

    system.addEventListener('change', function () {
        if (!saved()) apply(deviceTheme());
    });

    // Another tab pressed the toggle.
    window.addEventListener('storage', function (event) {
        if (event.key === KEY) apply(saved() || deviceTheme());
    });

    document.addEventListener('DOMContentLoaded', function () {
        syncButton(root.getAttribute('data-theme'));
    });

    document.addEventListener('click', function (event) {
        if (!event.target.closest || !event.target.closest('.theme-toggle')) return;
        var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        try {
            if (next === deviceTheme()) localStorage.removeItem(KEY);
            else localStorage.setItem(KEY, next);
        } catch (e) {
            // Storage is blocked, so the choice lasts until the page closes.
        }
        apply(next);
    });
})();
