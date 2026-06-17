const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Ignorer react-native-svg
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'react-native-svg' || moduleName.includes('react-native-svg')) {
    return {
      type: 'sourceFile',
      filePath: require.resolve('./src/mocks/empty.js'),
    };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
