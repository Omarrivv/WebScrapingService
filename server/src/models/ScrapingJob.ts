import mongoose, { Document, Schema } from 'mongoose';

export interface IScrapingJob extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  url: string;
  prompt?: string;
  schedule?: string; // Cron expression
  isActive: boolean;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'paused';
  lastRun?: Date;
  nextRun?: Date;
  results: Array<{
    data: any;
    timestamp: Date;
    executionTime: number;
    aiSummary?: string;
    promptUsed?: string;
  }>;
  settings: {
    waitForSelector?: string;
    delay?: number;
    screenshot?: boolean;
    userAgent?: string;
    viewport?: {
      width: number;
      height: number;
    };
    headers?: { [key: string]: string };
  };
  notifications: {
    email: boolean;
    webhook?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const scrapingJobSchema = new Schema<IScrapingJob>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'El nombre del job es requerido'],
    trim: true,
    maxlength: [100, 'El nombre no puede exceder 100 caracteres']
  },
  url: {
    type: String,
    required: [true, 'La URL es requerida'],
    match: [/^https?:\/\/.+/, 'URL inválida']
  },
  prompt: {
    type: String,
    default: ''
  },
  schedule: {
    type: String,
    validate: {
      validator: function(v: string) {
        if (!v) return true;
        // Validación básica de cron expression
        return /^(\*|([0-9]|1[0-9]|2[0-9]|3[0-9]|4[0-9]|5[0-9])|\*\/([0-9]|1[0-9]|2[0-9]|3[0-9]|4[0-9]|5[0-9])) (\*|([0-9]|1[0-9]|2[0-3])|\*\/([0-9]|1[0-9]|2[0-3])) (\*|([1-9]|1[0-9]|2[0-9]|3[0-1])|\*\/([1-9]|1[0-9]|2[0-9]|3[0-1])) (\*|([1-9]|1[0-2])|\*\/([1-9]|1[0-2])) (\*|([0-6])|\*\/([0-6]))$/.test(v);
      },
      message: 'Expresión cron inválida'
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  status: {
    type: String,
    enum: ['pending', 'running', 'completed', 'failed', 'paused'],
    default: 'pending'
  },
  lastRun: Date,
  nextRun: Date,
  results: [{
    data: Schema.Types.Mixed,
    timestamp: {
      type: Date,
      default: Date.now
    },
    executionTime: Number,
    promptUsed: String
  }],
  settings: {
    waitForSelector: String,
    delay: {
      type: Number,
      default: 1000,
      min: 0,
      max: 30000
    },
    screenshot: {
      type: Boolean,
      default: false
    },
    userAgent: String,
    viewport: {
      width: {
        type: Number,
        default: 1920
      },
      height: {
        type: Number,
        default: 1080
      }
    },
    headers: {
      type: Map,
      of: String
    }
  },
  notifications: {
    email: {
      type: Boolean,
      default: true
    },
    webhook: String
  }
}, {
  timestamps: true
});

// Índices para mejorar performance
scrapingJobSchema.index({ userId: 1, isActive: 1 });
scrapingJobSchema.index({ status: 1 });
scrapingJobSchema.index({ nextRun: 1 });

export default mongoose.model<IScrapingJob>('ScrapingJob', scrapingJobSchema);