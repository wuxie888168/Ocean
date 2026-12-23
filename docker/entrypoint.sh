#!/bin/sh
set -e
prisma migrate deploy
prisma db seed
node server.js
