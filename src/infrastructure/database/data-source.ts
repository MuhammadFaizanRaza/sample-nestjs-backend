import { DataSource, DataSourceOptions } from 'typeorm';
import { config } from 'dotenv';

config();

/**
 * TypeORM DataSource Configuration
 * Used for migrations and CLI commands
 */
export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  ssl: process.env.DB_SSL_ENABLED === 'true' ? { rejectUnauthorized: false } : false,
  synchronize: false, // Never use in production
  logging: process.env.DB_LOGGING === 'true',
  entities: [__dirname + '/entities/**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/migrations/**/*{.ts,.js}'],
  migrationsTableName: 'migrations',
  poolSize: parseInt(process.env.DB_MAX_CONNECTIONS || '100', 10),
};

const dataSource = new DataSource(dataSourceOptions);

export default dataSource;
