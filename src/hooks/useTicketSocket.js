import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const getSocketURL = () => {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
    return apiUrl.replace(/\/api$/, '');
};

const SOCKET_URL = getSocketURL();

export const useTicketSocket = (support_id) => {
    const socketRef = useRef(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        // Initialize socket connection on mount
        console.log('[Support Socket] Connecting to:', SOCKET_URL);
        socketRef.current = io(SOCKET_URL, {
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5,
            query: { token: localStorage.getItem("token") }
        });

        const socket = socketRef.current;

        socket.on('connect', () => {
            console.log('[Support Socket] Connected:', socket.id);
            setIsConnected(true);

            // If we have a support_id when we connect, join that room
            if (support_id) {
                console.log('[Support Socket] Joining support room on connect:', support_id);
                socket.emit('join_support', { support_id });
            }
        });

        socket.on('disconnect', () => {
            console.log('[Support Socket] Disconnected');
            setIsConnected(false);
        });

        socket.on('connect_error', (error) => {
            console.error('[Support Socket] Connection error:', error.message);
            setIsConnected(false);
        });

        socket.on('reconnect', (attempt) => {
            console.log('[Support Socket] Reconnected on attempt:', attempt);
        });

        // Cleanup on unmount
        return () => {
            if (socket) {
                console.log('[Support Socket] Disconnecting');
                socket.disconnect();
                socketRef.current = null;
            }
        };
    }, []); // Run once on mount

    // Handle joining room when support_id changes or becomes available
    useEffect(() => {
        if (socketRef.current && isConnected && support_id) {
            console.log('[Support Socket] Joining support room:', support_id);
            socketRef.current.emit('join_support', { support_id });
        }
    }, [support_id, isConnected]);

    // Function to manually join a room
    const joinRoom = useCallback((id) => {
        if (socketRef.current) {
            socketRef.current.emit('join_support', { support_id: id });
            console.log('[Support Socket] Join room event emitted manual:', id);
        }
    }, []);

    // Function to send a message
    const sendMessage = useCallback((message) => {
        if (socketRef.current && isConnected) {
            socketRef.current.emit('send_support_message', {
                support_id,
                message,
            });
            console.log("[Support Socket] Message sent via socket:", message);
        }
    }, [support_id, isConnected]);

    // Function to subscribe to new messages
    const onReceiveMessage = useCallback((callback) => {
        if (socketRef.current) {
            socketRef.current.on('receive_support_message', callback);
        }
    }, []);

    // Function to unsubscribe from messages
    const offReceiveMessage = useCallback((callback) => {
        if (socketRef.current) {
            socketRef.current.off('receive_support_message', callback);
        }
    }, []);

    return {
        socket: socketRef.current,
        isConnected,
        sendMessage,
        onReceiveMessage,
        offReceiveMessage,
        joinRoom
    };
};
