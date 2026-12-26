#!/usr/bin/env bash
# Run this after placing all files in ./drkc-fam
set -e
cd "$(dirname "$0")"
rm -f drkc-fam.zip
zip -r drkc-fam.zip drkc-fam -x 'drkc-fam/node_modules/*' -x 'drkc-fam/.env' -x 'drkc-fam/data/backups/*'
echo "Created drkc-fam.zip"