import { scrapingService } from './scrapingService';
import ScrapingJob from '../models/ScrapingJob';
import { notificationService } from './notificationService';
import { io } from '../index';

// Sistema de colas simple en memoria (sin Redis)
interface QueueJob {
  id: string;
  data: any;
  attempts: number;
  maxAttempts: number;
  delay: number;
  createdAt: Date;
}

class SimpleQueue {
  private jobs: QueueJob[] = [];
  private processing = false;
  private processingCount = 0;
  private maxConcurrency = 5;

  add(type: string, data: any, options: any = {}) {
    const job: QueueJob = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      data,
      attempts: 0,
      maxAttempts: options.attempts || 3,
      delay: options.delay || 0,
      createdAt: new Date()
    };

    this.jobs.push(job);
    
    if (job.delay > 0) {
      setTimeout(() => this.processQueue(), job.delay);
    } else {
      this.processQueue();
    }

    return Promise.resolve({ id: job.id });
  }

  private async processQueue() {
    if (this.processing || this.processingCount >= this.maxConcurrency) {
      return;
    }

    const job = this.jobs.shift();
    if (!job) {
      return;
    }

    this.processingCount++;
    
    try {
      await this.processJob(job);
    } catch (error) {
      console.error('Error procesando job:', error);
      
      job.attempts++;
      if (job.attempts < job.maxAttempts) {
        // Reintentar con delay exponencial
        const retryDelay = Math.pow(2, job.attempts) * 1000;
        setTimeout(() => {
          this.jobs.unshift(job);
          this.processQueue();
        }, retryDelay);
      }
    } finally {
      this.processingCount--;
      // Procesar siguiente job
      setTimeout(() => this.processQueue(), 100);
    }
  }

  private async processJob(job: QueueJob) {
    return this.processScrapeJob(job);
  }

  private async processScrapeJob(job: QueueJob) {
    const { jobId } = job.data;
    
    try {
      console.log(`🔄 Procesando job: ${jobId}`);
      
      // Obtener el job de la base de datos
      const scrapingJob = await ScrapingJob.findById(jobId);
      if (!scrapingJob) {
        throw new Error('Job no encontrado');
      }

      // Actualizar estado a 'running'
      scrapingJob.status = 'running';
      await scrapingJob.save();

      // Emitir evento de inicio via WebSocket
      io.emit(`job-${jobId}-status`, {
        status: 'running',
        message: 'Iniciando scraping...'
      });

      // Ejecutar scraping
      const result = await scrapingService.scrapeData(scrapingJob);

      // Guardar resultado
      scrapingJob.results.push({
        data: result.data,
        timestamp: result.timestamp,
        executionTime: result.executionTime,
        promptUsed: result.data.promptUsed
      });

      // Mantener solo los últimos 100 resultados
      if (scrapingJob.results.length > 100) {
        scrapingJob.results = scrapingJob.results.slice(-100);
      }

      scrapingJob.status = 'completed';
      scrapingJob.lastRun = new Date();
      
      // Calcular próxima ejecución si tiene schedule
      if (scrapingJob.schedule) {
        const cron = require('cron');
        const cronJob = new cron.CronJob(scrapingJob.schedule);
        scrapingJob.nextRun = cronJob.nextDate().toDate();
      }

      await scrapingJob.save();

      // Emitir resultado via WebSocket
      io.emit(`job-${jobId}-completed`, {
        status: 'completed',
        result: result
      });

      // Enviar notificación (solo si está configurado)
      if (scrapingJob.notifications.email && process.env.EMAIL_HOST) {
        try {
          await notificationService.sendJobCompletedEmail(scrapingJob, result);
        } catch (emailError) {
          console.log('📧 Email no configurado, saltando notificación');
        }
      }

      console.log(`✅ Job completado: ${jobId}`);
      return result;

    } catch (error) {
      console.error(`❌ Error en job ${jobId}:`, error);
      
      // Actualizar estado a 'failed'
      const scrapingJob = await ScrapingJob.findById(jobId);
      if (scrapingJob) {
        scrapingJob.status = 'failed';
        scrapingJob.lastRun = new Date();
        await scrapingJob.save();
      }

      // Emitir error via WebSocket
      io.emit(`job-${jobId}-failed`, {
        status: 'failed',
        error: error instanceof Error ? error.message : 'Error desconocido'
      });

      throw error;
    }
  }

  on(event: string, callback: Function) {
    // Implementación simple de eventos
    console.log(`Evento registrado: ${event}`);
  }

  clean() {
    // Limpiar jobs antiguos
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    this.jobs = this.jobs.filter(job => job.createdAt > oneDayAgo);
  }
}

// Crear instancia de cola
export const scrapingQueue = new SimpleQueue();

// La lógica de procesamiento ya está implementada en la clase SimpleQueue

// Función para agregar job a la cola
export const addScrapingJob = async (jobId: string, delay = 0) => {
  return scrapingQueue.add('scrape', { jobId }, {
    delay,
    attempts: 3
  });
};

// Función para inicializar la cola
export const initializeQueue = () => {
  console.log('🔄 Inicializando sistema de colas en memoria...');
  
  // Limpiar jobs antiguos cada hora
  setInterval(() => {
    scrapingQueue.clean();
  }, 60 * 60 * 1000);
  
  console.log('✅ Sistema de colas inicializado (sin Redis)');
};