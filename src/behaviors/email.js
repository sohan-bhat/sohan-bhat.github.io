// My email (src/components/EmailLink.js) is a link to Gmail's compose page. On
// a phone a click opens the Gmail app with the address filled in, on Android
// through an intent for the Gmail app, and on an iPhone or iPad through the
// Gmail app's own scheme. A phone without the Gmail app gets the compose page.
const android = (address, compose) =>
    `intent:${address}#Intent;scheme=mailto;package=com.google.android.gm;S.browser_fallback_url=${encodeURIComponent(compose)};end`;
const apple = (address) => `googlegmail://co?to=${address}`;

export function openMail() {
    const agent = navigator.userAgent;
    const onAndroid = /Android/.test(agent);
    const onApple = /iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
    if (!onAndroid && !onApple) return;
    document.addEventListener('click', (event) => {
        const link = event.target.closest('a[href^="https://mail.google.com/"]');
        if (!link) return;
        event.preventDefault();
        const compose = link.href;
        const address = new URL(compose).searchParams.get('to');
        window.location.href = onAndroid ? android(address, compose) : apple(address);
        // The page is still showing a moment later only when no app took
        // the address, so the compose page opens.
        if (onApple) {
            setTimeout(() => {
                if (document.visibilityState === 'visible') window.location.href = compose;
            }, 1500);
        }
    });
}
