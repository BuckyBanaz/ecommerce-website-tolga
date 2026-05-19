import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding...");

  // 1. Clean existing records in reverse order of foreign key dependencies
  console.log("🧹 Clearing old database records...");
  await prisma.cmsConfig.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.group.deleteMany();
  await prisma.user.deleteMany();

  // 2. Create Users (Demo Admins and Demo Customers)
  console.log("👥 Creating user accounts...");
  const passwordHash = await bcrypt.hash("admin123", 10);

  await prisma.user.create({
    data: {
      name: "Super Admin",
      email: "super@lamp.com",
      passwordHash,
      role: "superadmin",
      avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=super",
    },
  });

  await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@lamp.com",
      passwordHash,
      role: "admin",
      avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=admin",
    },
  });

  await prisma.user.create({
    data: {
      name: "Moderator User",
      email: "mod@lamp.com",
      passwordHash,
      role: "moderator",
      avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=mod",
    },
  });

  // Create normal customer accounts matching the names in orders
  const customerNames = ["Sophie V.", "Mark D.", "Anna J.", "Jan K.", "Lisa M.", "Tom B."];
  const customers: any[] = [];

  for (let i = 0; i < customerNames.length; i++) {
    const name = customerNames[i];
    const email = `${name.split(" ")[0].toLowerCase()}@example.com`;
    const customerHash = await bcrypt.hash("customer123", 10);

    const u = await prisma.user.create({
      data: {
        id: `user-${i}`,
        name,
        email,
        passwordHash: customerHash,
        role: "customer",
        avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${name}`,
      },
    });
    customers.push(u);
  }

  // 2.5. Create Groups
  console.log("📂 Creating groups...");
  const groupsData = [
    { id: "indoor", name: "Indoor lighting" },
    { id: "outdoor", name: "Outdoor lighting" },
    { id: "bulbs", name: "Light bulbs" },
    { id: "business", name: "Business lighting" },
    { id: "smart", name: "Smart home" },
    { id: "accessories", name: "Accessories" },
  ];
  for (const group of groupsData) {
    await prisma.group.create({ data: group });
  }

  // 3. Create Categories
  console.log("🏷️ Creating categories...");
  const categoriesData = [
    { slug: "pendant-lamps", name: "Pendant lamps", image: "/assets/cat-pendant.jpg", group: "indoor" },
    { slug: "string-lights", name: "String lights", image: "/assets/cat-string.jpg", group: "outdoor" },
    { slug: "ceiling-lamps", name: "Ceiling lamps", image: "/assets/cat-ceiling.jpg", group: "indoor" },
    { slug: "wall-lamps", name: "Wall lamps", image: "/assets/cat-wall.jpg", group: "indoor" },
    { slug: "outdoor-lamps", name: "Outdoor lamps", image: "/assets/cat-outdoor.jpg", group: "outdoor" },
    { slug: "floor-lamps", name: "Floor lamps", image: "/assets/cat-floor.jpg", group: "indoor" },
    { slug: "smart-bulbs", name: "Smart bulbs", image: "/assets/cat-smart.jpg", group: "smart" },
    { slug: "lampshades", name: "Lampshades", image: "/assets/cat-shades.jpg", group: "accessories" },
    { slug: "table-lamps", name: "Table lamps", image: "/assets/cat-table.jpg", group: "indoor" },
    { slug: "chandeliers", name: "Chandeliers", image: "/assets/cat-chandelier.jpg", group: "indoor" },
    { slug: "led-bulbs", name: "LED bulbs", image: "/assets/cat-bulbs.jpg", group: "bulbs" },
    { slug: "office-lighting", name: "Office lighting", image: "/assets/cat-office.jpg", group: "business" },
  ];

  for (const cat of categoriesData) {
    await prisma.category.create({ data: cat });
  }

  // 4. Create Products matching frontend generation algorithm
  console.log("📦 Creating products...");
  const brands = ["Lumio", "Brilliant", "Calex", "Philips", "Eglo", "Steinhauer"];
  const names: Record<string, string[]> = {
    "pendant-lamps": ["Mira Rattan Pendant", "Nordic Dome Pendant", "Globe Glass Pendant", "Bamboo Bell Pendant"],
    "string-lights": ["Café Outdoor String Lights 10m", "Festoon LED Lights 20m"],
    "ceiling-lamps": ["Halo Plaster Ceiling Light", "Scallop Cloud Ceiling Lamp", "Round Flush Mount LED"],
    "wall-lamps": ["Spot Adjustable Wall Light", "Brass Sconce Wall Lamp"],
    "outdoor-lamps": ["Bollard Garden Path Light", "Solar Stake Light Set", "Wall Outdoor Lantern"],
    "floor-lamps": ["Tripod Rattan Floor Lamp", "Arc Marble Base Floor Lamp"],
    "smart-bulbs": ["Smart Color RGB Bulb E27", "Smart White Tunable Bulb E14"],
    lampshades: ["Pink Elephant Kids Shade", "Linen Drum Shade Natural"],
    "table-lamps": ["Rattan Cage Table Lamp", "Ceramic Vase Table Lamp"],
    chandeliers: ["Linear Crystal Chandelier", "Black Branch Chandelier"],
    "led-bulbs": ["Edison Filament LED 6W", "Globe LED Warm 8W"],
    "office-lighting": ["LED Panel 60x60 4000K", "Suspended Office Light"],
  };

  const createdProducts: any[] = [];
  let counter = 0;

  for (const [slug, list] of Object.entries(names)) {
    for (const n of list) {
      counter++;
      const price = +(19.95 + ((counter * 7) % 240)).toFixed(2);
      const onSale = counter % 3 === 0;
      const oldPrice = onSale ? +(price * 1.4).toFixed(2) : null;

      // Extract image category shorthand
      const imgShorthand = slug
        .replace("-lamps", "")
        .replace("-lights", "")
        .replace("-bulbs", "");

      const product = await prisma.product.create({
        data: {
          id: `p-${counter}`,
          slug: `${n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${counter}`,
          name: n,
          brand: brands[counter % brands.length],
          categorySlug: slug,
          price,
          oldPrice,
          rating: +(4 + ((counter % 10) / 10)).toFixed(1),
          reviewCount: 12 + counter * 7,
          image: `/assets/cat-${imgShorthand}.jpg`,
          color: ["Black", "White", "Brass", "Natural"][counter % 4],
          material: ["Metal", "Rattan", "Glass", "Fabric"][counter % 4],
          style: ["Modern", "Industrial", "Scandinavian", "Classic"][counter % 4],
          fitting: ["E27", "E14", "GU10", "Integrated LED"][counter % 4],
          inStock: counter % 11 !== 0,
          description:
            "A beautifully crafted lamp that combines functional lighting with timeless design. Perfect for setting the mood in any room.",
          specs: {
            Material: ["Metal", "Rattan", "Glass", "Fabric"][counter % 4],
            "Bulb fitting": ["E27", "E14", "GU10", "Integrated LED"][counter % 4],
            "Max wattage": `${[40, 60, 75, 100][counter % 4]}W`,
            Dimmable: counter % 2 === 0 ? "Yes" : "No",
            "IP rating": slug.includes("outdoor") ? "IP44" : "IP20",
            Warranty: "2 years",
          },
        },
      });

      createdProducts.push(product);

      // Create 3 reviews per product
      await prisma.review.create({
        data: {
          productId: product.id,
          name: "Sophie V.",
          rating: 5,
          title: "Beautiful lamp, fast delivery",
          text: "Ordered late in the evening and it arrived the next morning. The lamp is even nicer in person.",
        },
      });

      await prisma.review.create({
        data: {
          productId: product.id,
          name: "Mark D.",
          rating: 5,
          title: "Great service",
          text: "Helpful customer service when I had a question about the bulb fitting. Recommended!",
        },
      });

      await prisma.review.create({
        data: {
          productId: product.id,
          name: "Anna J.",
          rating: 4,
          title: "Looks lovely",
          text: "Looks great in the living room. One star less because assembly took a bit of time.",
        },
      });
    }
  }

  // 5. Create Mock Orders matching orders.ts
  console.log("🛒 Creating orders and items...");
  for (let i = 0; i < 15; i++) {
    const p1 = createdProducts[i % createdProducts.length];
    const p2 = createdProducts[(i + 3) % createdProducts.length];
    const qty1 = 1 + (i % 3);
    const qty2 = i % 2 === 0 ? 1 : 0;

    const items = [
      {
        productName: p1.name,
        productImage: p1.image,
        quantity: qty1,
        price: p1.price,
        variant: p1.color || "Default",
        productId: p1.id,
      },
      ...(qty2
        ? [
            {
              productName: p2.name,
              productImage: p2.image,
              quantity: 1,
              price: p2.price,
              variant: p2.color || "Default",
              productId: p2.id,
            },
          ]
        : []),
    ];

    const subtotal = items.reduce((s, it) => s + it.price * it.quantity, 0);
    const shipping = subtotal > 75 ? 0 : 5.95;
    const total = subtotal + shipping;

    const statuses = ["delivered", "shipped", "processing", "pending", "cancelled"];
    const namesList = ["Sophie V.", "Mark D.", "Anna J.", "Jan K.", "Lisa M.", "Tom B."];
    const date = new Date(2025, 3, 1 + i);

    const order = await prisma.order.create({
      data: {
        id: `ord-${i}`,
        orderNumber: `LG-${10000 + i}`,
        userId: `user-${i % 3}`,
        customerName: namesList[i % namesList.length],
        customerEmail: `${namesList[i % namesList.length].split(" ")[0].toLowerCase()}@example.com`,
        subtotal: +subtotal.toFixed(2),
        shipping,
        total: +total.toFixed(2),
        status: statuses[i % statuses.length],
        paymentMethod: ["iDEAL", "Credit Card", "PayPal"][i % 3],
        shippingAddress: `${100 + i} Main St, Amsterdam, NL`,
        createdAt: date,
        updatedAt: new Date(date.getTime() + 86400000),
      },
    });

    for (const item of items) {
      await prisma.orderItem.create({
        data: {
          orderId: order.id,
          productId: item.productId,
          productName: item.productName,
          productImage: item.productImage,
          quantity: item.quantity,
          price: item.price,
          variant: item.variant,
        },
      });
    }
  }

  // 6. Seed CMS dynamic config templates
  console.log("📺 Seeding CMS Dynamic configurations...");
  await prisma.cmsConfig.create({
    data: {
      key: "homepage_slider",
      value: {
        slides: [
          {
            id: 1,
            title: "Light Up Your Living Room",
            subtitle: "Spring Clearance Deals - Up to 40% Off on Pendant Lights",
            buttonText: "Shop Pendant Lights",
            link: "/category/pendant-lamps",
            image: "/assets/cat-pendant.jpg",
          },
          {
            id: 2,
            title: "Bring Light Outdoors",
            subtitle: "Stunning String Lights & Wall Lanterns for Balcony & Garden",
            buttonText: "Shop Outdoor",
            link: "/category/string-lights",
            image: "/assets/cat-string.jpg",
          },
        ],
      },
    },
  });

  // 7. Seed Catalog Attributes
  console.log("⚙️ Seeding Catalog Attributes (Brands, Colors, etc.)...");

  const attributesSeed = [
    {
      key: "brands",
      values: ["Philips", "Eglo", "Brilliant", "Steinhauer", "Calex"]
    },
    {
      key: "materials",
      values: ["Glass", "Metal", "Plastic", "Wood", "Concrete", "Rattan"]
    },
    {
      key: "rooms",
      values: ["Living room", "Bedroom", "Bathroom", "Kitchen", "Outdoor"]
    },
    {
      key: "styles",
      values: ["Modern", "Industrial", "Vintage", "Classic", "Design"]
    },
    {
      key: "forms",
      values: ["Round", "Square", "Cylinder", "Globe", "Oval"]
    },
    {
      key: "fittings",
      values: ["E27", "E14", "GU10", "G9", "Integrated LED"]
    },
    {
      key: "lamp-types",
      values: ["Dome lamps", "Smart pendant", "Bathroom pendant", "Spotlight"]
    },
    {
      key: "ip-ratings",
      values: ["IP20", "IP44", "IP65", "IP67"]
    },
    {
      key: "dimmers",
      values: ["Wall switch", "Remote control", "App", "Not dimmable"]
    },
    {
      key: "switches",
      values: ["Cord switch", "Touch switch", "Pull switch", "No switch"]
    }
  ];

  for (const attr of attributesSeed) {
    const value = attr.values.map((name, i) => ({ id: `${attr.key}-${i}`, name }));
    await prisma.cmsConfig.create({
      data: { key: attr.key, value: value as any }
    });
  }

  // Colors & Light Colors need Hex
  const colorData = [
    { id: "colors-0", name: "Black", hex: "#000000" },
    { id: "colors-1", name: "White", hex: "#ffffff" },
    { id: "colors-2", name: "Gold", hex: "#FFD700" },
    { id: "colors-3", name: "Silver", hex: "#C0C0C0" },
    { id: "colors-4", name: "Copper", hex: "#B87333" },
  ];
  await prisma.cmsConfig.create({
    data: { key: "colors", value: colorData as any }
  });

  const lightColorData = [
    { id: "light-colors-0", name: "Warm White", hex: "#FDF4E3" },
    { id: "light-colors-1", name: "Cool White", hex: "#F4FDFF" },
    { id: "light-colors-2", name: "Neutral White", hex: "#FFFFF0" },
    { id: "light-colors-3", name: "RGB", hex: "#FF0000" }, 
  ];
  await prisma.cmsConfig.create({
    data: { key: "light-colors", value: lightColorData as any }
  });

  console.log("✨ Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Error during database seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
