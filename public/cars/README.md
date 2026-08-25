# Adding real car photos

Drop a side-profile photo in this folder named after the car's `id` (from
`lib/carData.ts`), and the site will automatically show it instead of the
stylized illustration — no code changes needed.

**Accepted filenames** (first match wins, checked in this order:
`.jpg` → `.jpeg` → `.png` → `.webp`):

| Car                              | Filename                          |
| --------------------------------- | ---------------------------------- |
| Chevrolet Corvette Stingray       | `corvette-stingray.jpg`            |
| Porsche 911 Carrera S             | `911-carrera-s.jpg`                |
| Toyota GR Supra 3.0                | `gr-supra-3-0.jpg`                 |
| Nissan GT-R Premium                | `gt-r-premium.jpg`                 |
| Audi RS 3                         | `audi-rs3.jpg`                     |
| Audi RS 5 Sportback                | `audi-rs5-sportback.jpg`           |
| Audi RS 6 Avant performance        | `audi-rs6-avant.jpg`               |
| Audi RS Q8 performance             | `audi-rsq8.jpg`                    |
| BMW M2                            | `bmw-m2.jpg`                       |
| BMW M3 Competition xDrive          | `bmw-m3-competition-xdrive.jpg`    |
| BMW M4 Competition                 | `bmw-m4-competition.jpg`           |
| BMW M5 Sedan                       | `bmw-m5.jpg`                       |

## How to upload (no local git needed)

1. Go to the repo on github.com: https://github.com/josemfranciscojr-max/car-configurator
2. Navigate into `public/cars/`
3. Click **Add file → Upload files**
4. Drag in your photo(s), named exactly as above
5. Commit directly to `main`

The site checks `/cars/<id>.jpg` (etc.) at render time — once the file lands
on `main` and the site redeploys, it shows up automatically.

## Important limits of this approach

- A photo is only shown while the car is at **stock** settings (default
  paint, wheels, calipers, no wing, no lowering). As soon as anything is
  customized, the site falls back to the stylized illustration, since a
  static photo can't be recolored or repainted live.
- Use a **side-profile shot** (same framing as the illustration it
  replaces) so it fits the layout — front 3/4 or other angles will look odd
  cropped into this space.
- Only upload photos you have the rights to use (your own photos, or ones
  explicitly licensed for this — e.g. many manufacturer press-kit photos
  allow editorial/personal use, but check their terms). Don't upload
  photos scraped from a random dealer listing or stock site without
  checking.
