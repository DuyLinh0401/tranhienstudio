export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  apiPrefix: process.env.API_PREFIX || '/api/v1',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',

  // JWT Configuration
  jwtSecret: process.env.JWT_SECRET || process.env.JWT_ACCESS_SECRET || 'super-secret-interior-design-key-2026',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'super-secret-interior-design-key-2026',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'super-secret-refresh-key-2026',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
};
