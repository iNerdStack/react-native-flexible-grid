# Changelog

## 0.3.1

### Fixed

- **ResponsiveGrid with a `HeaderComponent`:** the virtualization window was shifted by the header's height. With a small `virtualizedBufferFactor` and a tall header, rows just below the header could fail to render. The default factor of 5 hid this in most apps.
- **`onEndReached` with a header or footer:** it used to fire early, by the header and footer height. It now fires when you near the end of the whole scroll content, the same way `FlatList` does.

### Maintenance

- Patched vulnerable development dependencies and moved to Yarn 4. None of these were ever part of the published package, which has no runtime dependencies.

## 0.3.0

### Fixed

- **ResponsiveGrid item widths inside a padded container.** The grid used to read padding from its `style` and subtract it from the width, which was wrong in several cases:
  - `paddingLeft` + `paddingRight` were subtracted twice, so items came out narrower than the space available
  - padding on one side only was subtracted from both sides, leaving an empty strip on the other
  - `paddingStart` / `paddingEnd` were ignored, so right-to-left layouts overflowed the container and got clipped
  - percentage padding counted as zero

  The grid now measures the space inside its padding and borders, so every padding style works. **If you added a workaround for the old widths, remove it**, or items will now be the wrong size.

### Changed

- Peer dependencies are now `react >=17.0.0` and `react-native >=0.64.0` (previously `*`). The compiled output uses React's automatic JSX runtime, which needs React 17. React Native apps that load the package source through Metro are not affected by the build output, but the floor makes the promise explicit.
- Built and tested against React Native 0.88 and React 19.
- Development toolchain: TypeScript 6, ESLint 9 (flat config), react-native-builder-bob 0.44, `@react-native/jest-preset`. Node 22 for development.
- The example app now runs on Expo 58, and its web build uses Metro.

### Added

- Test suite covering both layout calculators and ResponsiveGrid sizing with padding.

## 0.2.5

Published to npm without a matching version commit. See the v0.2.5 tag.
