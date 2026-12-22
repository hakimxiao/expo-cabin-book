const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");
const { withNativewind } = require("nativewind/metro");

/** @type {import('expo/metro-config').MetroConfig} */
const baseConfig = getDefaultConfig(__dirname);
const config = withNativewind(baseConfig);

// react-native-css@3.1.0-rc.0 redirects "react-native" to its components shim,
// which omits React Native 0.88's AssetRegistry export and breaks expo-asset,
// expo-font, and expo-symbols on Android. Route native requests through a shim
// that preserves all react-native getters alongside react-native-css components.
const shimPath = path.resolve(__dirname, "src/lib/react-native-css-shim.cjs");
const rncssPkgDir = path.dirname(
  require.resolve("react-native-css/package.json"),
);
const rncssComponentsFiles = new Set([
  path.join(rncssPkgDir, "dist", "module", "components", "index.cjs"),
  path.join(rncssPkgDir, "dist", "commonjs", "components", "index.cjs"),
  path.join(rncssPkgDir, "src", "components", "index.cts"),
]);
const nativewindResolveRequest = config.resolver.resolveRequest;
const baseResolveRequest = baseConfig.resolver?.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (path.resolve(context.originModulePath) === shimPath) {
    const fallback = baseResolveRequest ?? context.resolveRequest;
    return fallback(context, moduleName, platform);
  }

  const resolution = nativewindResolveRequest(context, moduleName, platform);
  if (
    platform !== "web" &&
    resolution.type === "sourceFile" &&
    rncssComponentsFiles.has(path.resolve(resolution.filePath))
  ) {
    return { type: "sourceFile", filePath: shimPath };
  }
  return resolution;
};

module.exports = config;
