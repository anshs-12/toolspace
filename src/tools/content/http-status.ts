import type { ToolContent } from '../content';

const content: ToolContent = {
  h1: 'HTTP status codes',
  lede: 'Every registered HTTP status code, from 100 Continue to 511, with what it means and when to send it. Search by number or words, filter by class, and link straight to any code.',
  steps: [
    { title: 'Search or filter', body: 'Type a number (404, or 40 for all 40x codes) or words like “redirect” or “rate limit”. Or pick a class: 1xx to 5xx.' },
    { title: 'Read the entry', body: 'Each code has a plain explanation, when to use it, the document that defines it, and whether responses are cacheable by default.' },
    { title: 'Copy, link or download', body: 'Copy the code line, or link to it with the code as the anchor, like /http-status-codes/#404. The CSV and JSON buttons download the whole list.' },
  ],
  faq: [
    { q: 'What’s the difference between 401 and 403?', a: '401 Unauthorized means the request has no valid credentials: log in and try again. 403 Forbidden means the server knows who you are (or doesn’t care) and still refuses; logging in again won’t help.' },
    { q: 'Should I use 301 or 308, 302 or 307?', a: '301 and 302 let clients change a POST into a GET when following the redirect; 308 and 307 require the same method and body. For ordinary page redirects 301 and 302 work fine; for APIs that redirect POST or PUT, use 308 or 307.' },
    { q: 'What does “cacheable by default” mean?', a: 'RFC 9110 lets caches store responses with these codes and reuse them for a while even without explicit Cache-Control or Expires headers. Other codes are only cached when headers say so.' },
    { q: 'When should an API return 400 versus 422?', a: '400 is for requests that can’t be read at all, like broken JSON. 422 is for a well-formed request whose content fails validation, like a missing required field. Many APIs use 400 for both, which is also fine.' },
    { q: 'Can I download the whole list?', a: 'Yes. CSV downloads every code with its meaning, when to use it and the document that defines it, ready for a spreadsheet. JSON downloads the same fields as JSON. Both files are built in your browser, so nothing is uploaded.' },
    { q: 'Is 418 a real status code?', a: '418 I’m a teapot came from an April Fools’ joke RFC in 1998. It was never a real HTTP code, but RFC 9110 reserves the number so it isn’t reused.' },
    { q: 'What do 502, 503 and 504 mean?', a: 'All three are gateway failures. 502 Bad Gateway: the upstream server sent an invalid response. 503 Service Unavailable: the server is overloaded or down for maintenance, often with a Retry-After header. 504 Gateway Timeout: the upstream took too long to answer.' },
    { q: '404 or 410 for a deleted page?', a: '404 Not Found says the page is not there now; search engines keep checking for a while. 410 Gone says it was removed on purpose and is not coming back, so it drops out of indexes faster.' },
    { q: '200, 201 or 204 after creating something?', a: '201 Created when a POST made a new resource, ideally with a Location header pointing at it. 204 No Content when the request worked and there is nothing to send back, like a DELETE. 200 when you return a body.' },
  ],
  example: {
    intro: 'Typing a number finds codes by how they start, so 42 lists every 42x code. Words search the names and explanations: “rate limit” finds 429.',
    inputLabel: 'search',
    input: '42',
    outputLabel: 'codes found',
    output: "421 Misdirected Request\n422 Unprocessable Content\n423 Locked\n424 Failed Dependency\n425 Too Early\n426 Upgrade Required\n428 Precondition Required\n429 Too Many Requests",
    note: '427 is missing because it was never assigned.',
  },
  mistakes: [
    { title: '200 with an error message', body: 'Sending 200 OK with {"error": "not found"} in the body hides failures from clients, caches and monitoring. Use the matching 4xx or 5xx code.' },
    { title: '404 for “not logged in”', body: 'Use 401 when credentials are missing, so clients know to authenticate. 404 is fine for hiding a resource someone may not know exists.' },
    { title: 'Redirecting forms with 301', body: 'Browsers turn a redirected POST into a GET with 301 and 302, so the form data is lost. Use 303 after handling a POST, or 307/308 to resend it.' },
    { title: '500 for bad input', body: '5xx means the server failed. If the client sent something invalid, return a 4xx so it knows to fix the request rather than retry.' },
  ],
  sources: [
    { title: 'RFC 9110: HTTP Semantics', url: 'https://datatracker.ietf.org/doc/html/rfc9110', about: 'the official meaning of each status code' },
    { title: 'HTTP response status codes on MDN', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status', about: 'browser behavior and examples for each code' },
  ],
  related: ['url-encoder', 'jwt-decoder', 'json-formatter', 'robots-txt', 'csp-builder'],
};

export default content;
