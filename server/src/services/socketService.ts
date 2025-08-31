import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from '../models/User';

export const initializeSocketIO = (io: Server) => {
  // Middleware de autenticación para WebSockets
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Token requerido'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
      const user = await User.findById(decoded.userId).select('-password');
      
      if (!user || !user.isActive) {
        return next(new Error('Usuario no válido'));
      }

      (socket as any).user = user;
      next();
    } catch (error) {
      next(new Error('Token inválido'));
    }
  });

  io.on('connection', (socket) => {
    const user = (socket as any).user;
    console.log(`👤 Usuario conectado: ${user.email}`);

    // Unirse a sala personal del usuario
    socket.join(`user-${(user._id as any).toString()}`);

    // Manejar suscripción a jobs específicos
    socket.on('subscribe-job', (jobId: string) => {
      socket.join(`job-${jobId}`);
      console.log(`📡 Usuario ${user.email} suscrito a job ${jobId}`);
    });

    // Manejar desuscripción de jobs
    socket.on('unsubscribe-job', (jobId: string) => {
      socket.leave(`job-${jobId}`);
      console.log(`📡 Usuario ${user.email} desuscrito de job ${jobId}`);
    });

    // Manejar solicitud de estado de job
    socket.on('get-job-status', async (jobId: string) => {
      try {
        const ScrapingJob = require('../models/ScrapingJob').default;
        const job = await ScrapingJob.findById(jobId);
        
        if (job && job.userId.toString() === (user._id as any).toString()) {
          socket.emit(`job-${jobId}-status`, {
            status: job.status,
            lastRun: job.lastRun,
            nextRun: job.nextRun
          });
        }
      } catch (error) {
        socket.emit('error', { message: 'Error obteniendo estado del job' });
      }
    });

    socket.on('disconnect', () => {
      console.log(`👤 Usuario desconectado: ${user.email}`);
    });
  });

  console.log('🔌 WebSocket server inicializado');
};