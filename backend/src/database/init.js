/**
 * Database Initialization Script
 * Run this to create database tables
 *
 * Usage:
 *   node src/database/init.js           - Create tables
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mysql from 'mysql2/promise';
import 'dotenv/config';

// ESM equivalent van __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    multipleStatements: true
};

async function runMigration(connection, filePath) {
    const sql = fs.readFileSync(filePath, 'utf8');
    console.log(`Running migration: ${path.basename(filePath)}`);
    await connection.query(sql);
    console.log(`✓ Migration completed: ${path.basename(filePath)}`);
}

async function initDatabase() {
    let connection;

    try {
        console.log('Connecting to MariaDB...');
        connection = await mysql.createConnection(dbConfig);
        console.log('✓ Connected to MariaDB\n');

        // Run migrations
        const migrationsDir = path.join(__dirname, 'migrations');
        const migrationFiles = fs.readdirSync(migrationsDir)
            .filter(f => f.endsWith('.sql'))
            .sort();

        console.log('Running migrations...');
        for (const file of migrationFiles) {
            await runMigration(connection, path.join(migrationsDir, file));
        }

        console.log('\n✓ Database initialization complete!');
        console.log(`  Database: ${process.env.DB_NAME || 'studymemora'}`);
        console.log(`  Host: ${dbConfig.host}:${dbConfig.port}`);

    } catch (error) {
        console.error('✗ Database initialization failed:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

initDatabase();

