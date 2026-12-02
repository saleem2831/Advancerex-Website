// Vercel serverless entry point. The Express application is exported instead
// of opening a long-running port. Vercel forwards /api/* requests here.
import server from '../server/index.js';

export default server.app;
