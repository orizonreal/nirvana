# Srijan Nirvana

Single-page HTML, CSS and vanilla JavaScript landing page. The Vercel build produces static files in `public/`.

## Run and deploy

- Install Node.js 22 or later and Python 3 for the local preview server.
- Run `npm run build` to publish the bundled images, icons and PDFs to `public/`. The build tries to download only missing official PDFs.
- Run `npm run preview` and open `http://localhost:4173`. The preview serves all page images and icons locally.
- Vercel uses the build and output settings in `vercel.json`. It publishes the repository’s bundled images and icons. Set `SITE_URL` to the final origin when attaching a custom domain. For deployments to a project’s default Vercel domain, the build uses Vercel’s production origin automatically.
- `CONFIG` in `script.js` controls the sales phone number, display label and Apps Script endpoint. Forms validate locally, attempt the Sheet POST for up to four seconds, record `lead_submit` and open a prefilled WhatsApp message. That message includes a link when the requested document is bundled. Cost sheets and unavailable documents are requested from sales. Check the Sheet itself to verify row creation because a no-cors POST does not expose the response to the page.
- [Source register](content/facts.md) records facts, room dimensions, phase registrations, material specifications and both published payment schedules. [Asset manifest](content/assets.json) lists the media and document URLs.

## Source conflicts and items to verify

| Item | Resolution or pending confirmation |
|---|---|
| Pricing | Newer developer page shows ₹1.07 Cr and ₹1.16 Cr. Earlier snapshots show ₹1.04 Cr and ₹1.10 Cr. The landing page advertises the requested ₹1.04 Cr campaign starting price, subject to confirmation. Unit prices are on request because the current listing shows a different price range. |
| Registration | The microsite displays Optima phase registrations. Use the four Nirvana IDs matched to the state regulator and developer brochure. |
| Phase status | Registry completion dates and the developer’s 2028 possession year are different kinds of dates. Unit-specific handover and availability remain to be confirmed. The regulator’s Phase IV construction status may lag the developer’s progress photos. |
| Number of bungalows | Developer overview says approximately 300. A construction label contains bungalow numbers 301–303, which does not establish the count. No evidence for an exact count of 301. |
| Types and floors | Confirm any G+2 or 4 BHK availability. Only 3 BHK G+1 types appear in the verified Nirvana product material. |
| Sizes | Advertised 2,244/2,274 sq ft = 1,483/1,513 sq ft built-up + 761 sq ft open area. Confirm what the developer calls this combined figure. Some backyards may be larger. |
| Balcony | Older brochure lists 3′8″ width while the separate plan shows 7′8″. Verify against the individual unit plan. |
| Open space | Obtain the project-wide open-space percentage. |
| Specifications | Obtain the structural specifications and unit-by-unit finish schedule. |
| Cost sheet | Obtain the current cost sheet for the selected unit. |
| Payment schedule | Newer sheet uses start-of-work milestones, while the older primary-host sheet uses completion milestones. Confirm applicable schedule and extra charges, and clarify why the newer PDF includes Phase IV while the developer’s download label names only phases II–III. |
| Partner and contact | Confirm operator name, channel-partner registration and click-to-call routing. WhatsApp uses the destination published on the developer’s Nirvana page. |
| Developer stats | Corporate counter values were unavailable in readable HTML. The project site’s published developer statistics are used. |
| Media | The hero uses the 2,435 × 1,035 exterior render embedded on page 36 of the official brochure. The source JPEG is in `assets/images/originals`. The desktop WebP is 2,400 × 1,020 and the mobile WebP is an 828 × 1,035 bungalow-centred crop at native resolution. TODO · Request a taller original render from the client for a native 1,080 × 1,350 crop. The brochure, specification, master plan and floor plan are bundled in `assets/pdf`. Amenities, exterior renders, floor plans and the map use local WebPs sourced from Srijan Realty’s documents. The construction gallery packages the four November 2026 photographs from the official construction update. The film preview uses the brochure render. The favicon source is the 50 × 50 PNG from the official Nirvana site. |
| Design references | The supplied SPACIA reference is the implementation template. Nirvana uses its section order, component markup, maroon palette, spacing, and self-hosted Montserrat and Nunito Sans fonts. The template’s project-specific class prefix is renamed consistently. The forms retain Nirvana’s lead flow, and the project reel uses a local preview with a click-to-play YouTube embed. |
| Secondary sources | No secondary listing figures were used. |

## QA

- Run `node --check build.mjs`, `node --check script.js` and `node build.mjs` before deploying.
- The local build was compared with the template in Edge at 1,440 and 375 px. The checks covered horizontal overflow, the desktop hero form, mobile sticky bar, popup, terms, floor and gallery tabs, lightbox, film embed and enquiry triggers.
- Intercepted browser requests verified all five forms send lead details to the configured endpoint and redirect to the sales number with the correct WhatsApp message. A live test POST timed out, so row creation in the destination Sheet remains unverified.
