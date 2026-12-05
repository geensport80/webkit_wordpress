import { execFileSync } from 'node:child_process';

/**
 * Commit the evidence was produced from.
 * dirty is true when git status --porcelain prints anything.
 * Ignored paths such as .verify/ stay out of that listing.
 * prHeadSha is PR_HEAD_SHA when that value is non-empty, otherwise null.
 *
 * @returns {{ commit: string, prHeadSha: string | null, dirty: boolean }}
 */
export function readRevision() {
  const commit = git(['rev-parse', 'HEAD']);
  const status = git(['status', '--porcelain']);
  if (!/^[0-9a-f]{40}$/.test(commit)) {
    throw new Error(
      `git rev-parse HEAD did not return a commit SHA. Received ${JSON.stringify(commit)}.`,
    );
  }
  return {
    commit,
    prHeadSha: process.env.PR_HEAD_SHA || null,
    dirty: status !== '',
  };
}

/**
 * @param {string[]} args Git arguments.
 * @returns {string} Trimmed stdout.
 */
function git(args) {
  try {
    return execFileSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();
  } catch (error) {
    const stderr = error && error.stderr ? String(error.stderr).trim() : '';
    throw new Error(`git ${args.join(' ')} failed. ${stderr}`.trim());
  }
}
