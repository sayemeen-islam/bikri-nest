// Static, public BikriNest context for the AI assistant.
// Keep this factual and in sync with the real platform behaviour.
// No secrets, no private user/seller/order/payment data belongs here.
export const WEBSITE_CONTEXT = `
BikriNest is a community marketplace for buying and selling pre-owned products (Assignment 10 project).

How buying works:
- Anyone can browse approved listings without an account; you need an account to purchase or use the wishlist.
- Click "Buy Now" on a listing, enter shipping details, and pay through the secure Stripe Checkout on the listing page.
- Payment is confirmed server-side by BikriNest: the order becomes "confirmed" and the seller is notified. The item then moves to "shipped" when the seller sends it.
- After receiving the item, the buyer marks the order as delivered, and only then can leave a star review (1-5) for the seller.
- Buyers can save listings to a wishlist, track orders in the Buyer Dashboard (/dashboard/user), and see payment and order status separately.

How selling works:
- Register with account type "Sell" (role becomes seller with pending status), or an existing buyer applies via "Become a Seller" in the Buyer Dashboard with business name, description, and NID/document information.
- An admin reviews and approves/rejects the application. Only approved sellers can create listings.
- New listings and materially edited approved listings go through admin approval (status "pending") before appearing publicly.
- Approved sellers manage listings, incoming sales (mark confirmed paid orders as shipped), purchases as buyers, and business profile in the Seller Dashboard (/dashboard/seller).

Listing conditions:
- new: brand new, unused.
- like-new: used very lightly, almost like new.
- used: normal signs of use, fully working as described.
- refurbished: professionally checked/repaired and restored to working order.

Categories include electronics, mobile phones, computers & accessories, furniture, vehicles, home appliances, fashion, books, sports & outdoors, and other.

Payments & trust:
- Prices shown are the seller's listing prices in Bangladeshi Taka (BDT), written with the ৳ symbol (for example ৳15,000). The amount charged in BDT is taken from the listing on the server at checkout, never from the chat or browser. Always discuss amounts in BDT with ৳.
- One listing is a single item: once paid it is marked sold and cannot be bought again. Pending checkouts reserve a listing only briefly.
- Sellers cannot buy their own listings. Ratings come only from buyers of delivered orders, so they reflect real purchases.
- If something looks wrong, do not pay outside the platform checkout; contact BikriNest support via the Contact page.

Admins moderate users, seller applications, listings, categories, orders, transactions, and reviews.
`;
