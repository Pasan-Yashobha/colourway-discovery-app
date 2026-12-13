export const API_ERRORS = {
  network: "Can't reach the server. Check your connection and try again.",
  timeout: 'The server took too long to respond. Please try again.',
  server: 'The server had a problem. Please try again in a moment.',
  badResponse: 'The server sent something we could not read. Please try again.',
  generic: 'Something went wrong. Please try again.',
} as const;
