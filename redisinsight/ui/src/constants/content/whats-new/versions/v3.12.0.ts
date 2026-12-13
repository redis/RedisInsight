import { WhatsNewVersion, WhatsNewVersionType } from '../types'

export const version3120: WhatsNewVersion = {
  version: '3.12.0',
  releaseDate: '2026-12-14',
  type: WhatsNewVersionType.Minor,
  cards: [
    {
      id: 'rdi-pipeline-v2',
      title: 'New RDI pipeline experience',
      body: 'Redis Data Integration 1.16.0 and later use the new pipeline page, with a single breadcrumb and support for the light and dark themes.',
      location: 'Redis Data Integration - open a pipeline',
    },
    {
      id: 'ssh-keepalive',
      tag: 'Improved',
      title: 'SSH keepalive',
      body: 'Keep idle SSH tunnels open through NAT and firewall timeouts. Turn it on, and set the interval and retries, in Advanced settings. It is off by default.',
      location: 'Settings - Advanced',
    },
    {
      id: 'more-improvements',
      tag: 'Improved',
      title: 'Security updates and fixes',
      body: 'Updated dependencies and bundled runtimes, a more resilient SSH tunnel connection, and certificate verification for TLS clusters that announce IP addresses.',
    },
  ],
}
