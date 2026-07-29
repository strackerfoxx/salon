import { NextResponse } from 'next/server';

async function handleProxy(request) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/^\/api/, '');
    const backendUrl = `${process.env.NEXT_PUBLIC_API_URL}${path}${url.search}`;

    const headers = new Headers(request.headers);
    headers.delete('host'); // Let fetch set the correct host for the backend

    const init = {
        method: request.method,
        headers: headers,
        redirect: 'manual'
    };

    if (request.method !== 'GET' && request.method !== 'HEAD') {
        const body = await request.arrayBuffer();
        if (body.byteLength > 0) {
            init.body = body;
        }
    }

    try {
        const response = await fetch(backendUrl, init);

        const responseHeaders = new Headers(response.headers);

        // Modify Set-Cookie header to ensure it's saved by the browser
        const setCookieHeaders = responseHeaders.getSetCookie();
        if (setCookieHeaders && setCookieHeaders.length > 0) {
            responseHeaders.delete('Set-Cookie');
            for (const cookie of setCookieHeaders) {
                let modifiedCookie = cookie;
                // Remove existing Domain attribute if any
                modifiedCookie = modifiedCookie.replace(/;\s*Domain=[^;]+/i, '');
                // Replace existing Path or add Path=/
                if (/;\s*Path=/i.test(modifiedCookie)) {
                    modifiedCookie = modifiedCookie.replace(/;\s*Path=[^;]+/i, '; Path=/');
                } else {
                    modifiedCookie += '; Path=/';
                }
                responseHeaders.append('Set-Cookie', modifiedCookie);
            }
        }

        return new NextResponse(response.body, {
            status: response.status,
            statusText: response.statusText,
            headers: responseHeaders,
        });

    } catch (error) {
        console.error('Proxy error:', error);
        return new NextResponse(JSON.stringify({ error: 'Proxy error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
export const OPTIONS = handleProxy;
