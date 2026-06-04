# God's Tribe Church — Brand Reference

Extracted verbatim from **GT Brand Guidelines 2026/2027.pdf** (21 pages).
This file is the source of truth that `tailwind.config.ts` and `styles/globals.css` mirror.

## Color palette

### Primary
| Token       | Hex       | RGB              | Notes                          |
|-------------|-----------|------------------|--------------------------------|
| `ink`       | `#0D0A09` | `13, 10, 9`      | True near-black, body text     |
| `navy-700`  | `#22303B` | `34, 48, 59`     | The brand navy — sidebar, hero |
| `stone-400` | `#CAC6BF` | `202, 198, 191`  | Warm grey neutral              |
| `sand-300`  | `#E3D4BF` | `227, 212, 191`  | Cream — primary accent surface |
| `paper`     | `#F2F2F2` | `242, 242, 242`  | Page background                |

### Secondary
| Token       | Hex       | RGB              | Notes                          |
|-------------|-----------|------------------|--------------------------------|
| `brick-500` | `#A3291C` | `163, 41, 28`    | Bold accent — use sparingly    |
| `stone-100` | `#EBEBEB` | `235, 235, 235`  | Dividers                       |
| white       | `#FFFFFF` |                  |                                |

## Typography

- **Primary — SF Pro Text** (Regular / Medium). Body, captions, subheads. 11–18pt.
- **Secondary — Helvetica Bold.** Headlines, section titles, impactful statements. 20–48pt.

Both ship system-native on the church's existing devices — no font downloads required.

## Voice statements (used as headlines throughout)

> We are God's Tribe.
> We are making disciples.
> We are planting and strengthening churches.
> We are transformed lives and communities.

## Logo

The mark is a circular skyline of Dar es Salaam with "GOD'S TRIBE / CHURCH" set inside.
Approved backgrounds: white, stone, navy, brick.

Logo assets live in `public/brand/`:

- `logo-mark.png` — original black-on-transparent (for white/stone surfaces)
- `logo-mark-white.png` — white-on-transparent (for navy/brick/photographic surfaces)

The `<Brand tone="light|dark" />` component swaps between them.

## Image style direction

> Inspiring · Happy · Soothing · Caring · Hospitable
> Soft colors · Limited flash · Soft focus · Welcoming · Nature

Avoid heavy chrome, glossy gradients, or generic stock photos.

## Logo misuse (from the guide)

- Don't stretch or distort
- Don't recolor outside the palette
- Don't place on busy or multicolored backgrounds
- Don't add drop shadows
- Don't use duo colors

---

Brand extracted on the day the app was built. If the guide is updated, replace `public/brand/logo-mark*.png` and update the token values in `tailwind.config.ts`.
