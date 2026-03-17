@echo off
echo Starting backend verification...
call npm install
call npx prisma generate
call npx prisma db push --accept-data-loss
call npx ts-node prisma/seed.ts
echo Backend verification complete!
