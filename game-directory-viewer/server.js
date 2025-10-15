import express from 'express';
import { exec } from 'child_process';
import path from 'path';

const app = express();
const PORT = 3001;

// Middleware
app.use(express.json());

// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:5174');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// API endpoint to open directory
app.post('/api/open-directory', (req, res) => {
  const { path: dirPath } = req.body;
  
  if (!dirPath) {
    return res.status(400).json({ error: 'Path is required' });
  }

  // Use the system's 'open' command to open the directory in Finder
  exec(`open "${dirPath}"`, (error, stdout, stderr) => {
    if (error) {
      console.error('Error opening directory:', error);
      return res.status(500).json({ error: 'Failed to open directory' });
    }
    
    res.json({ success: true, message: 'Directory opened successfully' });
  });
});

// Serve static files from the gaming directory
app.use('/gaming', express.static('/Users/suzanne2022/Documents/Personal/Gaming'));

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
