export const TRENDING_SEARCHES = [
  "ANC headphones",
  "Smartwatch",
  "Coffee maker",
  "Mechanical keyboard",
  "Running shoes",
  "Vitamin C serum",
  "Standing desk",
  "Gifts under $50",
];

export const CATEGORY_METADATA = {
  Electronics: {
    tagline: "Precision Audio, Smart Wearables & Next-Gen Gear",
    description:
      "Flagship wireless audio, 4K displays, smart home essentials, and creator hardware engineered for everyday reliability.",
    accent: "teal",
    bannerImage:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&h=420&fit=crop",
  },
  "Home & Garden": {
    tagline: "Elevated Kitchen Craft & Serene Living Spaces",
    description:
      "Artisanal pour-over coffee gear, smart lighting, kitchen appliances, and breathable linens designed for cozy modern homes.",
    accent: "coral",
    bannerImage:
      "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=1200&h=420&fit=crop",
  },
  Sports: {
    tagline: "Performance Training, Trail Gear & Recovery",
    description:
      "Responsive running footwear, adjustable home-gym weights, camping essentials, and recovery tools built for every workout.",
    accent: "gold",
    bannerImage:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&h=420&fit=crop",
  },
  Clothing: {
    tagline: "Organic Staples & All-Season Tailored Layers",
    description:
      "Fair-trade cotton essentials, heavyweight fleece hoodies, stretch chinos, and refined cold-weather outerwear.",
    accent: "plum",
    bannerImage:
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=1200&h=420&fit=crop",
  },
  Accessories: {
    tagline: "Thoughtful Carry, Travel & Everyday Details",
    description:
      "RFID-shielded leather goods, weatherproof commuter backpacks, polarized eyewear, and hardshell luggage built to travel.",
    accent: "teal",
    bannerImage:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=1200&h=420&fit=crop",
  },
  "Office Supplies": {
    tagline: "Ergonomic Workstations & Focus Essentials",
    description:
      "Dual-motor standing desks, ultrawide monitors, lumbar task chairs, and aluminum risers crafted for deep work.",
    accent: "coral",
    bannerImage:
      "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=1200&h=420&fit=crop",
  },
  "Beauty & Personal Care": {
    tagline: "Clinical Glow & Effortless Daily Rituals",
    description:
      "Dermatologist-tested Vitamin C serums, ionic styling tools, sonic oral care, and botanical skincare kits.",
    accent: "plum",
    bannerImage:
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=1200&h=420&fit=crop",
  },
  Books: {
    tagline: "Bestsellers, Systems Craft & Collector Editions",
    description:
      "Timeless fiction, practical habit guides, illustrated cookbooks, and essential software engineering reads.",
    accent: "gold",
    bannerImage:
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=1200&h=420&fit=crop",
  },
  "Toys & Games": {
    tagline: "STEM Building, Strategy Tabletop & Play",
    description:
      "Magnetic STEM tiles, classic strategy board games, mechanical wooden model kits, and outdoor RC adventures.",
    accent: "coral",
    bannerImage:
      "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=1200&h=420&fit=crop",
  },
};

export function inferBrand(name = "") {
  const first = String(name).split(/\s+/)[0]?.replace(/[^a-zA-Z0-9-]/g, "");
      return first && first.length > 1 ? first : "Shopora AI";
}

export function enrichProduct(p) {
  return {
    ...p,
    brand: p.brand || inferBrand(p.name),
    stockCount:
      typeof p.stockCount === "number" ? p.stockCount : p.inStock ? 24 : 0,
  };
}

const STOP_WORDS = new Set([
  "i", "me", "my", "need", "want", "looking", "for", "a", "an", "the", "some",
  "show", "find", "give", "recommend", "best", "good", "top", "rated", "cheap",
  "budget", "under", "below", "less", "than", "over", "above", "with", "and",
  "or", "in", "on", "to", "of", "products", "product", "items", "item", "gifts",
  "gift", "please", "can", "you", "help", "compare", "vs", "versus", "between",
  "these", "three", "two", "which", "should", "buy", "university", "work",
]);

export function localCompare(items, useCase = "") {
  if (!items || items.length < 2) return null;
  const cheapest = [...items].sort((a, b) => a.price - b.price)[0];
  const topRated = [...items].sort(
    (a, b) => b.rating - a.rating || (b.reviews || 0) - (a.reviews || 0)
  )[0];

  const analysis = items.map((item) => {
    const pros = [...(item.features || []).slice(0, 3)];
    if (item.id === cheapest.id) {
      pros.unshift(`Lowest price at $${Number(item.price).toFixed(2)}`);
    }
    if (item.id === topRated.id) {
      pros.unshift(`Highest rated (${Number(item.rating).toFixed(1)}★)`);
    }

    const cons = [];
    if (item.price > cheapest.price * 1.4) {
      cons.push(
        `Priced higher than ${cheapest.name} ($${Number(cheapest.price).toFixed(2)})`
      );
    }
    if (!item.inStock) cons.push("Currently out of stock");
    if (cons.length === 0) cons.push("No major drawbacks in listed specs");

    const bestFor =
      item.id === cheapest.id
        ? `Value-focused buyers shopping ${item.category}`
        : item.id === topRated.id
        ? `Buyers prioritizing top reviews (${Number(item.rating).toFixed(1)}★)`
        : `Balanced everyday ${item.category} use`;

    return {
      id: item.id,
      name: item.name,
      price: item.price,
      rating: item.rating,
      reviews: item.reviews,
      pros: pros.slice(0, 4),
      cons,
      bestFor,
      specifications: item.specifications || {},
    };
  });

  const focus = useCase ? ` for ${useCase}` : "";
  return {
    summary: `Grounded comparison of ${items.length} products${focus}: ${cheapest.name} leads on price ($${Number(cheapest.price).toFixed(2)}), while ${topRated.name} leads on customer ratings (${Number(topRated.rating).toFixed(1)}★ across ${topRated.reviews || 0} reviews).`,
    bestValueId: cheapest.id,
    topRatedId: topRated.id,
    items: analysis,
    groundedInCatalog: true,
  };
}

export function localConciergeQuery(query, catalog) {
  const lower = query.toLowerCase();

  let maxPrice = null;
  const maxMatch = lower.match(
    /(?:under|below|less than|max|budget of?)\s*\$?(\d+(?:\.\d+)?)/
  );
  if (maxMatch) {
    maxPrice = parseFloat(maxMatch[1]);
  } else if (lower.includes("cheap") || lower.includes("affordable")) {
    maxPrice = 60;
  }

  let minPrice = null;
  const minMatch = lower.match(/(?:over|above|more than)\s*\$?(\d+(?:\.\d+)?)/);
  if (minMatch) minPrice = parseFloat(minMatch[1]);

  const wantsTop =
    lower.includes("best") ||
    lower.includes("top") ||
    lower.includes("popular") ||
    lower.includes("highest");

  const wantsCompare =
    lower.includes("compare") ||
    lower.includes(" vs ") ||
    lower.includes("versus");

  const tokens = lower
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

  const candidates = catalog.filter((p) => {
    if (maxPrice !== null && p.price > maxPrice) return false;
    if (minPrice !== null && p.price < minPrice) return false;
    return true;
  });

  const scored = candidates.map((p) => {
    const nameL = (p.name || "").toLowerCase();
    const brandL = (p.brand || "").toLowerCase();
    const catL = (p.category || "").toLowerCase();
    const descL = (p.description || "").toLowerCase();
    const featL = (p.features || []).join(" ").toLowerCase();
    const specsL = Object.entries(p.specifications || {})
      .map(([k, v]) => `${k} ${v}`)
      .join(" ")
      .toLowerCase();

    let score = 0;
    for (const token of tokens) {
      if (nameL.includes(token)) score += 7;
      if (brandL.includes(token)) score += 5;
      if (catL.includes(token)) score += 4.5;
      if (featL.includes(token)) score += 3.5;
      if (specsL.includes(token)) score += 2.5;
      if (descL.includes(token)) score += 2;
    }

    if (wantsTop) score += (p.rating || 0) * 1.1;
    if (tokens.length === 0) {
      score += (p.rating || 0) + (p.reviews || 0) / 1000;
    }

    return { product: p, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const threshold = tokens.length > 0 ? (wantsTop ? 6.5 : 0.5) : 0;
  const matched = scored
    .filter((s) => s.score > threshold)
    .slice(0, 3)
    .map((m) => m.product);

  if (matched.length === 0) {
    const budgetText = maxPrice !== null ? ` under $${maxPrice}` : "";
    return {
      response: `I didn't find an exact match${budgetText} in the current Shopora AI catalog for "${query}". Try adjusting your budget or asking about headphones, smartwatches, coffee makers, running shoes, office desks, or skincare.`,
      products: [],
      comparison: null,
    };
  }

  if (wantsCompare && matched.length >= 2) {
    const comparison = localCompare(matched, query);
    return {
      response: comparison.summary,
      products: matched,
      comparison,
    };
  }

  const bullets = matched.map((p) => {
    const reason = (p.features && p.features[0]) || p.category;
    return `• ${p.name} ($${Number(p.price).toFixed(2)}, ★ ${Number(p.rating).toFixed(1)}) — great fit for ${reason}.`;
  });

  const budgetNote = maxPrice !== null ? ` within your $${maxPrice} budget` : "";
  return {
    response: `Here are the top catalog matches${budgetNote}:\n${bullets.join("\n")}\nTap any card below to inspect full specs or add it to your cart.`,
    products: matched,
    comparison: null,
  };
}

export function localRecommend(
  catalog,
  { viewedIds = [], wishlistIds = [], cartIds = [], purchasedIds = [], limit = 4 }
) {
  const exclude = new Set([...cartIds, ...purchasedIds]);
  const seeds = Array.from(
    new Set([...viewedIds, ...wishlistIds, ...cartIds, ...purchasedIds])
  );

  if (seeds.length === 0) {
    const fallback = [...catalog]
      .filter((p) => p.inStock)
      .sort((a, b) => b.rating - a.rating || (b.reviews || 0) - (a.reviews || 0))
      .slice(0, limit);
    return {
      strategy: "popular_fallback",
      reason: "Highest-rated picks across Shopora AI (browse items to personalize)",
      products: fallback,
    };
  }

  const catWeights = {};
  const seedProducts = catalog.filter((p) => seeds.includes(p.id));
  seedProducts.forEach((p) => {
    let w = 1;
    if (wishlistIds.includes(p.id)) w += 1.5;
    if (cartIds.includes(p.id)) w += 2;
    catWeights[p.category] = (catWeights[p.category] || 0) + w;
  });

  const avgPrice =
    seedProducts.reduce((s, p) => s + p.price, 0) / Math.max(seedProducts.length, 1);

  const scored = catalog
    .filter((p) => p.inStock && !exclude.has(p.id))
    .map((p) => {
      let score = (catWeights[p.category] || 0) * 3 + (p.rating || 0) * 0.8;
      const diff = Math.abs(p.price - avgPrice) / Math.max(avgPrice, 1);
      score += Math.max(0, 1.5 - diff);
      if (viewedIds.includes(p.id)) score -= 1;
      return { product: p, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.product);

  const topCat = Object.entries(catWeights).sort((a, b) => b[1] - a[1])[0]?.[0];
  return {
    strategy: "personalized",
    reason: topCat
      ? `Curated from your recent interest in ${topCat} & saved items`
      : "Curated from your recent store activity",
    products: scored,
  };
}

export function localReviewIntelligence(reviews = []) {
  if (reviews.length < 2) {
    return {
      sufficientData: false,
      reviewCount: reviews.length,
      message:
        "At least 2 customer reviews are needed before an AI review summary can be generated.",
    };
  }

  const positives = reviews.filter((r) => Number(r.rating) >= 4);
  const negatives = reviews.filter((r) => Number(r.rating) <= 3);
  const avg =
    reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length;

  const keywords = [
    "quality", "battery", "comfort", "design", "price", "value",
    "delivery", "packaging", "sound", "durable", "lightweight", "easy",
    "fast", "fit", "size", "material",
  ];
  const combined = reviews.map((r) => String(r.comment || "").toLowerCase()).join(" ");
  const mentioned = keywords
    .filter((kw) => combined.includes(kw))
    .map((kw) => kw[0].toUpperCase() + kw.slice(1))
    .slice(0, 5);

  const sentiment =
    avg >= 4.5
      ? "Overwhelmingly Positive"
      : avg >= 3.8
      ? "Positive"
      : avg >= 2.8
      ? "Mixed"
      : "Critical";

  return {
    sufficientData: true,
    isAiGenerated: true,
    reviewCount: reviews.length,
    averageRating: Number(avg.toFixed(2)),
    sentiment,
    positiveSummary: positives.length
      ? `${positives.length} of ${reviews.length} reviewers rated this 4★–5★, praising ${
          mentioned.length ? mentioned.slice(0, 3).join(", ").toLowerCase() : "overall quality and value"
        }.`
      : "No 4★–5★ reviews recorded yet.",
    negativeSummary: negatives.length
      ? `${negatives.length} reviewer(s) noted points to consider: ${negatives
          .slice(0, 2)
          .map((n) => `"${String(n.comment).slice(0, 80)}"`)
          .join("; ")}`
      : "No negative complaints reported across current customer reviews.",
    frequentlyMentioned: mentioned.length ? mentioned : ["Quality", "Value"],
    commonComplaints: negatives.slice(0, 2).map((n) => String(n.comment).slice(0, 95)),
  };
}

export function localGenerateDescription({
  name,
  category,
  brand,
  features = [],
  specifications = {},
}) {
  const cleanName = (name || "Product").trim();
  const cleanBrand = (brand || "").trim();
  const prefix =
    cleanBrand && !cleanName.toLowerCase().startsWith(cleanBrand.toLowerCase())
      ? `The ${cleanBrand} ${cleanName}`
      : `The ${cleanName}`;
  const feats = features.filter(Boolean);
  const featText = feats.length
    ? ` pairs ${feats.slice(0, 3).join(", ")}`
    : ` delivers reliable everyday performance`;
  const specPairs = Object.entries(specifications)
    .slice(0, 2)
    .map(([k, v]) => `${k}: ${v}`);
  const specText = specPairs.length
    ? ` Key specs include ${specPairs.join(" and ")}.`
    : "";

  return `${prefix}${featText} for modern ${(category || "lifestyle").toLowerCase()} shoppers.${specText}`;
}
