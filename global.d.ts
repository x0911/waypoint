/**
 * Global TypeScript ambient declarations for Waypoint.
 *
 * Declares types for file formats that TypeScript doesn't handle natively
 * but which are processed by Next.js/webpack at build time.
 */

// CSS side-effect imports (e.g. import './globals.css' in layout.tsx)
// Next.js/webpack handles these at build time — declare them as valid modules
declare module "*.css" {
  const content: Record<string, string>;
  export default content;
}

// CSS Modules (*.module.css files with named class exports)
declare module "*.module.css" {
  const classes: { readonly [key: string]: string };
  export default classes;
}

// SVG files (inline imports as React components)
declare module "*.svg" {
  const content: React.FunctionComponent<React.SVGAttributes<SVGElement>>;
  export default content;
}
