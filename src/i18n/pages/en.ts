// Text of the help and company pages, in English. rw.ts and fr.ts must have the same shape.
// Placeholders filled in from src/lib/config.ts: {store} {phone} {email} {address}
// {kigaliFee} {provincesFee} {freeFrom} {momoCode}. Edit the wording freely; keep the placeholders.

export type InfoSection = { title: string; paragraphs?: string[]; list?: string[] };
export type InfoDoc = { title: string; description: string; lead: string; updated?: string; sections: InfoSection[] };
export type FaqDoc = { title: string; description: string; lead: string; groups: { title: string; items: { q: string; a: string }[] }[] };
export type ContactDoc = { title: string; description: string; lead: string; whatsappText: string; responseTime: string };

export type PagesContent = {
  about: InfoDoc;
  delivery: InfoDoc;
  returns: InfoDoc;
  privacy: InfoDoc;
  terms: InfoDoc;
  faq: FaqDoc;
  contact: ContactDoc;
};

export const en: PagesContent = {
  about: {
    title: "About {store}",
    description: "{store} sells genuine phones, laptops and electronics in Rwanda, with warranty and fast delivery.",
    lead: "We're a Kigali electronics shop with one simple idea: genuine devices at fair prices, delivered fast, with people you can actually reach when you need help.",
    sections: [
      {
        title: "Why we started",
        paragraphs: [
          "Buying a phone or laptop shouldn't be a gamble. Too many people in Rwanda end up with copies, refurbished devices sold as new, or warranties nobody honours.",
          "{store} sells only original products from trusted distributors. Every device is checked before it leaves our shop, and every price is shown clearly in Rwandan francs.",
        ],
      },
      {
        title: "Our promise",
        list: [
          "100% original devices, new and sealed unless clearly marked as refurbished or used",
          "A written warranty on every device",
          "Same-day or next-day delivery in Kigali, and 1–3 days to other provinces",
          "Pay the way you like: MTN MoMo, Airtel Money or cash on delivery",
          "7-day returns if a device is faulty",
          "Real people on WhatsApp and phone, Monday to Saturday",
        ],
      },
      {
        title: "How we work",
        paragraphs: [
          "We buy from official distributors and authorised importers, and we keep a record of every device's serial number (IMEI for phones). If you ever need to prove where your device came from, we can help.",
          "When you order, we call you to confirm the details, prepare your order, and our rider brings it to your door. You can check the device in front of the rider before you pay in cash.",
        ],
      },
      {
        title: "Where to find us",
        paragraphs: ["Our shop is in {address}. You can also pick up your order there for free. Call us on {phone} or write to {email}."],
      },
    ],
  },
  delivery: {
    title: "Delivery & payment",
    description: "Delivery fees, times and payment options for {store} orders in Rwanda.",
    lead: "We deliver everywhere in Rwanda. Here's what it costs, how long it takes and how you can pay.",
    sections: [
      {
        title: "Delivery fees",
        list: [
          "Kigali: {kigaliFee}",
          "Other provinces: {provincesFee}",
          "Free delivery on orders over {freeFrom}",
          "Pick up from our shop: always free",
        ],
      },
      {
        title: "Delivery times",
        list: [
          "Kigali: the same day for orders confirmed before 15:00, otherwise the next day",
          "Other provinces: 1 to 3 working days, by our rider or a trusted bus courier",
          "We deliver Monday to Saturday. We call you before the rider leaves.",
        ],
      },
      {
        title: "Ways to pay",
        list: [
          "MTN MoMo: pay online at checkout, or dial *182*8*1*{momoCode}# after ordering",
          "Airtel Money: pay online at checkout, or send the amount to our Airtel number shown on your order page",
          "Cash on delivery: pay the rider when you receive your order (MoMo on delivery works too)",
        ],
      },
      {
        title: "After you order",
        list: [
          "You get an order number, and an SMS if you gave your phone number",
          "We call you to confirm the order and the delivery address",
          "Your order is packed, checked and sent",
          "You can follow its status on your order page or on Track your order",
        ],
      },
    ],
  },
  returns: {
    title: "Returns & warranty",
    description: "{store} warranty and 7-day return policy for faulty devices.",
    lead: "Every device we sell comes with a warranty. If something is wrong, we'll make it right.",
    sections: [
      {
        title: "7-day returns for faulty devices",
        paragraphs: [
          "If your device has a fault within 7 days of delivery, bring it back or ask us to collect it. After checking, we replace it or refund you in full, the way you paid.",
          "Please keep the box, accessories and receipt, and don't remove any security labels.",
        ],
      },
      {
        title: "Warranty",
        paragraphs: [
          "The warranty period is shown on every product page (usually 6 to 24 months). It covers manufacturing faults: the device stops working, won't charge, or a part fails during normal use.",
          "During the warranty we repair the device through the brand's service centre or our technicians, or replace it if it can't be repaired.",
        ],
      },
      {
        title: "How to make a claim",
        list: [
          "Message us on WhatsApp or call {phone} with your order number",
          "Tell us what's wrong; a short video helps",
          "Bring the device to our shop or we arrange a pickup in Kigali",
          "We tell you within 2 working days whether it's repaired, replaced or refunded",
        ],
      },
      {
        title: "What isn't covered",
        list: [
          "Damage from drops, water or liquids, unless the device is sold as water resistant and was used as the maker allows",
          "Broken screens and damage after delivery",
          "Devices opened or repaired by someone else",
          "Normal wear, such as scratches or battery ageing after the first months",
          "Change of mind on devices that were opened and activated",
        ],
      },
    ],
  },
  privacy: {
    title: "Privacy policy",
    description: "How {store} collects, uses and protects your personal data.",
    lead: "We only collect what we need to deliver your order and look after you, and we never sell your data.",
    updated: "18 December 2026",
    sections: [
      {
        title: "What we collect",
        list: [
          "Your name, phone number and, if you give it, your email",
          "Your delivery address and any notes for the rider",
          "What you ordered, how you paid and the payment reference",
          "Messages you send us on WhatsApp, SMS or email",
        ],
      },
      {
        title: "Why we use it",
        list: [
          "To confirm, deliver and support your order, including warranty claims",
          "To send you order updates by SMS, WhatsApp or email",
          "To keep the records the law requires for sales and taxes",
          "To prevent fraud and keep the shop secure",
        ],
      },
      {
        title: "Who we share it with",
        paragraphs: [
          "Only with the people and services needed to serve you: our riders and couriers, our payment provider (for online MoMo and Airtel Money payments) and the services that send our SMS, WhatsApp messages and emails. They may only use your data for that purpose.",
          "We don't sell or rent your personal data, and we don't share it for advertising.",
        ],
      },
      {
        title: "On your phone",
        paragraphs: [
          "Your cart, wishlist and compare list are saved on your own device, not on our servers. We use a small cookie to remember your language, and the store app keeps a copy of pages you visited so they work offline.",
        ],
      },
      {
        title: "How long we keep it",
        paragraphs: ["We keep order records for as long as the law requires for accounting and taxes, and delete or anonymise other data when we no longer need it."],
      },
      {
        title: "Your rights",
        paragraphs: [
          "Under Rwanda's law on the protection of personal data and privacy, you can ask to see the data we hold about you, correct it, or have it deleted when we no longer need to keep it. Write to {email} or call {phone}; we answer within 30 days.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms of sale",
    description: "The terms that apply when you buy from {store}.",
    lead: "These terms apply to every order placed on our website. Please read them before ordering.",
    updated: "18 December 2026",
    sections: [
      {
        title: "Prices",
        paragraphs: [
          "Prices are in Rwandan francs (RWF) and include VAT where it applies. Delivery fees are shown at checkout before you order. Final prices and stock are confirmed when you place your order.",
        ],
      },
      {
        title: "Orders",
        paragraphs: [
          "Your order is a request to buy. It becomes final when we confirm it by phone or message. If a product turns out to be unavailable or wrongly priced, we tell you and you can change or cancel the order at no cost.",
        ],
      },
      {
        title: "Payment",
        paragraphs: [
          "You can pay by MTN MoMo, Airtel Money or cash on delivery. Online payments are processed by our payment provider; we never see or store your PIN.",
        ],
      },
      {
        title: "Delivery",
        paragraphs: [
          "We deliver to the address you give at checkout. Please check the device and accessories when you receive them and tell the rider straight away if anything is missing or damaged. See Delivery & payment for fees and times.",
        ],
      },
      {
        title: "Returns and warranty",
        paragraphs: ["Faulty devices can be returned within 7 days, and every device has a warranty. The details are on our Returns & warranty page."],
      },
      {
        title: "Responsibility",
        paragraphs: [
          "We're responsible for delivering the products you ordered in the condition described. We're not responsible for losses caused by using a device in a way the maker doesn't allow, or by delays outside our control.",
        ],
      },
      {
        title: "Law",
        paragraphs: ["These terms are governed by the laws of Rwanda. If we can't solve a problem together, it can be taken to the competent courts in Kigali."],
      },
    ],
  },
  faq: {
    title: "Frequently asked questions",
    description: "Answers about orders, delivery, payment and warranty at {store}.",
    lead: "Quick answers to the questions we hear most. Can't find yours? Write to us on WhatsApp.",
    groups: [
      {
        title: "Orders and delivery",
        items: [
          { q: "How long does delivery take?", a: "In Kigali, the same day for orders confirmed before 15:00, otherwise the next day. Other provinces take 1 to 3 working days." },
          { q: "How much is delivery?", a: "{kigaliFee} in Kigali and {provincesFee} to other provinces. Delivery is free on orders over {freeFrom}, and pickup from our shop is always free." },
          { q: "How do I track my order?", a: "Open the link in your confirmation SMS, or go to Track your order and enter your order number and phone number." },
          { q: "Can I change or cancel my order?", a: "Yes, until it leaves our shop. Call or WhatsApp us with your order number." },
        ],
      },
      {
        title: "Payment",
        items: [
          { q: "Which payment methods do you accept?", a: "MTN MoMo, Airtel Money and cash on delivery. You can also pay by MoMo when the rider arrives." },
          { q: "Is it safe to pay online?", a: "Yes. Online payments go through a licensed payment provider, and you confirm with your own PIN on your phone. We never ask for your PIN." },
          { q: "Do I get a receipt?", a: "Yes. Your order page is your receipt, and we can send an invoice with your name or company on request." },
        ],
      },
      {
        title: "Products and warranty",
        items: [
          { q: "Are your products original?", a: "Yes. We only sell genuine products from official distributors and authorised importers. Devices are new and sealed unless marked refurbished or used." },
          { q: "What does the warranty cover?", a: "Manufacturing faults during the warranty period shown on the product page. Damage from drops or liquids isn't covered." },
          { q: "What if my device is faulty?", a: "Tell us within 7 days of delivery and we replace it or refund you. After that, the warranty applies." },
          { q: "Can you help me choose?", a: "Of course. Send us your budget and what you need on WhatsApp and we'll suggest the best options. You can also compare up to 3 devices on the site." },
        ],
      },
    ],
  },
  contact: {
    title: "Contact us",
    description: "Call, WhatsApp, email or visit {store} in Kigali.",
    lead: "Questions about a product, an order or a warranty? We're happy to help.",
    whatsappText: "Hello {store}, I have a question.",
    responseTime: "We usually answer within an hour during opening hours.",
  },
};
