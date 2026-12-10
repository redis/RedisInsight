import { isIP } from 'net';
import { checkServerIdentity, PeerCertificate } from 'tls';

/**
 * Cluster nodes that announce only an IP can't match a certificate with DNS
 * names only, so a node reached by IP that fails its own check is checked
 * against the configured database host.
 */
export const checkClusterNodeIdentity = (
  databaseHost: string,
  nodeHost: string,
  cert: PeerCertificate,
): Error | undefined => {
  const error = checkServerIdentity(nodeHost, cert);

  if (!error || !isIP(nodeHost) || isIP(databaseHost)) {
    return error;
  }

  return checkServerIdentity(databaseHost, cert) && error;
};
