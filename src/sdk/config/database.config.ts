import { TypeOrmModuleOptions } from "@nestjs/typeorm";
import { registerAs } from "@nestjs/config";
import * as dotenv from "dotenv";
dotenv.config();

const {
  DATABASE_HOST,
  DATABASE_PORT,
  DATABASE_USERNAME,
  DATABASE_PASSWORD,
  DATABASE_NAME,
  DATABASE_SCHEMA,
  NODE_ENV,
  DATABASE_SYNCHRONIZE,
  DATABASE_LOGGING,
  DATABASE_SSL,
} = process.env;

const isProduction = NODE_ENV === "production";
const isTest = NODE_ENV === "test";

export default registerAs("database", (): TypeOrmModuleOptions => {
  const baseConfig: TypeOrmModuleOptions = {
    type: "postgres",
    host: DATABASE_HOST || "localhost",
    port: DATABASE_PORT ? parseInt(DATABASE_PORT, 10) : 5432,
    username: DATABASE_USERNAME || "postgres",
    password: DATABASE_PASSWORD || "password",
    database: DATABASE_NAME || "properties_local",
    schema: DATABASE_SCHEMA || "public",
    autoLoadEntities: true,
    migrations: [],
    subscribers: [],
    synchronize: true,
    extra: {
      dbExtensions: ["ltree"],
    },
    logging: DATABASE_LOGGING === "true" || !isProduction,
    migrationsRun: isProduction,
    cache: isProduction ? { duration: 30000 } : false,
  };

  // Add SSL options for production environments (e.g. Heroku, AWS RDS)
  if (isProduction && DATABASE_SSL === "true") {
    return {
      ...baseConfig,
      ssl: {
        rejectUnauthorized: false,
      },
    };
  }

  return baseConfig;
});
