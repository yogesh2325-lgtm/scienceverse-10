#!/usr/bin/env node
'use strict';

const { hashPassword } = require('../api/_lib/security');

const pwd = process.argv[2];
if (!pwd || pwd.length < 8) {
  console.error('Usage: node scripts/hash-password.js "<YourStrongPassword>" (minimum 8 characters)');
  process.exit(1);
}

const hash = hashPassword(pwd);
console.log('\nCopy this value into Vercel Environment Variables as MASTER_PASSWORD_HASH:\n');
console.log(hash);
console.log('');
