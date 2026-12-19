// Lets a user type "SampleWebsite", "www.SampleWebsite.com" or even
// "http://SampleWebsite.com/" and get one clean lowercase host name back.
// A name with no dot gets ".test" added (a reserved test-only ending).
export function normalizeDomain(raw: string): string {
  let d = raw.trim().toLowerCase();
  d = d.replace(/^[a-z]+:\/\//, '').replace(/\/.*$/, '').replace(/:\d+$/, '');
  if (d && !d.includes('.')) d = `www.${d}.test`;
  return d;
}

// Same rules the server enforces (letters, digits, hyphens; labels split by dots).
export function isValidDomain(d: string): boolean {
  return /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(d);
}
