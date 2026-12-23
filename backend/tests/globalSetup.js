import { execSync } from 'node:child_process';

export default function setup() {
  execSync('npx prisma migrate deploy', {
    env: { ...process.env, DATABASE_URL: 'postgresql://properti:properti@localhost:5432/properti_test' },   // URL database tes
    stdio: 'inherit',
  });
}