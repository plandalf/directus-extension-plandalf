# Plandalf for Directus

Place a Buy button, Checkout or Deadline timer in a JSON field. The seller needs a [Plandalf account](https://plandalf.com). Free for your first $2k in sales.

## Install

For Directus 12.8.0 or later in the 12.x series. Choose one installation method. For manual installs and the separate front end, download [directus-extension-plandalf-1.0.0.tgz](https://github.com/plandalf/directus-extension-plandalf/releases/latest/download/directus-extension-plandalf-1.0.0.tgz) from the latest release. The setup guide with screenshots is at [plandalf.com/docs/websites/directus](https://plandalf.com/docs/websites/directus).

* **Marketplace**. Once listed, search for Plandalf under Settings → Marketplace and install it. This is a Data Studio interface, compatible with the default extension trust setting. On Directus Cloud use the Marketplace once listed. Private custom deployment requires the [Cloud custom extensions feature](https://directus.com/docs/cloud/configuration/custom-extensions).
* **Self-hosted extensions folder**. From the project directory run the following, then restart Directus.

```sh
mkdir -p extensions/directus-extension-plandalf
tar -xzf directus-extension-plandalf-1.0.0.tgz --strip-components=1 -C extensions/directus-extension-plandalf
```

* **Custom Docker image**. Put the archive beside this Dockerfile, build the image and use it for your Directus service. Keep volume mounts from hiding the installed directory.

```dockerfile
FROM node:26-alpine AS build
WORKDIR /build
COPY directus-extension-plandalf-1.0.0.tgz .
RUN npm install --omit=dev ./directus-extension-plandalf-1.0.0.tgz
FROM directus/directus:12.8.0
COPY --from=build /build/node_modules/directus-extension-plandalf /directus/extensions/directus-extension-plandalf
```

See [Directus installation methods](https://directus.com/docs/self-hosting/including-extensions).

## Configure and edit

1. In Settings → Data Model create a singleton called `plandalf_settings`. Add a JSON field called `config`, choose **Plandalf element** and enable **Use this field for site settings**. Keep write access with administrators only. A singleton lets the front end read one set of defaults without access to the field schema.
2. In Content open the singleton. Enter the hostname alone, initially `admin.plandalf.dev`. Deadline timers need your shop’s own host under `plandalf.dev`. Choose Live or Test. Load on every page starts off. To store the initial defaults unchanged, choose **Use default settings**. Save with Directus’s usual Save button.
3. On your courses collection add a JSON field named `purchase` with **Plandalf element**. Leave the settings switch off. Repeat for additional placements.
4. In Content select the element type and enter its slug without the site address. Use letters, digits, underscores or hyphens. For a Buy button set button text, mode, frame, size, optional Deadline timer slug and your theme’s CSS classes. The default classes are `btn btn-primary`. A Checkout appears in the page. A Deadline timer can appear inline, in a bar or in a banner. Choose No element to clear. Resolve any red warning before saving. Directus receives only the last valid edit. Save and publish the course.
5. For the public example below grant the public policy read access only to the singleton’s config and published courses’ purchase field where your plan supports custom permissions. Otherwise use dedicated public collections containing only published records and public fields. Keep writes private. API clients can store arbitrary JSON directly. Validate imports at their source.

## Render the page

In the front-end project run `npm install ./directus-extension-plandalf-1.0.0.tgz`. Use this example in a server template or static build with your own Directus origin.

```js
import { renderPage } from 'directus-extension-plandalf/frontend'

async function read(path) {
  const response = await fetch('http://127.0.0.1:18941/items/' + path)
  if (!response.ok) throw Error('Cannot read Directus content')
  return (await response.json()).data
}
const { config } = await read('plandalf_settings?fields=config')
const courses = await read('courses?fields=purchase')
const { elements, script } = renderPage(courses.map(course => course.purchase), config)
const html = `<main>${elements.join('')}</main>${script}`
```

Call once per document. Place each returned HTML string in its corresponding slot and include the script once before the closing body tag. On pages without elements use `renderPage([], config)`. Missing settings use the default host and Live mode for ordinary elements. Invalid settings suppress rendering. A malformed element leaves its slot empty. Refresh cached pages after changes.

The visitor’s browser loads the async script from `https://<host>/js/plandalf-sdk.js` on pages with valid elements or when Load on every page is enabled. It runs in the page and can contact Plandalf for Checkouts and timers. The extension needs no API key and makes no server requests to Plandalf. Configure the public site’s [content security policy](https://plandalf.com/docs/help/troubleshooting#csp).

## Test and go live

Choose Test and check individual mode overrides. For a signed-out visitor using a normal live Checkout, list the front end’s address in Plandalf under Settings → Advanced → Test domains and connect a Stripe test account. Without both, the Checkout can run live. Confirm the Test mode indicator before using a test card. See [Test mode](https://plandalf.com/docs/get-started/test-mode).

To launch, choose Live, remove Test overrides, review the Checkout’s own test setting, save and republish. Refresh caches and check the price and Checkout signed out.

## Remove

Back up the database. Remove the rendering code and settings requests. Switch each affected field to the built-in JSON editor, keeping its name and type. Uninstall from Marketplace, remove the extension directory or rebuild your image without it. Restart Directus. Run `npm uninstall directus-extension-plandalf` in any npm projects that installed it. Check the existing content. The stored values remain ordinary JSON.

## Development

Use Node 26, then run `npm ci`, `npm test`, `npm run typecheck`, `npm run validate` and `npm pack`. MIT. See LICENSE.
