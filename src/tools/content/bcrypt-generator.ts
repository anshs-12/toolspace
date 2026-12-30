import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'Bcrypt hash generator and verifier',
  lede: 'Hash a password with bcrypt, or check a password against an existing bcrypt hash. It runs in your browser: the password is never uploaded, stored or logged, which is the only safe way to use a tool like this.',
  steps: [
    { title: 'Type the password', body: 'It stays in this tab, in memory only. Nothing is saved to disk or sent anywhere.' },
    { title: 'Pick a cost', body: '12 rounds is a sane default today. Each extra round doubles the hashing time for you and for anyone guessing.' },
    { title: 'Generate or verify', body: 'Copy the $2b$ hash into your database or config, or paste an existing hash to check whether the password matches it.' },
  ],
  faq: [
    { q: 'Is it safe to type a real password here?', a: 'The hashing runs in your browser with the open-source bcryptjs library; the password never leaves the tab and is not stored. Still, for production secrets prefer hashing on your own server — use this for development, seeding and checking.' },
    { q: 'What cost factor should I use?', a: '12 is a common default in 2026. Raise it as hardware gets faster: the goal is roughly 250ms per hash on your server. The cost is recorded inside the hash itself, so old hashes keep verifying.' },
    { q: 'Why does the same password give a different hash every time?', a: 'bcrypt mixes in a random salt, stored inside the hash string. Two hashes of one password differ, and both verify. That is the point: identical passwords do not look identical in a leaked database.' },
    { q: 'What is the 72-byte limit?', a: 'bcrypt only uses the first 72 bytes of a password; anything after that is ignored. Very long passphrases still work, but the extra characters add no strength. This page warns you when you pass the limit.' },
    { q: 'Bcrypt, Argon2 or SHA-256 for passwords?', a: 'Never plain SHA-256: it is far too fast, so guesses are cheap. Argon2id is the current first choice where available; bcrypt is the widely supported, battle-tested option and remains a sound choice.' },
  ],
  example: {
    intro: 'One password, hashed at cost 10. Your hash will differ because the salt is random.',
    inputLabel: 'password',
    input: 'correct horse battery staple',
    outputLabel: 'hash',
    output: '$2b$10$…(53 characters of salt and hash)',
    note: 'Paste the hash into the verify box with the same password and it matches; change one letter and it does not.',
  },
  mistakes: [
    { title: 'Hashing passwords with SHA-256 or MD5', body: 'Fast hashes let an attacker try billions of guesses. Password storage needs a deliberately slow, salted hash: bcrypt, Argon2id or scrypt.' },
    { title: 'Storing the salt separately', body: 'The salt and cost are already inside the $2b$ string. Store the whole string in one column and pass it back to verify.' },
    { title: 'Setting the cost once and forgetting it', body: 'Hardware improves. Re-hash at a higher cost when a user next logs in, so stored hashes keep up.' },
  ],
  related: ['hash-generator', 'password-generator', 'jwt-decoder', 'uuid-generator'],
};

export default content;
