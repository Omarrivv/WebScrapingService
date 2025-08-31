import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  subscribeToJob: (jobId: string) => void;
  unsubscribeFromJob: (jobId: string) => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const { token, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && token) {
      const newSocket = io('http://localhost:5000', {
        auth: { token }
      });

      newSocket.on('connect', () => {
        console.log('🔌 Conectado al servidor WebSocket');
        setIsConnected(true);
        toast.success('Conectado en tiempo real');
      });

      newSocket.on('disconnect', () => {
        console.log('🔌 Desconectado del servidor WebSocket');
        setIsConnected(false);
        toast.error('Conexión perdida');
      });

      newSocket.on('connect_error', (error) => {
        console.error('❌ Error de conexión WebSocket:', error);
        setIsConnected(false);
      });

      // Escuchar eventos globales de jobs
      newSocket.on('job-status-update', (data) => {
        toast.success(`Job ${data.jobName}: ${data.status}`);
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
        setSocket(null);
        setIsConnected(false);
      };
    }
  }, [isAuthenticated, token]);

  const subscribeToJob = (jobId: string) => {
    if (socket) {
      socket.emit('subscribe-job', jobId);
    }
  };

  const unsubscribeFromJob = (jobId: string) => {
    if (socket) {
      socket.emit('unsubscribe-job', jobId);
    }
  };

  const value: SocketContextType = {
    socket,
    isConnected,
    subscribeToJob,
    unsubscribeFromJob,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};
export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
