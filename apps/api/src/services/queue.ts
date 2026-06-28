import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import env from '../config/env';

export interface QueueJob {
  id: string;
  type: string;
  data: any;
  attempts: number;
  maxAttempts: number;
}

type JobHandler = (job: QueueJob) => Promise<any>;

class QueueService {
  private redisClient: IORedis | null = null;
  private bullQueues: Record<string, Queue> = {};
  private bullWorkers: Record<string, Worker> = {};
  private handlers: Record<string, JobHandler> = {};
  
  // Fallback in-memory queue state
  private isRedisFallback = false;
  private memoryJobs: Map<string, QueueJob> = new Map();

  constructor() {
    this.initializeQueue();
  }

  private async initializeQueue() {
    if (!env.REDIS_URL) {
      console.log('⚠️ No REDIS_URL configured. Falling back to High-Performance In-Memory Queue.');
      this.isRedisFallback = true;
      return;
    }

    try {
      // Create a short-timeout connection to test Redis availability
      const client = new IORedis(env.REDIS_URL, {
        maxRetriesPerRequest: null,
        connectTimeout: 2000,
        lazyConnect: true,
      });

      await client.connect();
      this.redisClient = client;
      console.log('🚀 Connected to Redis. BullMQ initialized successfully.');
    } catch (err) {
      console.warn('⚠️ Redis connection failed. Falling back to High-Performance In-Memory Queue.');
      this.isRedisFallback = true;
      if (this.redisClient) {
        this.redisClient.disconnect();
        this.redisClient = null;
      }
    }
  }

  /**
   * Register a job processor for a specific job type
   */
  public registerHandler(jobType: string, handler: JobHandler) {
    this.handlers[jobType] = handler;
  }

  /**
   * Add a job to the queue
   */
  public async addJob(jobType: string, data: any, maxAttempts = 5): Promise<string> {
    const jobId = `job_${Math.random().toString(36).substring(2, 15)}`;
    
    if (this.isRedisFallback) {
      // In-memory queue scheduling
      const job: QueueJob = {
        id: jobId,
        type: jobType,
        data,
        attempts: 0,
        maxAttempts,
      };

      this.memoryJobs.set(jobId, job);
      console.log(`[Queue: Memory] Enqueued job ${jobId} of type '${jobType}'`);
      
      // Execute asynchronously after a tiny delay
      setTimeout(() => this.processMemoryJob(jobId), 100);
      return jobId;
    }

    // BullMQ enqueueing
    try {
      const queueName = 'nebula-jobs';
      if (!this.bullQueues[queueName] && this.redisClient) {
        this.bullQueues[queueName] = new Queue(queueName, { connection: this.redisClient as any });
        
        // Lazy initialize the worker for this queue
        this.initializeBullWorker(queueName);
      }

      const q = this.bullQueues[queueName];
      await q.add(jobType, data, {
        attempts: maxAttempts,
        backoff: {
          type: 'exponential',
          delay: 1000, // starting delay: 1s, 2s, 4s, 8s, 16s...
        },
        jobId,
      });
      console.log(`[Queue: BullMQ] Enqueued job ${jobId} of type '${jobType}'`);
      return jobId;
    } catch (error) {
      console.error('[Queue: BullMQ Error] Failed to add job to Redis, using memory fallback:', error);
      // Fallback inside fallback
      this.isRedisFallback = true;
      return this.addJob(jobType, data, maxAttempts);
    }
  }

  /**
   * Process a single in-memory job with exponential backoff retries
   */
  private async processMemoryJob(jobId: string) {
    const job = this.memoryJobs.get(jobId);
    if (!job) return;

    const handler = this.handlers[job.type];
    if (!handler) {
      console.error(`[Queue: Memory] No handler registered for job type '${job.type}'`);
      this.memoryJobs.delete(jobId);
      return;
    }

    try {
      job.attempts++;
      console.log(`[Queue: Memory] Processing ${job.id} (Attempt ${job.attempts}/${job.maxAttempts})...`);
      
      await handler(job);
      
      console.log(`[Queue: Memory] Job ${job.id} completed successfully.`);
      this.memoryJobs.delete(jobId);
    } catch (err: any) {
      console.error(`[Queue: Memory Error] Job ${job.id} failed on attempt ${job.attempts}:`, err.message || err);
      
      if (job.attempts < job.maxAttempts) {
        // Calculate exponential backoff delay: 1s, 2s, 4s, 8s...
        const delay = Math.pow(2, job.attempts - 1) * 1000;
        console.log(`[Queue: Memory] Scheduling retry for job ${job.id} in ${delay}ms`);
        
        // Log to retry queue table if applicable (implemented in database service layer)
        setTimeout(() => this.processMemoryJob(jobId), delay);
      } else {
        console.error(`[Queue: Memory] Job ${job.id} failed permanently after ${job.maxAttempts} attempts.`);
        this.memoryJobs.delete(jobId);
      }
    }
  }

  /**
   * Initialize a BullMQ worker
   */
  private initializeBullWorker(queueName: string) {
    if (!this.redisClient) return;

    const worker = new Worker(
      queueName,
      async (bullJob) => {
        const handler = this.handlers[bullJob.name];
        if (!handler) {
          throw new Error(`No handler registered for job type '${bullJob.name}'`);
        }

        const job: QueueJob = {
          id: bullJob.id || '',
          type: bullJob.name,
          data: bullJob.data,
          attempts: bullJob.attemptsMade,
          maxAttempts: bullJob.opts.attempts || 5,
        };

        return handler(job);
      },
      { connection: this.redisClient as any }
    );

    worker.on('completed', (job) => {
      console.log(`[Queue: BullMQ] Job ${job.id} of type '${job.name}' completed.`);
    });

    worker.on('failed', (job, err) => {
      console.error(`[Queue: BullMQ] Job ${job?.id} of type '${job?.name}' failed:`, err);
    });

    this.bullWorkers[queueName] = worker;
  }
}

export const queueService = new QueueService();
export default queueService;
