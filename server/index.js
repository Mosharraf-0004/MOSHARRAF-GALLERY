require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');
const { ensureSeededArtifacts } = require('./data/seedArtifacts');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    await ensureSeededArtifacts();
    app.listen(PORT, () => {
      console.log(`History Archive API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
