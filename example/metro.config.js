const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const pak = require('../package.json');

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

// Point the package name at the library source, so edits show up live
config.resolver.extraNodeModules = {
  [pak.name]: path.resolve(libraryRoot, pak.source),
};

module.exports = config;
