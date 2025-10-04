const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: 8080 });

// Отслеживание онлайн пользователей
const onlineUsers = new Map();

wss.on('connection', (ws, req) => {
    const userId = new URL(req.url, `http://${req.headers.host}`).searchParams.get('userId');
    
    if (userId) {
        onlineUsers.set(userId, ws);
        console.log(`User ${userId} connected`);
        
        // Уведомляем о новом онлайн пользователе
        broadcastOnlineUsers();
    }

    ws.on('message', (message) => {
        const data = JSON.parse(message);
        
        // Обработка разных типов сообщений
        switch(data.type) {
            case 'new_order':
                broadcastToAdmins({
                    type: 'new_order',
                    order: data.order
                });
                break;
            case 'order_status_update':
                broadcastToUser(data.userId, {
                    type: 'order_status_updated',
                    order: data.order
                });
                break;
        }
    });

    ws.on('close', () => {
        if (userId) {
            onlineUsers.delete(userId);
            broadcastOnlineUsers();
        }
    });
});

function broadcastOnlineUsers() {
    const onlineCount = onlineUsers.size;
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({
                type: 'online_users',
                count: onlineCount
            }));
        }
    });
}

function broadcastToAdmins(message) {
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(message));
        }
    });
}