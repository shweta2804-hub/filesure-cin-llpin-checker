// Ambient module declaration for @testing-library/jest-dom.
//
// The package's type entry (types/index.d.ts) is a global script
// (`/// <reference path="jest.d.ts" />`), not a module, so TypeScript rejects
// `import()` of it. jest-dom registers its matchers as a side effect on the
// global `expect`, so we only need to trigger the JS import at runtime. This
// declaration gives `import()` a module shape without affecting runtime.
declare module '@testing-library/jest-dom' {
  const _matchers: Record<string, unknown>;
  export default _matchers;
}
