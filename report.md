# Gogari: work report

Men's fashion marketplace for Pakistan. Many shops sell in one place, and each shop sets its own delivery charges.

Last updated: 12 December 2026

## Summary

| Date | Work | Status |
|---|---|---|
| 11 Dec 2026, morning | First frontend: brand, catalogue, city delivery | Done, commit `4812e54` (10:36) |
| 11 Dec 2026, morning | Real Gogari logo added | Done, commit `5c43095` (10:56) |
| 12 Dec 2026, evening | Rebuilt as a marketplace: noon-style layout, Daraz-style filters | Done, not committed yet |

## 11 December 2026: first version

- Set up the project and turned it into a menswear store.
- Brand theme: obsidian, ivory and gold.
- Sample catalogue with HD photos from Pexels.
- Pages: home, explore, product, brands, saved, bag, checkout, order placed, account.
- Delivery set by each seller for each city, with a seller page to edit the charges.
- Real Gogari logo in the header, app icon and footer.

## 12 December 2026: marketplace version

The first version looked like a single brand's website. It now works like a marketplace.

### Layout (noon as the reference)

- Dark header that stays on screen: logo, "Deliver to" city, large search, login, orders, wishlist, cart.
- Search suggests categories, products and shops while typing.
- Category bar with a drop-down menu for each category.
- Home page: banners, category circles, today's deals with a timer, best picks, new this week, shop the look, top shops.
- Product cards: shop name, verified mark, rating, number sold, old price, % off, delivery charge for the chosen city, and a "+" button to add to the cart without opening the product.
- Product page: photos, options and a "Sold by" box with delivery for the chosen city.
- Phone: bottom bar with Home, Categories, Deals, Cart and Account.

### Filters (Daraz as the reference)

- Category and type
- Brand
- Size (clothing, waist and shoe sizes)
- Service and promotion: new, on sale, today's deals, free delivery, verified shop, in stock
- Shipped from (province)
- Price, minimum to maximum
- Rating, "and up"
- Colour, material, fit, occasion
- Sort, grid or list view, page numbers, and chips that remove one filter at a time
- On a phone, the filters open in a side panel
- Filters are kept in the link, so a filtered page can be shared

### Catalogue

- 12 categories with types inside each
- 10 shops with a city, rating and verified mark
- 59 products, with smaller copies of the photos so pages load faster

### Other pages

- New categories page
- New "Sell on Gogari" page with a shop application form
- Cart, checkout, shops, wishlist and account changed to match the new look
- Pages left from the old template now lead to Gogari pages
- Sitemap now lists Gogari pages

### Tests on 12 December

- Production build passed.
- Filters, search, sorting pages, quick add, buy now and a full test order were run in Chrome with no page errors.
- Main pages were checked at desktop size, and at phone size (390 px) with no sideways scrolling.

### Second pass, same evening

- Product page: swipe photos on a phone, enlarge under the mouse on a computer, price shown beside the buy buttons, "Add more from this shop, pay delivery once", and a ratings and reviews section with a form.
- Cart: progress towards each shop's free delivery, total saving, "Move to wishlist", suggested items (same shops first), and a checkout bar that stays on screen on a phone.
- Filters: number of products beside each option. Options with no results are switched off.
- Category pages: quick buttons for each type. Categories page: popular products.
- "Added to cart" message with a link to the cart on every page.
- Recently viewed products on the home, product and empty cart pages.
- Cards: second photo on mouse over, less empty space.
- Cart quantity cannot go above the stock a shop has left.

### Home 2 (client request, 12 December, 6:39 pm)

- Second home page at `/home-2`. The first one stays at `/`.
- Sliding banner with 5 slides: moves by itself every 5 seconds, swipe on a phone, arrows, dots and a pause button.
- White header with a black category bar. Opening Home 2 keeps this header on every page; opening the first home page brings the dark header back.

## What is still a preview

- **Products, prices, shops, ratings and sold counts are samples.** Replace them with real data before launch.
- **The today's deals timer** counts down to midnight. It is not linked to a real offer.
- **Orders** are saved only in the customer's browser. No email is sent to the shop yet.
- **Written reviews** are saved only in the browser of the person who writes them.
- **Login, the shop application form and the seller delivery page** are not connected to a server.
- **Return and payment text** (7 days, pay on delivery) must be confirmed by the business.

## Next steps

1. GitHub repository link, then commit and push.
2. Hosting and domain.
3. Server: accounts, products, orders, order emails, seller approval.
4. Real shops, products and photos.

## 15 December 2026: new brand colors and logo

Source files: `Downloads/Gogari_Branding.png` and `Downloads/Gogari_Logo.png`.

- Palette in `tailwind.config.ts` (`gg-*`): black `#111111`, white `#FFFFFF`, light grey `#F5F5F5`, lime `#D4F542`. Muted text `#5F5F5F`, borders `#E5E5E5`. Green stays for ratings and discounts.
- Lime is used for Buy now, hero Shop buttons, Open a shop, deal badges, cart counts and the Today's deals panel. Lime is never used as text on white, so the review stars, radio rings and card hover borders now use black or grey.
- New `lime` variant in the `Button` component (`components/gogari/ui.tsx`). Add to cart stays black.
- Logo: the header shows only the "gogari" wordmark (black on the white header, white on the black header). The old G monogram is no longer used in the header.
- Regenerated `public/gogari/logo-wordmark.png`, `logo-wordmark-white.png`, `logo-full.png`, `logo-mark.png`, `icon.png`, plus `app/icon.png` and `app/apple-icon.png` (black "g" on a lime tile).
- Browser theme color is `#111111`.

## 15 December 2026: announcement bar

- Lime announcement bar above the header on every page (`AnnouncementBar` in `components/gogari/Shell.tsx`). It rotates four messages every 4 seconds: cash on delivery, menswear from shops across Pakistan, 7-day returns, free delivery on selected shops.
- On large screens it also shows Track order, Help and Sell on Gogari links on the right.
- The bar scrolls away; the header below stays sticky as before.

## 25 December 2026: categories from the client sheet

The client's "Ecom Categories" sheet (Gogari.pk tab) is now the category tree.

- 12 main categories with their sub-categories: T-Shirts, Shirts, Bottomwear, Eastern Wear, Formal Wear, Winter Wear, Activewear, Plus Size, Sleepwear, Footwear, Accessories, Innerwear.
- A product can be listed in more than one place. For example, the hoodie is in Winter Wear > Hoodies and in Activewear > Gym Wear.
- Sheet rule: a category shows only when it has at least 3 products. Sleepwear and Innerwear are hidden for now because there are no products in them yet. Empty sub-categories are hidden too.
- Main menu in the sheet's order: Clothing, Eastern Wear, Plus Size, Activewear, Footwear, Accessories, Brands, Sale. "Clothing" opens one page with T-Shirts, Shirts, Bottomwear, Formal Wear, Winter Wear (and Sleepwear and Innerwear when they have products). Brands goes to the shops list. Sale shows products with a discount.
- Filters in the sheet's order: Brand, Size (XS to 6XL), Price, Colour, Fabric, Fit, Occasion, Season. Service, Shipped from and Rating stay below them.
- Season (Summer, Winter, All season) is worked out from the category and fabric for now. The seller will set it when the backend is ready.
- Product page shows Category · Sub-category and Season.
- Sherwani has no place in the sheet, so it is under Formal Wear > Suits for now. Boots and loafers are under Footwear > Formal Shoes.
- The sample products are the same as before; only where they are listed has changed.
