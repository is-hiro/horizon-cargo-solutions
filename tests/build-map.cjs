const atlas = require('world-atlas/land-110m.json')
const land = require('topojson-client').feature(atlas, atlas.objects.land)
  .features[0]
const path = land.geometry.coordinates
  .map((poly) => poly[0])
  .map(
    (ring) =>
      'M' +
      ring
        .map(([x, y]) => [Math.round(x * 4), Math.round((72 - y) * 4)])
        .join(' ') +
      'Z',
  )
  .join('')
require('fs').writeFileSync(
  'public/pacific.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360"><defs><pattern id="dots" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.25" fill="white"/></pattern><path id="land" fill="url(#dots)" d="${path}"/></defs><use href="#land" x="-320"/><use href="#land" x="1120"/></svg>`,
)
