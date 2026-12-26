// Equirectangular grid helpers. x=0 is lon -180°, x=W is +180°; y=0 is lat +90°.
export function makeGrid(W, H) {
  const sinLat = new Float64Array(H),
    cosLat = new Float64Array(H),
    lat = new Float64Array(H);
  const sinLon = new Float64Array(W),
    cosLon = new Float64Array(W),
    lon = new Float64Array(W);
  for (let y = 0; y < H; y++) {
    const la = Math.PI / 2 - ((y + 0.5) / H) * Math.PI;
    lat[y] = la;
    sinLat[y] = Math.sin(la);
    cosLat[y] = Math.cos(la);
  }
  for (let x = 0; x < W; x++) {
    const lo = ((x + 0.5) / W) * 2 * Math.PI - Math.PI;
    lon[x] = lo;
    sinLon[x] = Math.sin(lo);
    cosLon[x] = Math.cos(lo);
  }
  return {
    W,
    H,
    lat,
    lon,
    sinLat,
    cosLat,
    sinLon,
    cosLon,
    /** writes the unit vector of pixel (x,y) into out */
    vec(x, y, out) {
      const c = cosLat[y];
      out[0] = c * sinLon[x];
      out[1] = sinLat[y];
      out[2] = c * cosLon[x];
      return out;
    },
  };
}

/** continuous pixel coordinates of a lat/lon (radians) */
export function llToPix(lat, lon, W, H) {
  return [((lon + Math.PI) / (2 * Math.PI)) * W - 0.5, ((Math.PI / 2 - lat) / Math.PI) * H - 0.5];
}

/**
 * Iterate the pixels whose centres fall inside a spherical cap of angular radius `ang` around unit vector c.
 * cb(x, y, cosDist) is called for each pixel; cosDist = dot(pixel, c).
 */
export function forEachInCap(grid, c, ang, cb) {
  const { W, H, sinLat, cosLat, sinLon, cosLon } = grid;
  const latC = Math.asin(Math.max(-1, Math.min(1, c[1])));
  const lonC = Math.atan2(c[0], c[2]);
  const latMax = latC + ang,
    latMin = latC - ang;
  const y0 = Math.max(0, Math.floor(((Math.PI / 2 - latMax) / Math.PI) * H - 0.5));
  const y1 = Math.min(H - 1, Math.ceil(((Math.PI / 2 - latMin) / Math.PI) * H - 0.5));
  const cosAng = Math.cos(ang);
  let x0, x1;
  if (latMax >= Math.PI / 2 || latMin <= -Math.PI / 2 || ang >= Math.PI / 2) {
    x0 = 0;
    x1 = W - 1;
  } else {
    const s = Math.sin(ang) / Math.cos(latC);
    if (s >= 1) {
      x0 = 0;
      x1 = W - 1;
    } else {
      const dl = Math.asin(s);
      x0 = Math.floor(((lonC - dl + Math.PI) / (2 * Math.PI)) * W - 0.5) - 1;
      x1 = Math.ceil(((lonC + dl + Math.PI) / (2 * Math.PI)) * W - 0.5) + 1;
      if (x1 - x0 >= W) {
        x0 = 0;
        x1 = W - 1;
      }
    }
  }
  for (let y = y0; y <= y1; y++) {
    const sl = sinLat[y],
      cl = cosLat[y];
    for (let xi = x0; xi <= x1; xi++) {
      const x = ((xi % W) + W) % W;
      const d = cl * sinLon[x] * c[0] + sl * c[1] + cl * cosLon[x] * c[2];
      if (d >= cosAng) cb(x, y, d);
    }
  }
}
