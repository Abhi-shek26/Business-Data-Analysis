const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

// --- 1. RELIABLE PATHING ---
// This correctly calculates paths from the controller's location, not the cwd.
const BACKEND_ROOT = path.join(__dirname, '..', '..');
const JOBS_DIR = path.join(BACKEND_ROOT, 'jobs');
const PYTHON_SCRIPT_PATH = path.join(BACKEND_ROOT, 'python', 'RAG.py');

// Ensure the main jobs directory exists when the server starts.
if (!fs.existsSync(JOBS_DIR)) {
    fs.mkdirSync(JOBS_DIR, { recursive: true });
}

// --- 2. ASYNCHRONOUS JOB CREATION ---
// This function starts the job and immediately responds.
exports.uploadAndAnalyze = (req, res) => {
    // Check for uploaded files and API keys
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ message: "No files uploaded." });
    }
    const { openai_api_key, mistral_api_key } = req.body;
    if (!openai_api_key || !mistral_api_key) {
        return res.status(400).json({ message: 'API keys are required.' });
    }

    // This creates a DYNAMIC job directory for each upload.
    const jobId = uuidv4();
    const jobDir = path.join(JOBS_DIR, jobId);
    fs.mkdirSync(jobDir, { recursive: true });

    // Move uploaded files into the unique job directory
    req.files.forEach(file => {
        const oldPath = file.path;
        const newPath = path.join(jobDir, file.originalname);
        fs.renameSync(oldPath, newPath);
    });

    console.log(`[Job ${jobId}] Started. Spawning Python script with absolute path.`);
    
    // Use 'spawn' for asynchronous execution with the correct absolute path.
    const pythonProcess = spawn('python', [PYTHON_SCRIPT_PATH, jobDir], {
        env: {
            ...process.env,
            OPENAI_API_KEY: openai_api_key,
            MISTRAL_API_KEY: mistral_api_key,
        },
    });

    // Listen for logs for debugging
    pythonProcess.stdout.on('data', (data) => {
        console.log(`[Python STDOUT - Job ${jobId}]: ${data.toString()}`);
    });
    pythonProcess.stderr.on('data', (data) => {
        console.error(`[Python STDERR - Job ${jobId}]: ${data.toString()}`);
    });

    // Immediately respond to the user with the jobId.
    res.status(202).json({
        message: "Analysis has started successfully.",
        jobId,
    });
};

// --- 3. SEPARATE POLLING ENDPOINT ---
// This function allows the frontend to check the status of a job.
exports.getResult = (req, res) => {
    const { jobId } = req.params;
    const jobDir = path.join(JOBS_DIR, jobId);
    const resultPath = path.join(jobDir, '_result.json');
    const errorPath = path.join(jobDir, '_error.log');

    if (fs.existsSync(resultPath)) {
        const result = JSON.parse(fs.readFileSync(resultPath, 'utf-8'));
        res.status(200).json({ status: 'completed', data: result });
    } else if (fs.existsSync(errorPath)) {
        const error = fs.readFileSync(errorPath, 'utf-8');
        res.status(200).json({ status: 'failed', error: error });
    } else {
        res.status(200).json({ status: 'processing' });
    }
};
