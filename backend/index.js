const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const analyzer = require('./services/analyzer');

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/ping', (req, res) => {
  res.json({
    status: 'success',
    message: 'SEO Meta Tag Analyzer API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'seo-meta-analyzer-backend',
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

// SEO Analysis endpoint
app.post('/analyze', async (req, res) => {
  try {
    const { url } = req.body;
    
    if (!url) {
      return res.status(400).json({
        error: {
          message: 'URL is required',
          status: 400
        }
      });
    }
    
    const result = await analyzer.analyze(url);
    res.json(result);
  } catch (error) {
    console.error('Analysis error:', error);
    res.status(error.status || 500).json({
      error: {
        message: error.message || 'Analysis failed',
        status: error.status || 500,
        url: error.url
      }
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      status: err.status || 500,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: {
      message: `Route ${req.originalUrl} not found`,
      status: 404
    }
  });
});

app.listen(PORT, () => {
  console.log(`🚀 SEO Meta Tag Analyzer API server running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/ping`);
  console.log(`🌐 CORS enabled for: http://localhost:3000`);
});