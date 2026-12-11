export function publicAddress(candidate: string) {
  try {
    const url = new URL(candidate);
    const host = url.hostname.replace(/\.$/, '');
    if (url.protocol !== 'https:' || !host.includes('.') || host.endsWith('.localhost')
      || host.endsWith('.local') || host.endsWith('.test') || host.endsWith('.invalid')
      || /^\d+(?:\.\d+){3}$/.test(host) || url.username || url.password) return '';
    return new URL('/', url.origin).href;
  } catch { return ''; }
}

export function releaseAddress(override = '', vercelHost = '') {
  return publicAddress(override) || publicAddress('https://' + vercelHost);
}
