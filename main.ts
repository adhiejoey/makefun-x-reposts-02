// main.ts
//
// makefun-x-reposts-02 entry checker.
// Loads POSTS.json from this directory, validates every entry, and prints
// a short human-readable summary of the 15 quote-posts submitted for the
// "most reposts and likes on make.fun's newest X posts" bounty.
//
// Usage: node main.ts
// Exits 0 when every check passes, 1 with a clear message otherwise.
// No network access and no third-party packages — node builtins only.

// SPDX-License-Identifier: MIT

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const EXPECTED_POST_COUNT = 15;
const EXPECTED_PLAY_CODE = "makefun-sherbet-hamlet-wren";
const EXPECTED_COMPETITION = "makefun-x-reposts-02";

const QUOTE_URL_PATTERN = /^https:\/\/x\.com\/WrJoey\/status\/\d+$/;
const SOURCE_URL_PATTERN = /^https:\/\/x\.com\/makefunai\/status\/\d+$/;

type QuotePost = {
  url: string;
  quote_of: string;
};

type PostsFile = {
  competition: string;
  author: string;
  play_code: string;
  posts: QuotePost[];
};

function fail(message: string): never {
  console.error(`Error: ${message}`);
  process.exit(1);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function loadPostsFile(): PostsFile {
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
    fail("POSTS.json must contain a single JSON object");
  }

  const competition = parsed.competition;
  const author = parsed.author;
  const playCode = parsed.play_code;
  const posts = parsed.posts;

  if (typeof competition !== "string" || competition !== EXPECTED_COMPETITION) {
    fail(`competition must be "${EXPECTED_COMPETITION}"`);
  }
  if (typeof author !== "string" || author.trim() === "") {
    fail("author must be a non-empty string");
  }
  if (typeof playCode !== "string" || playCode !== EXPECTED_PLAY_CODE) {
    fail(`play_code must be "${EXPECTED_PLAY_CODE}"`);
  }
  if (!Array.isArray(posts)) {
    fail("posts must be an array");
  }
  if (posts.length !== EXPECTED_POST_COUNT) {
    fail(`expected ${EXPECTED_POST_COUNT} posts, found ${posts.length}`);
  }

  const seenUrls = new Set<string>();
  const seenQuoteOf = new Set<string>();

  for (let index = 0; index < posts.length; index += 1) {
    const entry = posts[index];
    const label = `post #${index + 1}`;
    if (!isRecord(entry)) {
      fail(`${label} must be an object`);
    }
    const url = entry.url;
    const quoteOf = entry.quote_of;
    if (typeof url !== "string" || !QUOTE_URL_PATTERN.test(url)) {
      fail(`${label} has an invalid url (expected https://x.com/WrJoey/status/<digits>)`);
    }
    if (typeof quoteOf !== "string" || !SOURCE_URL_PATTERN.test(quoteOf)) {
      fail(`${label} has an invalid quote_of (expected https://x.com/makefunai/status/<digits>)`);
    }
    if (seenUrls.has(url)) {
      fail(`${label} duplicates the url of an earlier post — every quote-post must be distinct`);
    }
    seenUrls.add(url);
    if (seenQuoteOf.has(quoteOf)) {
      fail(`${label} quotes the same make.fun post as an earlier entry — every quote_of target must be distinct`);
    }
    seenQuoteOf.add(quoteOf);
  }

  return parsed as PostsFile;
}

function printSummary(data: PostsFile): void {
  console.log("make.fun bounty entry");
  console.log(`Competition: ${data.competition}`);
  console.log(`Author: @${data.author}`);
  console.log(`Play code: ${data.play_code}`);
  console.log(`Quote-posts: ${data.posts.length}`);
  const distinctTargets = new Set(data.posts.map((entry) => entry.quote_of)).size;
  console.log(`Distinct make.fun posts quoted: ${distinctTargets}`);
  console.log("");
  data.posts.forEach((entry, index) => {
    console.log(`${index + 1}. ${entry.url} (quotes ${entry.quote_of})`);
  });
}

const data = loadPostsFile();
printSummary(data);
