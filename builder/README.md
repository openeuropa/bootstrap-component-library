## BCL builder

The `@openeuropa/bcl-builder` is a package providing scripts to be executed via
the command line, `styles`, `scripts`, `copy`, `rename` and `sprite`.
They can be used respectively to compile SASS files and minify css
files, compile and minify js files, to copy files or rename files and to generate
svg sprites.
It comes with a `bin` file that is available when the package is installed and
can be run as `pnpm exec bcl-builder scriptName`.
It supports a configuration file `bcl-builder.config.js` where each script can
be configured to perform specific operations in the enviroment where they are
used.

### Api

The builder uses by default a bcl-builder.config.js in the same folder where the
builder script is executed.
This file will define the different operations you want to perform via the builder.
The config file is basically an export of the configuration for the different
commands which all supports multiple operations as items in an array.

`module.exports = { scripts: [{ entry, dest, options } ...], styles: [{ entry, dest, options } ...], rename: [{ entry, dest, options } ...], copy: [{ from, to, options } ...], sprite: [[{ entry, dest, options } ...], };`

#### Styles

`styles: [ { entry (string), dest (string), options (object) [plugins for postcss] https://github.com/postcss/postcss/blob/main/docs/plugins.md { minify (includes css nano for minification) } }, ],`

#### Scripts

`scripts: [ { entry (string), dest (string), options: (object) [rollup js configuration https://rollupjs.org/guide/en/#javascript-api] }, }, ],`

#### Copy

`copy: [ { from: (string), to: (string), options: (object) [copyfiles api conf https://www.npmjs.com/package/copyfiles], }, ],`

#### Reaname

`rename: [ { from: (string), to: (string), options: (object) { search: (glob), operation: [prefix|suffix|rewrite|extension], }, }, ],`

#### Sprite

`sprite: [ { entry: (string), dest: (string), options: (object) { file: (string) (defaut: bcl-icons.svg), list: (array of file names) (optional), }, }, ],`

---

#### Color Scheme

```javascript
 * Example config object: {
 colorScheme: [
  {
    entry: path.resolve("resources/sass/color-scheme-variables.scss"),
    dest: path.resolve(outputFolder, "assets/css/color_scheme.min.css"),
    options: {
      includePaths,
      sourceMap: "file",
    },
  },
],
```

This following example is the entry of the colorScheme. The scss file should look like this. It also support multiple color schemes.
Example SCSS file of color-scheme.scss:

```scss
$colors-schemes: (
  "ocean": (
    "primary": #4eac00,
    "secondary": #fbff00,
    "danger": #ff8800,
    "success": #4dff00,
    "text": #294d26,
    "background": #ffdfb0,
    "link": #7b00ff,
  ),
);
```

You can find multiple plugins here:
[Postcss Plugins](https://github.com/postcss/postcss/blob/main/docs/plugins.md)

The color-scheme enables the possibility to theme the colors used in BCL. It overrides the variables `$theme-colors` used by Bootstrap ([Bootstrap Theme Colors](https://getbootstrap.com/docs/5.0/customize/color/#theme-colors)).

We've also added some new variables that overwrite and make use of extra classes:

- `.text-color-default`: Text color is changed based on the 'text' variable, overriding all text colors inside a component.
- `.bg-default`: Background color is changed based on the 'background' variable. It adds a background for the component but does not override if it already has a `bg` class (e.g., `bg-primary`).

#### Color tones

Optional. Set `$color-scheme-tones` in the entry file to get a tone scale (lighter / darker variants) for each scheme color.
The map key is the tone name, the value is the [OKLCH](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch) lightness.
The hue is kept and the chroma is reduced only when the color is out of sRGB.
OKLCH gives about the same visible lightness for all colors. Each text / background pair still needs a contrast check ([WCAG](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)).
The values are always in hex, with or without minification.

Example with the `ocean` scheme above:

```scss
$color-scheme-tones: (
  "100": 97%,
  "500": 55%,
  "900": 18%,
);
```

adds these variables to the generated CSS:

```css
.ocean {
  --bs-primary-100: #d4ffbf;
  --bs-primary-500: #2c8800;
  --bs-primary-900: #001800;
  --bs-secondary-100: #fdff0c;
  --bs-secondary-500: #767800;
  --bs-secondary-900: #131300;
  --bs-danger-100: #ffeed9;
  --bs-danger-500: #b35200;
  --bs-danger-900: #260600;
  --bs-success-100: #d2ffc7;
  --bs-success-500: #008b00;
  --bs-success-900: #001900;
  --bs-link-100: #f5f1ff;
  --bs-link-500: #821dff;
  --bs-link-900: #180041;
}
```

Use `$color-scheme-tones-exclude` to list the scheme keys without tones. The default value is `"text", "background"`.
A new value replaces this list, so keep these two keys in it: `$color-scheme-tones-exclude: "text", "background", "link";`.

A tone can also be a map of settings:

```scss
$color-scheme-tones: (
  "100": 97%,
  "300": (
    "lightness": 65%,
    "chroma": 60%,
  ),
  "900": (
    "lightness": 13%,
    "chroma": 0.17,
    "hue": 268,
    "method": clip,
  ),
  "light": (
    "tint": 90%,
  ),
  "dark": (
    "shade": 50%,
  ),
);
```

- `lightness`: OKLCH lightness.
- `chroma`: a percentage is a part of the scheme color chroma (`60%`), a number sets it (`0.17`).
- `hue`: sets the OKLCH hue. The tone then has the same hue for all scheme colors.
- `method`: gamut mapping method, `local-minde` or `clip`.
- `tint` / `shade`: mixes the scheme color with white / black in sRGB, like Bootstrap `tint-color()` / `shade-color()`. The other keys are not used.

`$color-scheme-tones-gamut-method` sets the default method. The default value is `local-minde`.

##### Presets

Two presets give the OpenEuropa design tone scale (`darker-50` to `darker-5`, then `lighter-15` to `lighter-90`) from the scheme colors only.
The Figma tone labels give the names: `+50` is `darker-50`, `-90` is `lighter-90`.

- `$color-scheme-tones-oe-mix`: mix with white / black, like Bootstrap. `lighter-90` is the color with 90% white, `darker-50` with 50% black.
- `$color-scheme-tones-oe-oklch`: the rule of the Figma plugin "OpenEuropa Colour System" (OKLCH). Some values can differ by a few units from Figma, the difference is not visible.

The two presets give different values. To choose, compare one tone with the Figma palette, for example `lighter-90` of the primary color:

- primary `#004494`, `oe-mix` gives `lighter-90: #e6ecf4`;
- primary `#004494`, `oe-oklch` gives `lighter-90: #bff8ff`.

```scss
$color-scheme-tones: $color-scheme-tones-oe-mix;
```

Requirement: Sass >= 1.79 (color spaces).

### Prerequisites

- BCL-Builder version >= 1.2.1
- BCL-Bootstrap version >= 1.2.1
- BCL-Theme-Default >= 1.2.1

### Setup Color Scheme

Step 1:
Depending on your package manager:

PNPM:

- pnpm add @openeuropa/bcl-builder
- pnpm add @openeuropa/bcl-bootstrap
- pnpm add @openeuropa/bcl-theme-default

NPM:

- npm install @openeuropa/bcl-builder --save
- npm install @openeuropa/bcl-bootstrap --save
- npm install @openeuropa/bcl-theme-default --save

Step 2:
Create a `bcl-builder.config.js` file at the root of your project (or add the `colorScheme` key to your existing one):

```javascript
const path = require("path");

module.exports = {
  colorScheme: [
    {
      entry: path.resolve(__dirname, "src/scss/color-scheme-variables.scss"),
      dest: path.resolve(__dirname, "css/color-scheme.min.css"),
      options: {
        // Folders where @openeuropa/bcl-bootstrap and
        // @openeuropa/bcl-theme-default are installed.
        includePaths: [path.resolve(__dirname, "node_modules")],
        minify: true,
        sourceMap: "file",
        // Hides the Sass warnings of the Bootstrap sources.
        silenceDeprecations: [
          "legacy-js-api",
          "import",
          "color-functions",
          "if-function",
          "global-builtin",
        ],
      },
    },
  ],
};
```

If the build says "Could not resolve the default theme color-scheme sources.", check `includePaths`.

Step 3:
Add this command in the `scripts` part of your `package.json`, then run `npm run build:color-scheme` (or `pnpm build:color-scheme`):

```json
"build:color-scheme": "bcl-builder color-scheme"
```

Step 4:
In your project, create the `src/scss/color-scheme-variables.scss` file (the `entry` above). Set only the main colors of the design and a tone preset (see [Presets](#presets)).
Do not import anything: the builder loads Bootstrap, the BCL color scheme and the presets before this file.

```scss
$colors-schemes: (
  "my-site": (
    "primary": #004494,
    "secondary": #8dc63f,
    "info": #5da9dd,
    "success": #09854c,
    "warning": #ffba07,
    "danger": #a51f2c,
  ),
);

$color-scheme-tones: $color-scheme-tones-oe-mix;
```

Nothing else is needed. `css/color-scheme.min.css` then gives, on the `.my-site` class (the scheme name), for each color (`primary`, `secondary`...):

- `--bs-primary-rgb`;
- the tones, `--bs-primary-darker-50` to `--bs-primary-darker-5` and `--bs-primary-lighter-15` to `--bs-primary-lighter-90`;
- the colors of buttons, alerts, badges, list groups and the `bg-*`, `text-bg-*`, `link-*` utilities.

Load this file after the BCL styles. The colors apply inside the elements with the `my-site` class.
Use these variables in the project styles, instead of a custom tone scale.

Note: We are using ([npm-run-all package](https://www.npmjs.com/package/npm-run-all)) in BCL in order for all scripts for bcl-builder to be run at once:
Example:

```javascript
    "build": "npm-run-all build:*",
    "build:styles": "bcl-builder styles",
    "build:color-scheme": "bcl-builder color-scheme",
    "build:scripts": "bcl-builder scripts",
    "build:copy": "bcl-builder copy",
    "build:sprite": "bcl-builder sprite",
```

---
