import path from 'path'
import webpack from 'webpack'
import { merge } from 'webpack-merge'
import { toString } from 'lodash'
import { BundleAnalyzerPlugin } from 'webpack-bundle-analyzer'
import { sentryWebpackPlugin } from '@sentry/webpack-plugin'
import baseConfig from './webpack.config.base'
import DeleteSourceMaps from '../scripts/DeleteSourceMaps'
import { version } from '../redisinsight/package.json'
import webpackPaths from './webpack.paths'

DeleteSourceMaps()

// rimraf has no types; require keeps it `any` (configs/ is not type-strict here)
const rimraf = require('rimraf')
// Hidden main-process source maps emitted for upload; must never ship.
const MAIN_SOURCE_MAPS_GLOB = './redisinsight/dist/main/**/*.js.map'

// Generate source maps when debugging the prod bundle, or when uploading them
// to Sentry (the upload plugin below deletes them again so they never ship).
// Mirror the runtime/booleanEnv semantics ('true' OR '1') so RI_SENTRY_ENABLED=1
// builds still generate + upload (then delete) source maps.
const shouldUploadSourceMaps =
  !!process.env.RI_SENTRY_AUTH_TOKEN &&
  ['true', '1'].includes(process.env.RI_SENTRY_ENABLED ?? '')
const devtoolsConfig =
  process.env.DEBUG_PROD === 'true' || shouldUploadSourceMaps
    ? {
        devtool: 'source-map',
      }
    : {}

export default merge(baseConfig, {
  ...devtoolsConfig,

  mode: 'development',

  target: 'electron-main',

  entry: {
    main: path.join(webpackPaths.desktopPath, 'index.ts'),
    preload: path.join(webpackPaths.desktopPath, 'preload.ts'),
  },

  output: {
    path: webpackPaths.distMainPath,
    filename: '[name].js',
    library: {
      type: 'umd',
    },
  },

  // optimization: {
  //   minimizer: [
  //     new TerserPlugin({
  //       parallel: true,
  //     }),
  //   ],
  // },

  plugins: [
    new BundleAnalyzerPlugin({
      analyzerMode:
        process.env.OPEN_ANALYZER === 'true' ? 'server' : 'disabled',
      openAnalyzer: process.env.OPEN_ANALYZER === 'true',
    }),

    new webpack.EnvironmentPlugin({
      NODE_ENV: 'production',
      DEBUG_PROD: false,
      START_MINIMIZED: false,
      RI_APP_TYPE: process.env.RI_APP_TYPE || 'ELECTRON',
      RI_SENTRY_ENABLED: process.env.RI_SENTRY_ENABLED || '',
      RI_SENTRY_DSN: process.env.RI_SENTRY_DSN || '',
      RI_SENTRY_ENVIRONMENT: process.env.RI_SENTRY_ENVIRONMENT || 'development',
      RI_AUTO_BOOTSTRAP: 'false',
      RI_SERVER_TLS_CERT: process.env.RI_SERVER_TLS_CERT || '',
      RI_SERVER_TLS_KEY: process.env.RI_SERVER_TLS_KEY || '',
      RI_SERVE_STATICS: false,
      RI_APP_FOLDER_NAME: process.env.RI_APP_FOLDER_NAME || '',
      RI_UPGRADES_LINK: process.env.RI_UPGRADES_LINK || '',
      RI_DISABLE_AUTO_UPGRADE: process.env.RI_DISABLE_AUTO_UPGRADE || 'false',
      RI_ANALYTICS_START_EVENTS: 'true',
      RI_APP_HOST: '127.0.0.1',
      RI_BUILD_TYPE: 'ELECTRON',
      RI_APP_VERSION: version,
      RI_APP_BUILD_COMMIT_SHA: process.env.RI_APP_BUILD_COMMIT_SHA || '',
      RI_SHOW_BUILD_COMMIT_SHA: process.env.RI_SHOW_BUILD_COMMIT_SHA || 'false',
      RI_SEGMENT_WRITE_KEY:
        'RI_SEGMENT_WRITE_KEY' in process.env
          ? process.env.RI_SEGMENT_WRITE_KEY
          : 'SOURCE_WRITE_KEY',
      RI_CONNECTIONS_TIMEOUT_DEFAULT:
        'RI_CONNECTIONS_TIMEOUT_DEFAULT' in process.env
          ? process.env.RI_CONNECTIONS_TIMEOUT_DEFAULT
          : toString(30 * 1000), // 30 sec
      RI_SSH_KEEPALIVE_INTERVAL:
        'RI_SSH_KEEPALIVE_INTERVAL' in process.env
          ? process.env.RI_SSH_KEEPALIVE_INTERVAL
          : toString(30 * 1000), // 30 sec
      RI_SSH_KEEPALIVE_COUNT_MAX:
        'RI_SSH_KEEPALIVE_COUNT_MAX' in process.env
          ? process.env.RI_SSH_KEEPALIVE_COUNT_MAX
          : toString(3),
      // cloud auth
      RI_CLOUD_IDP_AUTHORIZE_URL:
        'RI_CLOUD_IDP_AUTHORIZE_URL' in process.env
          ? process.env.RI_CLOUD_IDP_AUTHORIZE_URL
          : '',
      RI_CLOUD_IDP_TOKEN_URL:
        'RI_CLOUD_IDP_TOKEN_URL' in process.env
          ? process.env.RI_CLOUD_IDP_TOKEN_URL
          : '',
      RI_CLOUD_IDP_REVOKE_TOKEN_URL:
        'RI_CLOUD_IDP_REVOKE_TOKEN_URL' in process.env
          ? process.env.RI_CLOUD_IDP_REVOKE_TOKEN_URL
          : '',
      RI_CLOUD_IDP_ISSUER:
        'RI_CLOUD_IDP_ISSUER' in process.env
          ? process.env.RI_CLOUD_IDP_ISSUER
          : '',
      RI_CLOUD_IDP_CLIENT_ID:
        'RI_CLOUD_IDP_CLIENT_ID' in process.env
          ? process.env.RI_CLOUD_IDP_CLIENT_ID
          : '',
      RI_CLOUD_IDP_REDIRECT_URI:
        'RI_CLOUD_IDP_REDIRECT_URI' in process.env
          ? process.env.RI_CLOUD_IDP_REDIRECT_URI
          : '',
      RI_CLOUD_IDP_GOOGLE_ID:
        'RI_CLOUD_IDP_GOOGLE_ID' in process.env
          ? process.env.RI_CLOUD_IDP_GOOGLE_ID
          : '',
      RI_CLOUD_IDP_GH_ID:
        'RI_CLOUD_IDP_GH_ID' in process.env
          ? process.env.RI_CLOUD_IDP_GH_ID
          : '',
      RI_CLOUD_API_URL:
        'RI_CLOUD_API_URL' in process.env ? process.env.RI_CLOUD_API_URL : '',
      RI_CLOUD_CAPI_URL:
        'RI_CLOUD_CAPI_URL' in process.env ? process.env.RI_CLOUD_CAPI_URL : '',
      RI_CLOUD_API_TOKEN:
        'RI_CLOUD_API_TOKEN' in process.env
          ? process.env.RI_CLOUD_API_TOKEN
          : '',
      RI_AI_CONVAI_TOKEN:
        'RI_AI_CONVAI_TOKEN' in process.env
          ? process.env.RI_AI_CONVAI_TOKEN
          : '',
      RI_AI_QUERY_USER:
        'RI_AI_QUERY_USER' in process.env ? process.env.RI_AI_QUERY_USER : '',
      RI_AI_QUERY_PASS:
        'RI_AI_QUERY_PASS' in process.env ? process.env.RI_AI_QUERY_PASS : '',
      RI_FEATURES_CONFIG_URL:
        'RI_FEATURES_CONFIG_URL' in process.env
          ? process.env.RI_FEATURES_CONFIG_URL
          : '',
    }),

    new webpack.DefinePlugin({
      'process.type': '"browser"',
    }),

    // Upload Electron-main source maps to Sentry (debug IDs match bundle↔map),
    // then delete them so they never ship inside the app. Gated on
    // shouldUploadSourceMaps (Sentry enabled + auth token).
    ...(shouldUploadSourceMaps
      ? [
          sentryWebpackPlugin({
            org: process.env.RI_SENTRY_ORG,
            project: process.env.RI_SENTRY_PROJECT,
            authToken: process.env.RI_SENTRY_AUTH_TOKEN,
            // dist labels the source-map bundle by build OS; inject: false
            // keeps release/dist on the uploaded bundle only (set in
            // Sentry.init), not on events.
            release: { name: version, dist: process.platform, inject: false },
            sourcemaps: {
              filesToDeleteAfterUpload: [MAIN_SOURCE_MAPS_GLOB],
            },
            telemetry: false,
            // A failed upload must not fail the build — but the maps are already
            // emitted and `filesToDeleteAfterUpload` only runs on success, so
            // delete them here too, or a failed upload would ship the maps.
            errorHandler: (err) => {
              // eslint-disable-next-line no-console
              console.warn(
                '[Sentry] main source-map upload failed (continuing):',
                err.message,
              )
              rimraf.sync(MAIN_SOURCE_MAPS_GLOB)
            },
          }),
        ]
      : []),
  ],

  /**
   * Disables webpack processing of __dirname and __filename.
   * If you run the bundle in node.js it falls back to these values of node.js.
   * https://github.com/webpack/webpack/issues/2010
   */
  node: {
    __dirname: false,
    __filename: false,
  },
})
