#!/bin/sh
set -e
npx prisma migrate deploy
npx prisma db seed
node server.js
