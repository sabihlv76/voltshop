import type Database from "better-sqlite3";
import { slugify } from "./format";

type SeedProduct = {
  name: string;
  brand: string;
  category: string;
  price: number;
  compareAt?: number;
  stock: number;
  featured?: boolean;
  dealHours?: number;
  warranty?: string;
  description: string;
  specs: [string, string][];
};

// Sample catalogue so the store isn't empty on first run.
// Delete these from the admin portal once you add your own products.
const SAMPLE: SeedProduct[] = [
  {
    name: "Samsung Galaxy A55 5G 256GB",
    brand: "Samsung",
    category: "phones",
    price: 520000,
    compareAt: 585000,
    stock: 14,
    featured: true,
    dealHours: 30,
    warranty: "12 months",
    description:
      "A premium mid-range phone with a bright 120Hz AMOLED screen, strong battery life and a metal frame. Great for photos, social media and everyday speed.",
    specs: [["Display", '6.6" Super AMOLED, 120Hz'], ["Storage", "256GB"], ["RAM", "8GB"], ["Camera", "50MP + 12MP + 5MP"], ["Battery", "5000mAh, 25W"], ["Network", "5G, Dual SIM"]],
  },
  {
    name: "iPhone 15 128GB",
    brand: "Apple",
    category: "phones",
    price: 1150000,
    compareAt: 1250000,
    stock: 6,
    featured: true,
    warranty: "12 months",
    description:
      "Dynamic Island, a 48MP main camera and USB-C. Original, sealed in box, with full activation support.",
    specs: [["Display", '6.1" Super Retina XDR'], ["Storage", "128GB"], ["Chip", "A16 Bionic"], ["Camera", "48MP + 12MP"], ["Port", "USB-C"], ["Network", "5G, eSIM + nano SIM"]],
  },
  {
    name: "Tecno Camon 30 256GB",
    brand: "Tecno",
    category: "phones",
    price: 310000,
    compareAt: 345000,
    stock: 22,
    dealHours: 12,
    warranty: "12 months",
    description: "Big screen, big battery and a 50MP selfie camera built for content creators.",
    specs: [["Display", '6.78" AMOLED, 120Hz'], ["Storage", "256GB"], ["RAM", "8GB (+8GB extended)"], ["Selfie", "50MP"], ["Battery", "5000mAh, 70W"]],
  },
  {
    name: "Infinix Hot 40i 128GB",
    brand: "Infinix",
    category: "phones",
    price: 145000,
    stock: 40,
    warranty: "12 months",
    description: "An affordable everyday phone with a large display and all-day battery.",
    specs: [["Display", '6.56" 90Hz'], ["Storage", "128GB"], ["RAM", "4GB"], ["Battery", "5000mAh, 18W"]],
  },
  {
    name: 'MacBook Air 13" M3 8GB/256GB',
    brand: "Apple",
    category: "laptops",
    price: 1650000,
    compareAt: 1790000,
    stock: 4,
    featured: true,
    warranty: "12 months",
    description:
      "Thin, silent and fast. The M3 chip handles office work, design and light video editing with up to 18 hours of battery.",
    specs: [["Chip", "Apple M3, 8-core CPU"], ["Memory", "8GB unified"], ["Storage", "256GB SSD"], ["Display", '13.6" Liquid Retina'], ["Battery", "Up to 18 hours"], ["Weight", "1.24 kg"]],
  },
  {
    name: "HP Pavilion 15 Core i5 16GB/512GB",
    brand: "HP",
    category: "laptops",
    price: 780000,
    compareAt: 850000,
    stock: 9,
    dealHours: 48,
    warranty: "12 months",
    description: "A dependable laptop for students and professionals, with a full-size keyboard and fast SSD.",
    specs: [["CPU", "Intel Core i5 (13th gen)"], ["RAM", "16GB DDR4"], ["Storage", "512GB SSD"], ["Display", '15.6" FHD IPS'], ["OS", "Windows 11 Home"]],
  },
  {
    name: "Lenovo IdeaPad Slim 3 Ryzen 5",
    brand: "Lenovo",
    category: "laptops",
    price: 620000,
    stock: 12,
    warranty: "12 months",
    description: "Light, quick and affordable. Ideal for school, browsing and office work.",
    specs: [["CPU", "AMD Ryzen 5 7520U"], ["RAM", "8GB"], ["Storage", "512GB SSD"], ["Display", '15.6" FHD']],
  },
  {
    name: "Samsung Galaxy Tab A9+ 64GB",
    brand: "Samsung",
    category: "tablets",
    price: 260000,
    compareAt: 290000,
    stock: 10,
    warranty: "12 months",
    description: "A big 11-inch screen for streaming, reading and learning, with quad speakers.",
    specs: [["Display", '11" 90Hz'], ["Storage", "64GB + microSD"], ["RAM", "4GB"], ["Battery", "7040mAh"]],
  },
  {
    name: "Sony WH-1000XM5 Wireless Headphones",
    brand: "Sony",
    category: "audio",
    price: 420000,
    compareAt: 480000,
    stock: 5,
    featured: true,
    dealHours: 20,
    warranty: "12 months",
    description: "Industry-leading noise cancelling, 30-hour battery and crystal clear calls.",
    specs: [["Type", "Over-ear, wireless"], ["Noise cancelling", "Yes, adaptive"], ["Battery", "30 hours"], ["Charging", "USB-C, 3 min = 3 hours"]],
  },
  {
    name: "JBL Flip 6 Portable Speaker",
    brand: "JBL",
    category: "audio",
    price: 135000,
    compareAt: 150000,
    stock: 18,
    warranty: "6 months",
    description: "Loud, punchy and waterproof (IP67). Take the party anywhere.",
    specs: [["Battery", "12 hours"], ["Waterproof", "IP67"], ["Connectivity", "Bluetooth 5.1"]],
  },
  {
    name: "Oraimo FreePods 4 ANC Earbuds",
    brand: "Oraimo",
    category: "audio",
    price: 38000,
    stock: 60,
    warranty: "6 months",
    description: "Affordable true wireless earbuds with active noise cancellation.",
    specs: [["Battery", "Up to 35 hours with case"], ["ANC", "Yes"], ["Water resistance", "IPX5"]],
  },
  {
    name: "Apple Watch SE 44mm (GPS)",
    brand: "Apple",
    category: "watches",
    price: 380000,
    stock: 7,
    warranty: "12 months",
    description: "Track workouts, sleep and heart rate. Get notifications on your wrist.",
    specs: [["Size", "44mm"], ["Connectivity", "GPS"], ["Water resistance", "50m"], ["Works with", "iPhone"]],
  },
  {
    name: "PlayStation 5 Slim Digital",
    brand: "Sony",
    category: "gaming",
    price: 690000,
    compareAt: 750000,
    stock: 3,
    featured: true,
    warranty: "12 months",
    description: "Lightning-fast loading, 4K gaming and the DualSense controller.",
    specs: [["Storage", "1TB SSD"], ["Resolution", "Up to 4K 120Hz"], ["Edition", "Digital (no disc drive)"]],
  },
  {
    name: 'Hisense 43" 4K Smart TV',
    brand: "Hisense",
    category: "tv",
    price: 395000,
    compareAt: 440000,
    stock: 8,
    dealHours: 40,
    warranty: "24 months",
    description: "Crisp 4K picture with Netflix, YouTube and screen mirroring built in.",
    specs: [["Size", '43"'], ["Resolution", "4K UHD"], ["Smart OS", "VIDAA"], ["HDMI", "3 ports"]],
  },
  {
    name: "Anker 20,000mAh Power Bank",
    brand: "Anker",
    category: "accessories",
    price: 45000,
    stock: 50,
    warranty: "18 months",
    description: "Charge your phone up to 4 times. Essential for long days and power cuts.",
    specs: [["Capacity", "20,000mAh"], ["Output", "20W USB-C PD"], ["Ports", "USB-C + USB-A"]],
  },
  {
    name: "Samsung 25W Fast Charger (USB-C)",
    brand: "Samsung",
    category: "accessories",
    price: 18000,
    stock: 80,
    warranty: "6 months",
    description: "Original Samsung super fast charger. Cable included.",
    specs: [["Power", "25W"], ["Connector", "USB-C to USB-C"]],
  },
];

export function seedProducts(db: Database.Database) {
  const insert = db.prepare(`
    INSERT INTO products
      (slug, name, brand, category, price, compare_at_price, stock, description, specs, images, warranty, featured, deal_ends_at)
    VALUES
      (@slug, @name, @brand, @category, @price, @compareAt, @stock, @description, @specs, @images, @warranty, @featured, @dealEndsAt)
  `);
  const now = Date.now();
  const run = db.transaction(() => {
    for (const p of SAMPLE) {
      insert.run({
        slug: slugify(p.name),
        name: p.name,
        brand: p.brand,
        category: p.category,
        price: p.price,
        compareAt: p.compareAt ?? null,
        stock: p.stock,
        description: p.description,
        specs: JSON.stringify(p.specs.map(([label, value]) => ({ label, value }))),
        images: JSON.stringify([`/seed/${p.category}-a.webp`, `/seed/${p.category}-b.webp`]),
        warranty: p.warranty ?? "",
        featured: p.featured ? 1 : 0,
        dealEndsAt: p.dealHours ? new Date(now + p.dealHours * 3600_000).toISOString() : null,
      });
    }
  });
  run();
}
