#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(scriptDir, '..');

const args = process.argv.slice(2);
let joinCode = '';
let remoteUrl = 'https://open-tutor.pages.dev';
let statusFilter = 'approved';
let dryRun = false;

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--code' && args[i + 1]) {
    joinCode = args[++i].trim().toUpperCase();
  } else if (args[i] === '--local') {
    remoteUrl = 'http://127.0.0.1:8788';
  } else if (args[i] === '--all') {
    statusFilter = 'all';
  } else if (args[i] === '--dry-run') {
    dryRun = true;
  }
}

if (!joinCode) {
  // Try reading join code from local storage or environment
  joinCode = process.env.OPENTUTOR_JOIN_CODE || '';
}

if (!joinCode) {
  console.log(`
Usage: node scripts/pull-proposals.mjs --code <JOIN_CODE> [--all] [--local] [--dry-run]

Pulls approved curriculum proposals from Cloudflare and writes them back
to the local repository files as suggested PR modifications.

Options:
  --code <JOIN_CODE>   School join code (e.g. OAK-1002)
  --all                Pull all proposals (pending & approved)
  --dry-run            Show proposed changes without writing to disk
  --local              Connect to local wrangler dev server
`);
  process.exit(1);
}

async function main() {
  console.log(`🛰️ Fetching curriculum proposals from ${remoteUrl} for school "${joinCode}" (status: ${statusFilter})…`);

  const endpoint = `${remoteUrl}/api/curriculum/export?joinCode=${encodeURIComponent(joinCode)}&status=${encodeURIComponent(statusFilter)}`;
  const res = await fetch(endpoint, {
    headers: {
      'X-Classroom-Code': joinCode,
      'Accept': 'application/json',
    },
  });

  if (!res.ok) {
    const text = await res.text();
    console.error(`❌ Error fetching proposals (${res.status}): ${text}`);
    process.exit(1);
  }

  const data = await res.json();
  const proposals = data.proposals || [];

  if (proposals.length === 0) {
    console.log(`ℹ️ No ${statusFilter} curriculum proposals found on Cloudflare for school "${joinCode}".`);
    return;
  }

  console.log(`📋 Found ${proposals.length} proposal(s) on Cloudflare:\n`);

  let appliedCount = 0;
  for (const prop of proposals) {
    const targetFile = path.resolve(repoRoot, prop.assignment_path);
    console.log(`• [${prop.status.toUpperCase()}] ${prop.title}`);
    console.log(`  Path: ${prop.assignment_path}`);
    console.log(`  Proposed by: ${prop.proposed_by} on ${new Date(prop.created_at).toLocaleDateString()}`);
    console.log(`  Summary: ${prop.summary || 'No summary'}`);

    if (!existsSync(targetFile)) {
      console.warn(`  ⚠️ Target file does not exist locally: ${targetFile} (skipping write)`);
      continue;
    }

    if (dryRun) {
      console.log(`  [DRY RUN] Would write ${prop.proposed_content.length} bytes to ${targetFile}\n`);
      continue;
    }

    await writeFile(targetFile, prop.proposed_content, 'utf8');
    console.log(`  ✓ Written to ${prop.assignment_path}\n`);
    appliedCount++;
  }

  if (!dryRun && appliedCount > 0) {
    console.log(`✨ Successfully wrote ${appliedCount} proposal(s) to local repository.`);
    console.log(`👉 You can now run:\n   git status\n   git diff\n   git checkout -b update-curriculum && git commit -am "Apply curriculum proposals from school ${joinCode}"\n`);
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
