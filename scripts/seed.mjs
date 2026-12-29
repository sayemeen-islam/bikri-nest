/**
 * BikriNest seed — creates test accounts through the EXISTING Better Auth
 * email/password flow (Better Auth hashes the passwords), then applies
 * trusted role fields directly in MongoDB (admin/promotion cannot happen via
 * public registration). Categories and listings are inserted only when
 * missing by natural key, so re-running never duplicates data.
 *
 * No fake orders, payments, reviews, or revenue are seeded: dashboard
 * statistics reflect only real records created through the app.
 *
 * Usage (from web/):
 *   node --env-file=.env scripts/seed.mjs
 *
 * Optional env:
 *   SEED_PASSWORD            common test password (default: BikriNest@123)
 *   SEED_DATABASE_NAME       target database (default: MONGODB_DB_NAME or BikriNest)
 *   SEED_ALLOW_PRODUCTION=true  required to seed when NODE_ENV=production
 */
import { MongoClient } from "mongodb";
import { auth } from "../src/lib/auth.js";

const DEMO_PASSWORD = process.env.SEED_PASSWORD || "BikriNest@123";
const DB_NAME = process.env.SEED_DATABASE_NAME || process.env.MONGODB_DB_NAME || "BikriNest";

if (process.env.NODE_ENV === "production" && process.env.SEED_ALLOW_PRODUCTION !== "true") {
  console.error("[seed] Refusing to seed while NODE_ENV=production. Set SEED_ALLOW_PRODUCTION=true to override explicitly.");
  process.exit(1);
}

const IMG = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;
const IMAGES = {
  phone: IMG("1511707171634-5f897ff02aa9"),
  laptop: IMG("1496181133206-80ce9b88a853"),
  headphones: IMG("1505740420928-5e560c06d30e"),
  chair: IMG("1506439773649-6e0eb8cfb237"),
  sofa: IMG("1555041469-a586c61ea9bc"),
  bike: IMG("1485965120184-e220f721d03e"),
  camera: IMG("1516035069371-29a1b244cc32"),
  watch: IMG("1524805444758-089113d48a6d"),
  shoes: IMG("1542291026-7eec264c27ff"),
  books: IMG("1544716278-ca5e3f4abd8c"),
  tv: IMG("1593359677879-a4bb92f829d1"),
  kettle: IMG("1594213114663-d94db9b17125"),
  jacket: IMG("1551028719-00167b16eac5"),
  guitar: IMG("1510915361894-db8b60106cb1"),
  desk: IMG("1518455027359-f3f8164ba6bd"),
};
const CAT_IMAGES = {
  Electronics: IMG("1498049794561-7780e7231661"),
  "Mobile Phones": IMG("1511707171634-5f897ff02aa9"),
  "Computers & Accessories": IMG("1496181133206-80ce9b88a853"),
  Furniture: IMG("1555041469-a586c61ea9bc"),
  Vehicles: IMG("1485965120184-e220f721d03e"),
  "Home Appliances": IMG("1556911220-bff31c812dba"),
  Fashion: IMG("1441986300917-64674bd600d8"),
  Books: IMG("1544716278-ca5e3f4abd8c"),
  "Sports & Outdoors": IMG("1461896836934-ffe607ba8211"),
  Other: IMG("1445205170230-053b83016050"),
};

const CATEGORIES = [
  ["Electronics", "TVs, audio, cameras and gadgets that still have plenty of life left."],
  ["Mobile Phones", "Smartphones and accessories from community sellers."],
  ["Computers & Accessories", "Laptops, desktops, keyboards, monitors and parts."],
  ["Furniture", "Sofas, chairs, desks and home storage."],
  ["Vehicles", "Bicycles, motorbikes and cars."],
  ["Home Appliances", "Kettles, washers, fridges and everyday helpers."],
  ["Fashion", "Clothing, shoes, watches and bags."],
  ["Books", "Novels, textbooks and magazines."],
  ["Sports & Outdoors", "Bikes, instruments, gear and outdoor equipment."],
  ["Other", "Everything else worth a second home."],
];

const ACCOUNTS = [
  { name: "BikriNest Admin", email: "admin@bikrinest.demo", role: "admin" },
  { name: "Tanvir Hasan", email: "tanvir@bikrinest.demo", role: "seller", businessName: "Tanvir's Gadget Corner", businessDescription: "Refurbished phones, laptops and audio gear from Dhaka — every item tested before listing.", phone: "+880 1700-100001", address: "Dhanmondi, Dhaka" },
  { name: "Arif Rahman", email: "arif@bikrinest.demo", role: "seller", businessName: "Arif Home Finds", businessDescription: "Pre-owned furniture and home appliances, cleaned and checked in Banani.", phone: "+880 1700-100002", address: "Banani, Dhaka" },
  { name: "Nusrat Ahmed", email: "nusrat@bikrinest.demo", role: "seller", businessName: "Nusrat's Closet & Books", businessDescription: "Fashion, books and everyday finds from Uttara sellers.", phone: "+880 1700-100003", address: "Uttara, Dhaka" },
  { name: "Rahim Ahmed", email: "rahim@bikrinest.demo", role: "user", phone: "+880 1700-100011", address: "Mirpur, Dhaka" },
  { name: "Nusrat Jahan", email: "nusrat.buyer@bikrinest.demo", role: "user", phone: "+880 1700-100012", address: "Uttara, Dhaka" },
  { name: "Samiul Islam", email: "samiul@bikrinest.demo", role: "user", phone: "+880 1700-100013", address: "Chattogram" },
];

// status: approved | pending | rejected ; featured flags a few
const LISTINGS = [
  { seller: "tanvir@bikrinest.demo", title: "Samsung Galaxy S22 — 128GB, like new", category: "Mobile Phones", description: "Barely used flagship with original box and charger. Battery health excellent, no scratches — selling because I upgraded.", price: 59900, condition: "like-new", location: "Dhanmondi, Dhaka", images: [IMAGES.phone], status: "approved", featured: true },
  { seller: "tanvir@bikrinest.demo", title: "MacBook Air M1 (2020) — 256GB", category: "Computers & Accessories", description: "Lightweight work laptop in good working order. Fresh macOS install, charger included. Small dent on one corner, priced accordingly.", price: 78900, condition: "used", location: "Dhanmondi, Dhaka", images: [IMAGES.laptop], status: "approved", featured: true },
  { seller: "tanvir@bikrinest.demo", title: "Sony WH-1000XM4 noise-cancelling headphones", category: "Electronics", description: "Great battery life, folds flat, case included. Pads replaced last year.", price: 17900, condition: "used", location: "Tejgaon, Dhaka", images: [IMAGES.headphones], status: "approved" },
  { seller: "tanvir@bikrinest.demo", title: "Canon EOS R50 mirrorless camera + kit lens", category: "Electronics", description: "Bought for a trip and used twice. Includes 18-45mm kit lens, bag and two batteries.", price: 97500, condition: "like-new", location: "Dhanmondi, Dhaka", images: [IMAGES.camera], status: "approved", featured: true },
  { seller: "tanvir@bikrinest.demo", title: "iPhone 12 — battery 84%, unlocked", category: "Mobile Phones", description: "Works perfectly, Face ID and cameras fine. Battery at 84%, so priced below other listings. Cable included.", price: 37500, condition: "used", location: "Mirpur, Dhaka", images: [IMAGES.phone], status: "approved" },
  { seller: "arif@bikrinest.demo", title: "3-seater fabric sofa — grey, very comfortable", category: "Furniture", description: "From a smoke-free home. Deep cushions, removable covers. Buyer arranges pickup from Banani.", price: 41500, condition: "used", location: "Banani, Dhaka", images: [IMAGES.sofa], status: "approved", featured: true },
  { seller: "arif@bikrinest.demo", title: "Solid wood study desk with drawers", category: "Furniture", description: "Sturdy desk, three drawers, recently polished. Perfect student desk.", price: 13500, condition: "used", location: "Banani, Dhaka", images: [IMAGES.desk], status: "approved" },
  { seller: "arif@bikrinest.demo", title: "Electric kettle 1.8L — fast boil", category: "Home Appliances", description: "Used for a few months, works like new. Selling because we received a gift set.", price: 1950, condition: "like-new", location: "Gulshan, Dhaka", images: [IMAGES.kettle], status: "approved" },
  { seller: "arif@bikrinest.demo", title: "43-inch 4K smart TV", category: "Electronics", description: "Crisp panel, no dead pixels, remote included. Wall bracket available on request.", price: 33900, condition: "refurbished", location: "Banani, Dhaka", images: [IMAGES.tv], status: "approved", featured: true },
  { seller: "arif@bikrinest.demo", title: "Vintage wooden dining chair set (4)", category: "Furniture", description: "Matching set of four, re-caned last year. A little wobble on one leg that a screwdriver fixes.", price: 10500, condition: "used", location: "Uttara, Dhaka", images: [IMAGES.chair], status: "pending" },
  { seller: "nusrat@bikrinest.demo", title: "Nike running shoes — UK 9, worn twice", category: "Fashion", description: "Wrong size for me. Lots of tread left, original box included.", price: 6900, condition: "like-new", location: "Uttara, Dhaka", images: [IMAGES.shoes], status: "approved" },
  { seller: "nusrat@bikrinest.demo", title: "Leather biker jacket — size M", category: "Fashion", description: "Genuine leather, broken in nicely, zipper smooth. No tears or stains.", price: 8900, condition: "used", location: "Uttara, Dhaka", images: [IMAGES.jacket], status: "approved" },
  { seller: "nusrat@bikrinest.demo", title: "Book bundle: 12 novels (mixed genres)", category: "Books", description: "Well-loved paperbacks in readable condition. Take the whole bundle for one price.", price: 2500, condition: "used", location: "Uttara, Dhaka", images: [IMAGES.books], status: "approved" },
  { seller: "nusrat@bikrinest.demo", title: "Acoustic guitar with case and tuner", category: "Sports & Outdoors", description: "Beginner-friendly guitar, new strings fitted. Includes padded case and clip tuner.", price: 11900, condition: "used", location: "Uttara, Dhaka", images: [IMAGES.guitar], status: "approved" },
  { seller: "nusrat@bikrinest.demo", title: "City bicycle — 7 gears, new tyres", category: "Vehicles", description: "Light frame city bike, serviced last month with new tyres and brake pads.", price: 22900, condition: "refurbished", location: "Uttara, Dhaka", images: [IMAGES.bike], status: "approved", featured: true },
  { seller: "tanvir@bikrinest.demo", title: "Smart watch — fitness tracker (boxed)", category: "Electronics", description: "Tracks steps, sleep and workouts. Battery lasts a week. Boxed with charger.", price: 7500, condition: "new", location: "Dhanmondi, Dhaka", images: [IMAGES.watch], status: "pending" },
  { seller: "arif@bikrinest.demo", title: "Mystery electronics box (mixed cables)", category: "Other", description: "Assorted cables and adapters of unknown provenance.", price: 1500, condition: "used", location: "Banani, Dhaka", images: [IMAGES.headphones], status: "rejected" },
];

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

async function main() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set (run with --env-file=.env)");
  const client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  const db = client.db(DB_NAME);
  const users = db.collection("user");
  const catsCol = db.collection("categories");
  const listingsCol = db.collection("listings");
  const appsCol = db.collection("sellerApplications");

  console.log(`[seed] target database: ${DB_NAME}`);

  // 1) Categories (natural key: name)
  let catsCreated = 0;
  const catByName = new Map();
  for (const [name, description] of CATEGORIES) {
    let cat = await catsCol.findOne({ name });
    if (!cat) {
      const doc = { name, description, image: CAT_IMAGES[name] || "", isActive: true, createdAt: daysAgo(14), updatedAt: daysAgo(14) };
      const { insertedId } = await catsCol.insertOne(doc);
      cat = { ...doc, _id: insertedId };
      catsCreated++;
    }
    catByName.set(name, cat);
  }
  console.log(`[seed] categories: ${catsCreated} created, ${CATEGORIES.length - catsCreated} already present`);

  // 2) Accounts via existing Better Auth signup (hashes generated by Better Auth)
  const byEmail = new Map();
  for (const acc of ACCOUNTS) {
    let existing = await users.findOne({ email: acc.email });
    if (!existing) {
      await auth.api.signUpEmail({
        body: {
          name: acc.name,
          email: acc.email,
          password: DEMO_PASSWORD,
          role: acc.role === "seller" ? "seller" : "user",
          businessName: acc.businessName,
          businessDescription: acc.businessDescription,
          phone: acc.phone,
          address: acc.address,
        },
      });
      existing = await users.findOne({ email: acc.email });
      if (!existing) throw new Error(`signup succeeded but user not found for ${acc.email}`);
      console.log(`[seed] created ${acc.email}`);
    } else {
      console.log(`[seed] exists  ${acc.email} (preserved)`);
    }
    byEmail.set(acc.email, existing);
  }

  const admin = byEmail.get("admin@bikrinest.demo");
  for (const acc of ACCOUNTS) {
    const u = byEmail.get(acc.email);
    const set = { role: acc.role, isBanned: false, updatedAt: new Date() };
    if (acc.role === "seller") {
      set.sellerStatus = "approved";
      set.businessName = acc.businessName;
      set.businessDescription = acc.businessDescription;
      set.phone = acc.phone; set.address = acc.address;
    }
    if (acc.role === "user") { set.sellerStatus = null; set.phone = acc.phone; set.address = acc.address; }
    if (acc.role === "admin") set.sellerStatus = null;
    await users.updateOne({ _id: u._id }, { $set: set });
    if (acc.role === "seller") {
      const existingApp = await appsCol.findOne({ userId: String(u._id), businessName: acc.businessName });
      if (!existingApp) {
        await appsCol.insertOne({
          userId: String(u._id), businessName: acc.businessName, businessDescription: acc.businessDescription,
          nidOrDocument: "Seeded seller (test account)", status: "approved",
          reviewedBy: String(admin._id), reviewedAt: daysAgo(10), createdAt: daysAgo(12), updatedAt: daysAgo(10),
        });
      }
    }
    byEmail.set(acc.email, await users.findOne({ _id: u._id }));
  }

  // 3) Listings (natural key: sellerId + title)
  let listingsCreated = 0;
  for (const [i, li] of LISTINGS.entries()) {
    const seller = byEmail.get(li.seller);
    const sellerId = String(seller._id);
    const cat = catByName.get(li.category);
    let doc = await listingsCol.findOne({ sellerId, title: li.title });
    if (!doc) {
      doc = {
        title: li.title, description: li.description, images: li.images,
        price: li.price, categoryId: String(cat._id), categoryName: cat.name,
        condition: li.condition, location: li.location, sellerId,
        status: li.status, isFeatured: Boolean(li.featured), isActive: li.status !== "rejected",
        views: 0, createdAt: daysAgo(12 - i), updatedAt: daysAgo(12 - i),
      };
      await listingsCol.insertOne(doc);
      listingsCreated++;
    }
  }
  console.log(`[seed] listings: ${listingsCreated} created, ${LISTINGS.length - listingsCreated} already present`);

  console.log("[seed] done. Accounts (common password from SEED_PASSWORD):");
  for (const acc of ACCOUNTS) {
    const u = byEmail.get(acc.email);
    console.log(`  - ${acc.email} | role=${u.role} | sellerStatus=${u.sellerStatus || "-"} | ${u.businessName || "-"}`);
  }
  await client.close();
  process.exit(0);
}

main().catch((e) => {
  console.error("[seed] FAILED:", e?.message || e);
  process.exit(1);
});
