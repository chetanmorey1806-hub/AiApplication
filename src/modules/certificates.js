// A student's certificates: those issued by the admin, plus the two samples of the demo student.
import { certificates as samples } from '../data/mock.js';
import { issuedCertificates } from '../services/platform.js';

export function certificatesOf(user) {
  const issued = issuedCertificates(user);
  return user.id === 1 ? [...issued.filter((c) => !samples.some((s) => s.id === c.id)), ...samples] : issued;
}
