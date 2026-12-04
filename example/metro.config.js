const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const projectRoot = __dirname;
const libraryRoot = path.resolve(projectRoot, '..');

const config = getDefaultConfig(projectRoot);

// Let Metro see the library source one folder up
config.watchFolders = [libraryRoot];

// Resolve every package from the example first, so the library source and
// the app share one copy of react and react-native
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(libraryRoot, 'node_modules'),
];
config.resolver.disableHierarchicalLookup = true;

module.exports = config;
