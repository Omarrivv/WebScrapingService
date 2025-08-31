import express from 'express';
import mongoose from 'mongoose';
import Joi from 'joi';
import ScrapingJob from '../models/ScrapingJob';
import { authenticate, AuthRequest } from '../middleware/auth';
import { addScrapingJob } from '../services/queueService';

const router = express.Router();

// Aplicar autenticación a todas las rutas
router.use(authenticate);

// Esquema de validación para crear un job (simplificado)
const createJobSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  url: Joi.string().uri().required(),
  prompt: Joi.string().allow('').optional(),
  schedule: Joi.string().allow('').optional(),
  settings: Joi.object({
    screenshot: Joi.boolean().optional(),
    // Otros settings se pueden mantener si son relevantes
  }).optional(),
  notifications: Joi.object({
    email: Joi.boolean().optional(),
    webhook: Joi.string().uri().allow('').optional()
  }).optional()
});

// @route   GET /api/scraping/stats
// @desc    Obtener estadísticas de jobs
// @access  Private
router.get('/stats', async (req: AuthRequest, res) => {
  try {
    const userId = req.user!._id;
    const totalJobs = await ScrapingJob.countDocuments({ userId });
    const activeJobs = await ScrapingJob.countDocuments({ userId, isActive: true });
    const completedJobs = await ScrapingJob.countDocuments({ userId, status: 'completed' });
    const failedJobs = await ScrapingJob.countDocuments({ userId, status: 'failed' });
    const runningJobs = await ScrapingJob.countDocuments({ userId, status: 'running' });

    const resultsAggregation = await ScrapingJob.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId as string) } },
      { $project: { resultsCount: { $size: "$results" } } },
      { $group: { _id: null, total: { $sum: "$resultsCount" } } }
    ]);
    const totalResults = resultsAggregation.length > 0 ? resultsAggregation[0].total : 0;

    res.json({ success: true, stats: { totalJobs, activeJobs, completedJobs, failedJobs, runningJobs, totalResults } });
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// @route   GET /api/scraping/jobs
// @desc    Obtener todos los jobs del usuario
// @access  Private
router.get('/jobs', async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const jobs = await ScrapingJob.find({ userId: req.user!._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select('-results');

    const total = await ScrapingJob.countDocuments({ userId: req.user!._id });

    res.json({ success: true, jobs, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    console.error('Error obteniendo jobs:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// @route   POST /api/scraping/jobs
// @desc    Crear nuevo job de scraping
// @access  Private
router.post('/jobs', async (req: AuthRequest, res) => {
  try {
    const { error } = createJobSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }

    const jobData = { ...req.body, userId: req.user!._id };

    if (jobData.schedule && jobData.schedule.trim() !== '') {
      const cron = require('cron');
      try {
        const cronJob = new cron.CronJob(jobData.schedule);
        jobData.nextRun = cronJob.nextDate().toDate();
      } catch (cronError) {
        return res.status(400).json({ message: 'Expresión cron inválida' });
      }
    } else {
      delete jobData.schedule;
    }

    const job = new ScrapingJob(jobData);
    await job.save();

    res.status(201).json({ success: true, job });
  } catch (error) {
    console.error('Error creando job:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// @route   GET /api/scraping/jobs/:id
// @desc    Obtener job específico con resultados
// @access  Private
router.get('/jobs/:id', async (req: AuthRequest, res) => {
  try {
    const job = await ScrapingJob.findOne({ _id: req.params.id, userId: req.user!._id });
    if (!job) {
      return res.status(404).json({ message: 'Job no encontrado' });
    }
    res.json({ success: true, job });
  } catch (error) {
    console.error('Error obteniendo job:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// @route   DELETE /api/scraping/jobs/:id
// @desc    Eliminar un job
// @access  Private
router.delete('/jobs/:id', async (req: AuthRequest, res) => {
  try {
    const deletedJob = await ScrapingJob.findOneAndDelete({ _id: req.params.id, userId: req.user!._id });
    if (!deletedJob) {
      return res.status(404).json({ message: 'Job no encontrado o no tienes permiso para eliminarlo' });
    }
    res.json({ success: true, message: 'Job eliminado exitosamente' });
  } catch (error) {
    console.error('Error eliminando job:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

// @route   POST /api/scraping/jobs/:id/run
// @desc    Ejecutar job manualmente
// @access  Private
router.post('/jobs/:id/run', async (req: AuthRequest, res) => {
  try {
    const job = await ScrapingJob.findOne({ _id: req.params.id, userId: req.user!._id });
    if (!job) {
      return res.status(404).json({ message: 'Job no encontrado' });
    }
    if (job.status === 'running') {
      return res.status(400).json({ message: 'El job ya está ejecutándose' });
    }
    await addScrapingJob((job._id as any).toString());
    res.json({ success: true, message: 'Job agregado a la cola de ejecución' });
  } catch (error) {
    console.error('Error ejecutando job:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

export default router;
