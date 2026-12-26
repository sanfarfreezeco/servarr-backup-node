async function getAuthCookie(SERVARR_IP, PORT, USER, PASS) {
    const form = new FormData();
    form.append('username', USER);
    form.append('password', PASS);
    form.append('rememberMe', 'false');

    const res = await fetch(`${SERVARR_IP}:${PORT}/login`, {
        method: 'POST',
        headers: {
            accept: '*/*',
        },
        body: form,
        redirect: 'manual',
    });

    const setCookies = res.headers.getSetCookie();
    const cookieHeader = setCookies.map((c) => c.split(';')[0]).filter(Boolean).join('; ');
    const location = res.headers.get('location') || '';

    if (!cookieHeader || location.toLowerCase().includes('/login')) {
        throw new Error(`Login failed for ${SERVARR_IP}:${PORT} (HTTP ${res.status})`);
    }

    return cookieHeader;
}

async function login(url, SERVARR_IP, PORT, KEY, USER, PASS) {
    const headers = {
        'X-Api-Key': KEY,
    };

    if (USER && PASS) {
        headers.Cookie = await getAuthCookie(SERVARR_IP, PORT, USER, PASS);
    }

    return fetch(url, {
        method: 'GET',
        headers,
    });
}

module.exports = login;
