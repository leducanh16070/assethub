import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import helmet from 'helmet';
import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as https from 'https';

dotenv.config();

async function bootstrap() {
  const logger = new Logger('NestBootstrap');
  const port = process.env.PORT || 3001;
  const globalPrefix = process.env.GLOBAL_PREFIX || 'api';
  const apiVersion = process.env.API_VERSION || 'v1';

  // TLS 1.3 Option Enforcements if certificates exist
  let nestOptions = {};
  const sslKeyPath = process.env.SSL_KEY_PATH;
  const sslCertPath = process.env.SSL_CERT_PATH;
  
  if (sslKeyPath && sslCertPath && fs.existsSync(sslKeyPath) && fs.existsSync(sslCertPath)) {
    logger.log('SSL configuration parsed. Enabling secure HTTPS listener (Supporting TLS 1.3 only)');
    const httpsOptions = {
      key: fs.readFileSync(sslKeyPath),
      cert: fs.readFileSync(sslCertPath),
      // Force TLS 1.3 and drop support for obsolete SSL/TLS protocols
      minVersion: 'TLSv1.3',
      ciphers: 'TLS_AES_256_GCM_SHA384:TLS_CHACHA20_POLY1305_SHA256'
    };
    nestOptions = { httpsOptions };
  } else {
    logger.warn('SSL/TLS certificates was not located or missing in environmental configurations. Listening on standard HTTP.');
  }

  // Create Application Object
  const app = await NestFactory.create(AppModule, nestOptions);

  // 1. Helmet Middlewares for Security Headers and XSS vulnerabilities mitigation
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "https:"],
        scriptSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
      }
    },
    referrerPolicy: { policy: 'same-origin' }
  }));

  // 2. Cross-Origin Resource Sharing (CORS) Configuration via environment whitelist
  const allowedOriginsString = process.env.ALLOWED_CORS_ORIGINS || 'http://localhost:3000';
  const corsWhitelist = allowedOriginsString.split(',').map(origin => origin.trim());
  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || corsWhitelist.indexOf(origin) !== -1 || process.env.NODE_ENV === 'development') {
        callback(null, true);
      } else {
        logger.error(`Blocked CORS access from unverified origin: ${origin}`);
        callback(new Error('Blocked CORS access by system security policies.'));
      }
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
    allowedHeaders: 'Content-Type, Authorization, x-requester-id',
  });

  // 3. Routing configurations, Api Version prefixes
  app.setGlobalPrefix(`${globalPrefix}/${apiVersion}`);

  // 4. Global Validation pipes utilizing class-validator with sanitizing settings
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true, // strip parameters not matching the target DTO properties
    forbidNonWhitelisted: true, // reject requests containing unconfigured properties
    transform: true, // automatic primitive converters (e.g. string numbers to Javascript floats)
    disableErrorMessages: process.env.NODE_ENV === 'production', // protect internals leakage in prod
  }));

  // 5. Global Filter & Interceptor Registrations
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new TransformInterceptor());

  // 6. Swagger Auto documentation Generator (OpenAPI 3.0 specification)
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Asset Hub Enterprise API Gateway')
    .setDescription('Secure, production-ready RESTful gateway and financial core manager endpoints for Asset Hub asset management & private trusts.')
    .setVersion('1.0.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'JWT-Auth',
    )
    .build();

  const mockOpenApiDoc = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('swagger', app, mockOpenApiDoc);

  await app.listen(port, '0.0.0.0');
  logger.log(`Nest Backend engine initialized on port: ${port}`);
  logger.log(`API documentation available at http://localhost:${port}/swagger`);
}

bootstrap();
