"use strict";

// Re-exports all lazy getters from react-native (including AssetRegistry added
// in React Native 0.88) underneath react-native-css's CSS-enabled components.
const rn = require("react-native");
const rncss = require("react-native-css/components");

module.exports = Object.defineProperties(
  {},
  {
    ...Object.getOwnPropertyDescriptors(rn),
    ...Object.getOwnPropertyDescriptors(rncss),
  },
);
