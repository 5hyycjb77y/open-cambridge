"""Make a compact two-height sky table for Walk from Takram's Earth LUTs.

Adapted from Three Geospatial and Bruneton's scattering parameterization.
See NOTICES.txt and README.md for the licenses, coordinate system and recipe.
"""
from argparse import ArgumentParser
from base64 import b64encode
import hashlib
import json
from pathlib import Path

import numpy as np
from scipy.ndimage import map_coordinates

HERE = Path(__file__).resolve().parent
BOTTOM, TOP = 6360., 6420.  # km
HORIZON = (TOP**2 - BOTTOM**2)**.5
SKY = np.array([114974.916437, 71305.954816, 65310.548555])
DIRECT = np.array([98242.786222, 69954.398112, 66475.012354])
SOLAR = np.array([1.474, 1.8504, 1.91198])
Y = np.array([.2126, .7152, .0722])
WIDTH, HEIGHT, DEPTH = 16, 20, 22


def load(folder, name, shape):
    data = (folder / (name + '.bin')).read_bytes()
    expected = (HERE / 'sources.sha256').read_text().splitlines()
    if hashlib.sha256(data).hexdigest() + '  ' + name + '.bin' not in expected:
        raise ValueError('Unexpected version of ' + name)
    return np.frombuffer(data, dtype='<f2').reshape((*shape, 4)).astype(float)[..., :3]


def sample(a, *coords):
    return np.stack([map_coordinates(c, np.broadcast_arrays(*coords), order=1, mode='nearest')
                     for c in np.moveaxis(a, -1, 0)], axis=-1)


def to_space(r, mu):
    return np.sqrt((r * mu)**2 + TOP**2 - r**2) - r * mu


def sky(rayleigh, aerosol, km):
    # All samples are above the local horizon. The angular grid concentrates
    # samples near the sun, the horizon and sunrise, where change is fastest.
    r = BOTTOM + km
    rho = np.sqrt(r**2 - BOTTOM**2)
    s, h, angle = np.mgrid[-.5:1:complex(0, DEPTH), 0:1:complex(0, HEIGHT), 0:1:complex(0, WIDTH)]
    mu_s = s * np.abs(s)
    mu = h**2
    nu = 1 - 2 * angle**2
    edge = np.sqrt((1 - mu**2) * (1 - mu_s**2))
    nu = mu * mu_s + np.clip(nu - mu * mu_s, -edge, edge)
    d0 = TOP - r
    up = (to_space(r, mu) - d0) / (rho + HORIZON - d0)
    d0 = TOP - BOTTOM
    a = (to_space(BOTTOM, mu_s) - d0) / (HORIZON - d0)
    limit = (to_space(BOTTOM, -.5) - d0) / (HORIZON - d0)
    sun = np.maximum(1 - a / limit, 0) / (1 + a)
    i = (nu + 1) * 3.5
    j = np.minimum(np.floor(i), 6)
    coords = (31 * rho / HORIZON, 64 + 63 * up)
    x = 32 * j + 31 * sun
    def lookup(cube):
        left = sample(cube, *coords, x)
        right = sample(cube, *coords, x + 32)
        return left + (right - left) * (i - j)[..., None]
    g = .8
    molecular = 3 / (16*np.pi) * (1 + nu**2)
    particle = 2 * molecular * (1 - g*g) / (2 + g*g) / (1 + g*g - 2*g*nu)**1.5
    radiance = lookup(rayleigh) * molecular[..., None] + lookup(aerosol) * particle[..., None]
    radiance *= SKY / (DIRECT @ Y)
    # Exposure is illustrative. Store sqrt(linear) in 8 bits to retain
    # twilight gradations and decode before combining cloud layers.
    exposure = 12.5 + 8 * np.exp(-5 * np.maximum(0, mu_s))
    linear = 1 - np.exp(-radiance * exposure[..., None])
    return np.rint(np.sqrt(linear) * 255).astype(np.uint8)


def lighting(transmittance, irradiance):
    # Ground-level direct Sun and downwelling skylight. Interpolate one row
    # per two degrees. The artistic presets still choose overall intensity.
    mu = np.sin(np.radians(np.arange(0, 91, 2)))
    x = (to_space(BOTTOM, mu) - (TOP - BOTTOM)) / (HORIZON - (TOP - BOTTOM))
    sun = sample(transmittance, 0, 255 * x) * SOLAR * DIRECT
    fill = sample(irradiance, 0, 63 * (.5 + .5 * mu)) * SKY
    def relative(v):
        return v / np.maximum(.001, v.max(axis=-1, keepdims=True))
    return np.round(np.c_[relative(sun), relative(fill)], 4).tolist()


def main():
    args = ArgumentParser(description=__doc__)
    args.add_argument('assets', type=Path)
    args.add_argument('--out', type=Path, default=HERE / 'daylight.json')
    opts = args.parse_args()
    rayleigh = load(opts.assets, 'scattering', (32, 128, 256))
    aerosol = load(opts.assets, 'single_mie_scattering', (32, 128, 256))
    transmittance = load(opts.assets, 'transmittance', (64, 256))
    irradiance = load(opts.assets, 'irradiance', (16, 64))
    pixels = np.concatenate([sky(rayleigh, aerosol, height) for height in (0, .6096)])
    result = dict(width=WIDTH, height=HEIGHT, levels=DEPTH, sky=b64encode(pixels).decode('ascii'),
                  light=lighting(transmittance, irradiance))
    opts.out.write_text(json.dumps(result, separators=(',', ':')) + '\n')


if __name__ == '__main__':
    main()
