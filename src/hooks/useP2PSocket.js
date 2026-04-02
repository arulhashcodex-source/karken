import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:3000'; 

export const useP2PSocket = (orderId, userId) => {
    const socketRef = useRef(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        // Initialize socket connection
        socketRef.current = io(SOCKET_URL, {
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5,
        });

        const socket = socketRef.current;

        socket.on('connect', () => {
            console.log('[P2P Socket] Connected:', socket.id);
            setIsConnected(true);

            // Join the specific order room upon connection
            if (orderId) {
                console.log(`[P2P Socket] Joining order room: ${orderId}`);
                socket.emit('join_p2p_trade', { orderId });
            }
        });

        socket.on('disconnect', () => {
            console.log('[P2P Socket] Disconnected');
            setIsConnected(false);
        });

        socket.on('connect_error', (error) => {
            console.error('[P2P Socket] Connection error:', error);
            setIsConnected(false);
        });

        // Cleanup on unmount
        return () => {
            if (socket) {
                console.log('[P2P Socket] Disconnecting on unmount');
                socket.disconnect();
                socketRef.current = null;
            }
        };
    }, []);

    // Handle joining room when orderId changes
    useEffect(() => {
        if (socketRef.current && isConnected && orderId) {
            console.log(`[P2P Socket] OrderId changed or connected. Joining: ${orderId}`);
            socketRef.current.emit('join_p2p_trade', { orderId });
        }
    }, [orderId, isConnected]);

    // Send a message
    const sendP2PMessage = useCallback((text) => {
        if (socketRef.current && isConnected && orderId && userId) {
            console.log(`[P2P Socket] Sending message to room ${orderId}`);
            socketRef.current.emit('send_p2p_message', {
                orderId,
                message: text,
                userId
            });
        } else {
            console.warn('[P2P Socket] Could not send message. Socket not connected or missing IDs.');
        }
    }, [orderId, isConnected, userId]);

    // Subscribe to new messages
    const onReceiveP2PMessage = useCallback((callback) => {
        if (socketRef.current) {
            socketRef.current.on('receive_p2p_message', callback);
        }
    }, []);

    // Unsubscribe from messages
    const offReceiveP2PMessage = useCallback((callback) => {
        if (socketRef.current) {
            socketRef.current.off('receive_p2p_message', callback);
        }
    }, []);

    // Update trade status
    const updateTradeStatus = useCallback((status) => {
        if (socketRef.current && isConnected && orderId) {
            socketRef.current.emit('update_p2p_status', { orderId, status });
        }
    }, [orderId, isConnected]);

    return {
        isConnected,
        sendP2PMessage,
        onReceiveP2PMessage,
        offReceiveP2PMessage,
        updateTradeStatus
    };
};
