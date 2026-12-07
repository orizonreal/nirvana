# Srijan Nirvana

Single-page HTML, CSS and vanilla JavaScript landing page. The Vercel build produces static files in `public/`.

## Run and deploy

- Install Node.js 22 or later and Python 3 for the local preview server.
- Run `npm install`, then `npm run build` to download official media and produce the site. The downloader keeps original images in `assets/images/originals`, writes WebP versions no wider than 2,000 px, and keeps PDFs in `assets/pdf`.
- Run `npm run preview` and open `http://localhost:4173`. The preview uses downloaded files if present and official remote URLs otherwise.
- Vercel uses the build and output settings in `vercel.json`. It builds against the same approved sources. Set `SITE_URL` to the final origin when attaching a custom domain. For deployments to a project’s default Vercel domain, the build uses Vercel’s production origin automatically.
- `CONFIG.phone` in `script.js` controls phone links and all WhatsApp requests. Enquiry forms open a prefilled WhatsApp conversation. Document enquiries reveal the requested official PDF after validation. Cost sheets are requested from sales.
- [Source register](content/facts.md) records facts, room dimensions, phase registrations, material specifications and both published payment schedules. [Asset manifest](content/assets.json) lists the media and document URLs.

## Source conflicts and items to verify

| Item | Resolution or pending confirmation |
|---|---|
| Pricing | Newer developer page shows ₹1.07 Cr and ₹1.16 Cr. Earlier snapshots show ₹1.04 Cr and ₹1.10 Cr. The site uses the newer pair. Confirm pricing and total charges when quoting a unit. |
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
| Media | The official desktop and mobile banners and the Nirvana logo are bundled as local WebP images with their originals. The banner photos were cropped to remove embedded promotional text. Remaining gallery images, plans and PDFs use the official URLs until a connected build mirrors them. The build reports missing assets. Connectivity includes the official location map and project map embed. |
| Design references | Applied the supplied Disha colours, fonts and styling details. The exact Spacia .in URL was inaccessible during research, so the page follows the explicit 18-section order in the brief. |
| Secondary sources | No secondary listing figures were used. |

## QA

- Validate JavaScript with `node --check build.mjs` and `node --check script.js`.
- Local static build and structured-data checks run in the workspace. The browser could not reach the local preview from this session, and Vercel denied project creation. Responsive interaction checks at 360, 768 and 1440 px and the Lighthouse mobile score remain pending.

