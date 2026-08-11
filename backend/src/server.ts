import 'dotenv/config';
import app from './app';

const PORT = Number(process.env.PORT || 5000);
app.listen(PORT, () => console.log(`🚀 Interior Design Backend API Server running on port ${PORT}`));
