import WebSocket from 'ws';

// The default only bounds how long a test waits for an event it expects, so it is generous: 100 ms flaked under
// parallel Jest workers. Tests that assert an event is NOT sent pass their own short timeout (150 ms).
export function waitForEvent(wsClient: WebSocket, eventType: string, timeoutMs = 1000): Promise<{eventType: string; dto: Record<string, unknown>}> {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(`Timeout waiting for event: ${eventType}`)), timeoutMs);
        wsClient.on('message', (data) => {
            const message = JSON.parse(data.toString());
            if (message.eventType === eventType) {
                clearTimeout(timer);
                resolve(message);
            }
        });
    });
}

export async function connectAndSubscribeGame(serverPort: number, gameId: string): Promise<WebSocket> {
    const client = new WebSocket(`ws://localhost:${serverPort}/ws`);
    await new Promise<void>((resolve, reject) => {
        client.on('open', resolve);
        client.on('error', reject);
    });
    client.send(JSON.stringify({action: 'subscribeGame', gameId}));
    return client;
}

export async function connectAndSubscribeRoom(serverPort: number, roomId: string): Promise<WebSocket> {
    const client = new WebSocket(`ws://localhost:${serverPort}/ws`);
    await new Promise<void>((resolve, reject) => {
        client.on('open', resolve);
        client.on('error', reject);
    });
    client.send(JSON.stringify({action: 'subscribeRoom', roomId}));
    return client;
}
