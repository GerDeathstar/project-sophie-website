# Project Sophie • editing the website

This is the editable Jekyll site. The preview ZIP is for local viewing only.
Open the preview's extracted index.html to try the site without installing anything.

## First publication

1. Keep a copy of the previous website. In GitHub, check Settings → Pages. The intended source is **Deploy from a branch**, **main**, **/ (root)**. Keep the existing custom domain and CNAME. If this repository already uses those settings, leave them alone.
2. Extract the source archive. Open the folder containing index.html. Use Add file → Upload files in the repository root. Drag the contents in together, including _config.yml, _data, _includes and _layouts. Avoid an extra enclosing folder. Do not upload the ZIP or the preview. Keep the existing CNAME if the domain has changed. There should be no .nojekyll file.
3. Commit the changes together. Check the Pages build under Actions. When it finishes, open /, /zomboid/, /rimworld/, /help/ and /zomboid/atlas/. If template tags appear, check the Pages source, build log and underscore folders.
4. To roll back, revert that commit. No package installation, server process or custom GitHub workflow is needed for normal GitHub Pages publishing.

## Routine edits

Open **_data/sophie.yml** on GitHub, click the pencil, edit the relevant values and commit. Keep indentation and quotes. Use spaces, never tabs. The HTML pages are generated again on every Pages build.

- **mods** is the rounded homepage figure. **build** is the label. **requirements** is the detailed compatibility line. These are maintained manually. Leave them alone for routine updates that do not change compatibility.
- **workshop** takes only the numeric ID, in quotes. **preset** takes the entire download link. An empty string sends visitors to the Workshop for the link. If you update the contents of the same Drive file in place, no website edit is necessary.
- **notice** is optional plain text for a compatibility warning on the homepage card and the game page. Clear it with empty quotes. A notice alone leaves downloads enabled.
- **community**, **discord**, **logo**, **icon** and **hero** are shared. Artwork filenames are case-sensitive and live under assets/art/.
- Steam and Google Drive are external links. The site does not read them at runtime. Confirm that downloads are available to signed-out players when changing links.

## Voluntary tips

Change `kofi` in `_data/sophie.yml` to update the homepage and both installation guides. Set it to `""` to hide all three links. The copy lives in `_includes/support.html` and the emote in `assets/art/sophie-heart.webp`. Ko-fi opens in a new tab. No widget is loaded.

With Analytics consent, GA4 receives `kofi_click` with the `placement` parameter set to `about`, `zomboid` or `rimworld`. This measures outbound clicks only. It is separate from the Discord conversion in Google Ads.

## Cookie settings and Discord conversions

The shared banner lives in `_includes/analytics.html`, with styling in `assets/css/analytics.css` and the portrait in `assets/art/sophie-cookie.webp`. Open **Cookie settings** in the footer or the Atlas layers panel to review or withdraw consent. Changes under **Customise** take effect after **Save choices**. Saved Analytics-only choices stay Analytics-only.

The site loads Tag Manager on the live domain only after at least one choice is enabled. Keep `ga4_id` in `_data/sophie.yml` in sync with the GA4 stream in the container. This lets the site disable Analytics when a visitor opts into Ads alone. With Analytics alone, the shared Google tag can send a cookieless page view to Ads. No Discord conversion is requested without Ads consent.

With Ads measurement enabled, each Discord link click sends the conversion from `discord_conversion` in `_data/sophie.yml`. The €1 value is a reporting weight. A click does not confirm that someone joined the server. Avoid adding another tag for the same action in GTM or importing the same click from GA4.

When the campaign ends, set `discord_conversion: ""` and publish. This stops the click events and removes the Ads option. Leave `gtm_id` in place to keep GA4 running. Clear `gtm_id` to disable the banner and both integrations.

## Where things live

| Change | Edit |
| --- | --- |
| Navigation or footer across the four main pages | _includes/header.html or _includes/footer.html |
| Shared metadata, fonts and script loading | _layouts/default.html |
| Homepage | index.html |
| Game introductions | _data/sophie.yml and _includes/game-banner.html |
| Zomboid setup choices | _data/setup.yml (keep the route IDs stable) |
| Singleplayer and joining a server | _includes/steps.html and _includes/clean-zomboid.html |
| Shared client memory and preset placement | _includes/memory.html and _includes/preset-location.html |
| Co-op and Initializing fix | _includes/coop.html |
| Dedicated server instructions | _includes/server/ and _includes/server-files.html |
| Partner URLs, offers and recommended RAM | _data/sophie.yml |
| Wizard navigation | assets/js/installer.js |
| Support instructions and report template | help/index.html |
| Copy report and menu behaviour | assets/js/main.js |
| RimWorld guide | rimworld/index.html |
| World Map feature on both pages | _includes/atlas.html |
| Atlas | zomboid/atlas/ |

### Atlas updates

When replacing `world.js`, increment its `?v=` value in `zomboid/atlas/index.html` and check the map credits. CSS and interface scripts get a new cache key at build time. The West Point teaser is a static SVG and does not download the full map.

The browser builds the overview in memory during idle time. No tiles or image exports are needed. Changing the vanilla world, forest cover or map mods rebuilds it. On a fresh overview, dense forests can appear a moment after the roads. Labels, mod highlights and the grid are drawn separately. The Atlas restores normal resolution 150 ms after movement stops.

After updating the map, try **Full map**, toggle a mod and forest cover, then zoom into a town. Check that the right roads and buildings appear, street names return at close range and a shared link opens at the same spot.

## Direct support links

On the published site, select a wizard answer and copy the address bar to share that guide. Useful addresses include

- /zomboid/?mode=solo#setup
- /zomboid/?mode=join#setup
- /zomboid/?mode=coop#setup
- /zomboid/?mode=coop#initializing
- /zomboid/?mode=server&host=linux#setup
- /zomboid/?mode=server&host=linux#linux-presets
- /zomboid/?mode=server&host=windows#setup
- /zomboid/?mode=rented#setup
- /zomboid/?mode=rented&host=bisect#setup
- /zomboid/?mode=rented&host=broccoli#setup
- /zomboid/?mode=rented&host=other#setup
- /rimworld/#setup
- /rimworld/#clean
- /rimworld/#main-preset
- /rimworld/#dlc
- /rimworld/#crashes
- /help/#report

Set each host’s mode in _data/setup.yml. Use server for a machine the player administers and rented for a hosting provider. The partner flag controls both the featured names and the badges. Old links using mode=server with a rented provider still open the correct guide.

The support page uses the shared Discord invite. Copy report only copies text to the clipboard. All reports are posted by the player on Discord.

The guides adapt the Discord walkthroughs for the builds on the Workshop. The current RimWorld preset comes from the Workshop listing. Keep the older Discord download and Build 41 setup steps separate. Both game pages reuse the same download field for the banner and every guide.

The step index uses each numbered item’s first strong heading. Keep those headings in place. Use the named links above for support since automatic step numbers change if you reorder a guide.

The Linux guide assumes manual file placement. It reads the profile name from the player, so routine preset renames require no code change. The wizard only displays instructions. It cannot change local files or server settings.

Before publishing changes, check affiliate terms and verify both Drive links while signed out. Test a new preset on a fresh save and make sure the archive layout still matches the guide.

## Search and missing pages

Jekyll builds `/sitemap.xml` from HTML pages and links to it from `/robots.txt`. Add new pages with Jekyll front matter and use a single clean URL per page. Wizard choices and Atlas coordinates share their main page URL in the sitemap.

Set `sitemap: false` in a page’s front matter to omit it from the sitemap. Set `noindex: true` to omit it and add a noindex directive with the default layout. Neither option restricts access.

GitHub Pages serves `404.html` for missing URLs. Keep its asset paths and navigation links rooted at `/` so they work from nested paths.
