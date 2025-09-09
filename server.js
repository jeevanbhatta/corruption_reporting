const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs').promises;
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIR = path.join(__dirname, 'data');
const REPORTS_FILE = path.join(DATA_DIR, 'reports.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(UPLOADS_DIR));

async function ensureReportsFileExists() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
    await fs.access(REPORTS_FILE);
  } catch (_err) {
    await fs.writeFile(REPORTS_FILE, '[]', 'utf8');
  }
}

async function readReports() {
  await ensureReportsFileExists();
  const content = await fs.readFile(REPORTS_FILE, 'utf8');
  try {
    const parsed = JSON.parse(content);
    return Array.isArray(parsed) ? parsed : [];
  } catch (_err) {
    return [];
  }
}

async function writeReports(reports) {
  const payload = JSON.stringify(reports, null, 2);
  await fs.writeFile(REPORTS_FILE, payload, 'utf8');
}

function generateId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const safeOriginal = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    cb(null, `${unique}-${safeOriginal}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 }, // 200MB
  fileFilter: (_req, file, cb) => {
    const allowed = [
      'video/mp4',
      'video/webm',
      'video/ogg',
      'video/quicktime'
    ];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Unsupported video format'));
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/reports', async (_req, res) => {
  try {
    const reports = await readReports();
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: 'Failed to read reports' });
  }
});

app.post('/api/reports', (req, res, next) => {
  upload.single('video')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload failed' });
    }
    next();
  });
}, async (req, res) => {
  const { description = '', incidentType = '', date = '', location = '', name = '', contact = '' } = req.body || {};

  if (!String(description).trim()) {
    return res.status(400).json({ error: 'Please provide a brief description.' });
  }

  const videoFile = req.file ? {
    filename: req.file.filename,
    originalname: req.file.originalname,
    size: req.file.size,
    mimetype: req.file.mimetype,
    url: `/uploads/${req.file.filename}`
  } : null;

  const newReport = {
    id: generateId(),
    incidentType: incidentType ? String(incidentType).trim() : null,
    description: String(description).trim(),
    date: date ? String(date).trim() : null,
    location: location ? String(location).trim() : null,
    name: name ? String(name).trim() : null,
    contact: contact ? String(contact).trim() : null,
    video: videoFile,
    createdAt: new Date().toISOString()
  };

  try {
    const reports = await readReports();
    reports.push(newReport);
    await writeReports(reports);
    res.status(201).json({ ok: true, id: newReport.id, video: videoFile ? videoFile.url : null });
  } catch (error) {
    res.status(500).json({ error: 'Failed to save report' });
  }
});

// Note: We rely on express.static to serve index.html at '/'.
// If you need SPA-style client routing, add a middleware fallback here.

ensureReportsFileExists()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize data store:', err);
    process.exit(1);
  });


