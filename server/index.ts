import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Database } from './database/index.js';
import { SlackService } from './services/slack.service.js';
import { SchedulerService } from './services/scheduler.service.js';
import { authRoutes } from './routes/auth.routes.js';
import { slackRoutes } from './routes/slack.routes.js';
import { messagesRoutes } from './routes/messages.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize services
const database = new Database();
const slackService = new SlackService(database);
const schedulerService = new SchedulerService(database, slackService);

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Make services available to routes
app.use((req, res, next) => {
  req.database = database;
  req.slackService = slackService;
  req.schedulerService = schedulerService;
  next();
});

// Routes
app.use('/auth', authRoutes);
app.use('/slack', slackRoutes);
app.use('/messages', messagesRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
async function startServer() {
  try {
    await database.initialize();
    await schedulerService.initialize();
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      database: Database;
      slackService: SlackService;
      schedulerService: SchedulerService;
    }
  }
}