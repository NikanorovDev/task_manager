/* eslint-env node */

const { configure } = require("quasar/wrappers");

module.exports = configure(function (/* ctx */) {
  return {
    boot: [],

    css: ["app.scss"],

    extras: ["material-icons"],

    build: {
      target: {
        browser: ["es2019", "edge88", "firefox78", "chrome87", "safari13.1"],
        node: "node16",
      },
      vueRouterMode: "hash",
      publicPath: "/task-tracker/",
    },

    devServer: {
      open: true,
      port: 9000,
       headers: {
    'Content-Security-Policy': "default-src 'self'; connect-src 'self' ws://localhost:* http://localhost:3001; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:;"
  }
    },

    framework: {
      plugins: ["Notify", "Dialog"],

      config: {
        brand: {
          primary: "#1976D2",
          secondary: "#26A69A",
          accent: "#9C27B0",
          dark: "#1d1d1d",
          positive: "#21BA45",
          negative: "#C10015",
          info: "#31CCEC",
          warning: "#F2C037",
        },
      },
    },

    animations: [],

    ssr: {
      pwa: false,
      prodPort: 3000,
      middlewares: ["render"],
    },

    pwa: {
      workboxMode: "generateSW",
      injectPwaMetaTags: true,
      swFilename: "sw.js",
      manifestFilename: "manifest.json",
      useCredentialsForManifestTag: false,
    },

    cordova: {},
    capacitor: {
      hideSplashscreen: true,
    },

    electron: {
      bundler: "packager",
      packager: {},
      builder: {
        appId: "task-tracker",
      },
    },
  };
});
