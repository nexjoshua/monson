# MonSon website

Plain HTML, CSS and JavaScript. No build step and no install.

## Open it
1. Unzip and open the `monson-v9` folder in VS Code.
2. Double-click `index.html`, or right-click it and choose Open with Live Server.

## Pages
| File | What it is |
|---|---|
| `index.html` | Home: line-up of seven people with shop dots, this-or-that game, size demo, new pieces, clothes rail, photos, stores |
| `studio.html` | Fitting room: seven people, full outfits, height, weight, skin tone, compare two outfits |
| `choose.html` | Help me choose: five questions, then three outfits in the shopper's size and budget |
| `shop.html` | All products, filters, search, and store pages (`shop.html?store=kanto`) |
| `product.html` | One product, worn on a model (`product.html?id=mark-tee`) |
| `bag.html` | Bag grouped by store, and checkout form |
| `sell.html` | Application page for partner stores |
| `login.html` | One log in page for shoppers, sellers and the MonSon team |
| `avatar.html` | My avatar: height, weight, optional tape measurements, saved outfits |
| `orders.html` | The shopper's orders, one parcel per store |
| `seller.html` | Seller portal: products, orders, payouts |
| `admin.html` | MonSon admin: check products, try-on, all products, orders, sellers, payouts |

On phones the shop has a tab bar at the bottom: Home, Shop, Fitting room, Avatar, Bag.

## Try the whole loop
1. Open `seller.html`, choose Add product, fill it in and send it for review.
2. Open `admin.html`, choose Check, tick the list and approve it.
3. Open `shop.html`. The new product is first in the list.
Start over, at the top of both areas, erases these changes.

## Files you will edit
| File | For |
|---|---|
| `js/data.js` | Stores, products, prices, colours, home looks. **All sample data: replace it.** |
| `js/fit.js` | `CHART`: the body measurements each size is made for. **Sample numbers: replace them.** |
| `js/config.js` | Supabase and Apps Script connection points |
| `js/market.js` | Listings, stock, orders, sellers, commission. **Sample records, saved in the browser.** |
| `js/less.js` | How cheaper alternatives are found |
| `js/doll.js` | The seven people, the skin tones, and how an outfit is drawn |
| `js/decide.js` | How outfits are scored and the reasons shown |
| `css/style.css` | Brand colours and shared styles (top of the file) |

## Pictures
| Folder | What is in it |
|---|---|
| `assets/img/p/` | Main product pictures: `<id>-<colour key>.webp`. Cut-outs are 640 x 800, full photos 800 x 1000 |
| `assets/img/x/` | Your original photos, uncropped |
| `assets/fit/` | Layers for the models, 800 x 1600, transparent. `t_m_` and `t_f_` are the bodies of the tops for men and women, `s_` the sleeves, `arm_` the bare arms |
| `assets/img/looks/` | Finished outfit photos, used on the home page, login page, product pages and in the fitting room |

## Add a product
1. Copy a `P(...)` block in `js/data.js` and give it a new `id`.
2. Save its picture as `assets/img/p/<id>-<colour key>.webp`.
3. Leave out the fourth colour value and it is sold with photos only. To let the models wear it, it also needs a layer in `assets/fit/` in the same pose. See section B in `PROMPTS.md`.

## Finished outfit photos
`full` in `js/data.js` lists the outfits that were photographed on a person from head to toe. When a shopper picks exactly that outfit, the site shows the finished photo. Any other mix is put together from separate photos, and the fitting room says so.

To add one: save the picture as `assets/img/looks/<name>.webp` (800 x 1600, transparent, person 1400 tall with the soles at 1545) and add one line to `full`.

## Film clips in the fitting room
Outfits listed in `live` in `js/data.js` get the buttons Wait, Walk, Run, Sit and Stand up. Their clips are in `assets/video/live/<outfit>/`. A clip shows only the outfit it was filmed in, in the model's own skin tone and recommended size, so the buttons hide for anything else. The player is `js/live.js`.

## Videos
In `assets/video/`: `rail.mp4` (clothes rail) and `hero.mp4` (sell page, login). Add `sell.mp4` and the sell band and sell page use it by themselves. Until then the browser console shows one missing-file message for it, which is harmless.

## Not connected yet
Accounts, payments and a shared database. While `supabaseUrl` in `js/config.js` is empty, the site runs in preview mode: orders, products and store applications are saved only in the visitor's own browser, and **anyone can open `seller.html` and `admin.html`**. Do not put real orders or customer details in it.

Before the site goes public, connect log in, give each account a role (shopper, seller, team), and write Row Level Security rules in Supabase. Hiding a page in the browser does not protect its data. To publish a demo before then, leave `seller.html` and `admin.html` out.

## Before you go live
- **Photos.** These are stock photos of other people's clothes. Use them for the demo, then replace them with photos of the clothes you will really sell and ship.
- **Other brands.** Champion, Carhartt, Zara, Bershka and the printed tees belong to their owners. Only list them if a partner store really has them in stock.
- **People.** The stock photo licence does not cover the people in the pictures. Do not imply that they endorse MonSon.
- **Try-on is a preview.** For plain, printed, plaid, striped and linen tops, the model shows your garment's colour and print on a similar cut. Jackets, knits and sweatshirts use the photo itself, reshaped to the body.
- **Sizes.** Chest, waist and hips are estimated from height and weight. Replace the chart in `js/fit.js` with each store's real one.

## Licences
- Instrument Sans: SIL Open Font License (`assets/fonts/LICENSE.txt`)
- Clothing photos: supplied by you, mostly from Unsplash (https://unsplash.com/license). Keep the original file names, because they carry the photographers' names.
