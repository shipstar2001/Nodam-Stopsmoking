import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  appName: 'nodaam',
  permissions: [],
  navigationBar: { withBackButton: true, withHomeButton: false, withTitle: true, transparentBackground: false, theme: 'light' },
  webView: {
    bounces: false,
    allowsBackForwardNavigationGestures: true,
    pullToRefreshEnabled: false,
    overScrollMode: 'never',
    mediaPlaybackRequiresUserAction: true,
    allowsInlineMediaPlayback: false,
  },
  webBundleDir: 'dist',
});
