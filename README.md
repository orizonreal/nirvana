# Srijan Nirvana

Single-page HTML, CSS and vanilla JavaScript landing page. The Vercel build produces static files in `public/`.

## Run and deploy

- Install Node.js 22 or later and Python 3 for the local preview server.
- Run `npm install`, then `npm run build` to download official media and produce the site. The downloader keeps original images in `assets/images/originals`, writes WebP versions, and keeps PDFs in `assets/pdf`.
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
| Media | The hero uses the 2,435 × 1,035 exterior render embedded on page 36 of the official brochure. The source JPEG is in `assets/images/originals`. The desktop WebP is 2,400 × 1,020 and the mobile WebP is an 828 × 1,035 bungalow-centred crop at native resolution. TODO · Request a taller original render from the client for a native 1,080 × 1,350 crop. The brochure, specification, master plan and floor plan are bundled in `assets/pdf`. The build reports any remaining assets that use official remote URLs. |
| Design references | Applied the supplied Disha colours, fonts and styling details. The exact Spacia .in URL was inaccessible during research, so the page follows the explicit 18-section order in the brief. |
| Secondary sources | No secondary listing figures were used. |

## QA

- Validate JavaScript with `node --check build.mjs` and `node --check script.js`.
- The hero was tested in Chrome at viewport widths of 1,440, 1,024, 768 and 375 px. Checks covered responsive image selection, card fit, horizontal overflow, the site-visit link and the WhatsApp handoff without sending a message. A deployed Lighthouse run remains pending.

