#!/bin/bash
cd /home/z/my-project
(sleep 6; node scripts/warm.mjs) &
exec node_modules/.bin/next dev -p 3000
