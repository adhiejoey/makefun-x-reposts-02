// main.ts
//
// makefun-x-reposts-02 entry checker.
// Loads POSTS.json from this directory, validates every entry, and prints
// a short human-readable summary of the quote-posts submitted for the
// "most reposts and likes on make.fun's newest X posts" bounty.
//
// POSTS.json must be exactly {"posts": ["https://x.com/<handle>/status/<id>", ...]}
// — an array of plain string addresses, all from one X account.
//
// Usage: node main.ts
// Exits 0 when every check passes, 1 with a clear message otherwise.
// No network access and no third-party packages — node builtins only.

// SPDX-License-Identifier: MIT

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MIN_POST_COUNT = 1;
const MAX_POST_COUNT = 15;
const EXPECTED_AUTHOR = "WrJoey";
const EXPECTED_PLAY_CODE = "makefun-sherbet-hamlet-wren";
const EXPECTED_COMPETITION = "makefun-x-reposts-02";

const POST_URL_PATTERN = /^https:\/\/x\.com\/WrJoey\/status\/\d+$/;

function fail(message: string): never {
  console.error(`Error: ${message}`);
  process.exit(1);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function loadPostUrls(): string[] {
  const here = dirname(fileURLToPath(import.meta.url));
  const postsPath = join(here, "POSTS.json");

  let raw: string;
  try {
    raw = readFileSync(postsPath, "utf8");
  } catch {
    fail(`could not read ${postsPath} — make sure POSTS.json sits next to main.ts`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    fail("POSTS.json is not valid JSON");
  }

  if (!isRecord(parsed)) {
    fail('POSTS.json must contain a single JSON object of the form {"posts": [...]}');
  }

  const posts = parsed.posts;
  if (!Array.isArray(posts)) {
    fail('POSTS.json must contain a "posts" array of post addresses');
  }
  if (posts.length < MIN_POST_COUNT || posts.length > MAX_POST_COUNT) {
    fail(`expected between ${MIN_POST_COUNT} and ${MAX_POST_COUNT} posts, found ${posts.length}`);
  }

  const seen = new Set<string>();
  for (let index = 0; index < posts.length; index += 1) {
    const label = `post #${index + 1}`;
    const url = posts[index];
    if (typeof url !== "string") {
      fail(`${label} is not a string naming a post — each item must be a post address like "https://x.com/WrJoey/status/<id>"`);
    }
    if (!POST_URL_PATTERN.test(url)) {
      fail(`${label} has an invalid address (expected https://x.com/WrJoey/status/<digits>)`);
    }
    if (seen.has(url)) {
      fail(`${label} duplicates the address of an earlier post — every quote-post must be distinct`);
    }
    seen.add(url);
  }

  return posts as string[];
}

function printSummary(urls: string[]): void {
  console.log("make.fun bounty entry");
  console.log(`Competition: ${EXPECTED_COMPETITION}`);
  console.log(`Author: @${EXPECTED_AUTHOR}`);
  console.log(`Play code: ${EXPECTED_PLAY_CODE}`);
  console.log(`Quote-posts: ${urls.length}`);
  console.log("");
  urls.forEach((url, index) => {
    console.log(`${index + 1}. ${url}`);
  });
}

const urls = loadPostUrls();
printSummary(urls);
