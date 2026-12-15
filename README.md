# Horizon Cargo Solutions

A responsive freight logistics site built with React, TypeScript, and Vite. Use Node.js 24 and npm. Run `npm ci` and then `npm run dev` from the project directory. Vite prints the local URL.

## Deployment

Run `npm run build` and verify the build with `npm run preview`. For a manual Netlify deployment, upload the `dist` directory. For deployment from Git, use the repository root as the base directory, `npm run build` as the build command, and `dist` as the publish directory. Serve the site over HTTP(S) at the root of the domain.

## User flows

- Under Technology, select **Enter tracking ID**. Use **HZ784391** for a shipment in transit or **HZ784325** for a delivered shipment. Other IDs return a shipment-not-found message.
- Under Services, select a freight mode and open the estimate calculator. Solutions covers four industries. The calculator supports six cities and weights from 1 to 20,000 kg. Road and rail routes connect Rotterdam, Antwerp, and Hamburg. Transit times and prices in USD are estimates.
- **Request a quote** and **Apply now** prefill the subject and message in Contact. The browser validates the form locally. The demo sends no requests, and a reload clears form data. Contact details, vacancies, metrics, and routes are illustrative.

The estimate and tracking logic lives in `src/estimate.ts` and `src/tracking.ts`. For a live integration, connect these modules to the relevant APIs and replace the local confirmation in Contact with a form submission handler. Scene transitions in `src/Motion.tsx` use native scrolling.

## Checks

Run `npm run lint`, `npm run typecheck`, and `npm test`. After building, run `npm run e2e` to verify the user flows and `npm run screenshots` to check scrolling and save captures in `artifacts`. If Chrome is unavailable at the standard Windows installation path, run `npx playwright install chromium` first. The browser checks require ports 5186 and 5187.

## Visual assets

The design references and three cloud layers came from the supplied Figma file. The Home and About Us scenes use custom compositions. Additional visuals were generated with ImageGen and are stored locally as WebP files. The main backgrounds range from 1,470 to 1,774 pixels wide. Transport photos are 1,586 by 992 pixels. The animated shipping container uses a separate transparent image.

The route panel uses a local Natural Earth map from world-atlas. Run `npm run map` to regenerate it. Inter is distributed under the SIL Open Font License, included in `public`.

The glass panels use the WebGL2 GlassCard component from [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass). The MIT license is included in `src/vendor/liquid-glass`. The panels fall back to CSS when WebGL2 is unavailable.

On load, four cloud layers drift apart along different paths. With reduced motion enabled, the intro is skipped and the container starts in its final position. The bottom of each cloud transition fades into the top spacing of the next section. The screenshot checks verify transition height and reverse scrolling.
