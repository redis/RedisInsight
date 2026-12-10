import { PeerCertificate } from 'tls';
import { checkClusterNodeIdentity } from './tls.util';

const DATABASE_HOST = 'redis.example.com';
const NODE_IP = '10.0.0.1';

const certFor = (altName: string): PeerCertificate =>
  ({
    subject: { CN: 'node' },
    subjectaltname: altName,
  }) as unknown as PeerCertificate;

describe('checkClusterNodeIdentity', () => {
  it('should accept a node whose own address matches the certificate', () => {
    expect(
      checkClusterNodeIdentity(
        DATABASE_HOST,
        NODE_IP,
        certFor(`IP Address:${NODE_IP}`),
      ),
    ).toBeUndefined();
  });

  it('should fall back to the database host for a node reached by IP', () => {
    expect(
      checkClusterNodeIdentity(
        DATABASE_HOST,
        NODE_IP,
        certFor(`DNS:${DATABASE_HOST}`),
      ),
    ).toBeUndefined();
  });

  it('should reject a node reached by IP when neither name matches', () => {
    expect(
      checkClusterNodeIdentity(
        DATABASE_HOST,
        NODE_IP,
        certFor('DNS:other.example.com'),
      ),
    ).toMatchObject({ code: 'ERR_TLS_CERT_ALTNAME_INVALID' });
  });

  it('should not fall back for a node reached by hostname', () => {
    expect(
      checkClusterNodeIdentity(
        DATABASE_HOST,
        'node.example.com',
        certFor(`DNS:${DATABASE_HOST}`),
      ),
    ).toMatchObject({ code: 'ERR_TLS_CERT_ALTNAME_INVALID' });
  });

  it('should not fall back when the database host is itself an IP', () => {
    expect(
      checkClusterNodeIdentity(
        '10.0.0.2',
        NODE_IP,
        certFor('IP Address:10.0.0.2'),
      ),
    ).toMatchObject({ code: 'ERR_TLS_CERT_ALTNAME_INVALID' });
  });
});
