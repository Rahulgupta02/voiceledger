const aliases = {
  rice: ["rice", "chawal"],
  wheat: ["wheat", "atta", "gehun"],
  dal: ["dal", "daal", "lentils"],
  sugar: ["sugar", "cheeni"],
};

export function parsePriceUpdate(transcript, products) {
  const text = transcript.toLowerCase().trim();

  // Require price-related wording to avoid confusing a bill command
  // with a price update.
  const priceCommand =
  /\b(price|rate|daam)\b/.test(text);

  if (!priceCommand) {
    return null;
  }

  // Extract the proposed price.
  const priceMatch = text.match(
    /(\d+(?:\.\d{1,2})?)\s*(?:rupees?|rs\.?|rupaye|rupay)?/
  );

  if (!priceMatch) {
    return null;
  }

  const newPrice = Number(priceMatch[1]);

  if (!Number.isFinite(newPrice) || newPrice <= 0) {
    return null;
  }

  // Match a product using its name or known aliases.
  const product = products.find((item) => {
    const name = item.name.toLowerCase();
    const productAliases = aliases[name] || [name];

    return productAliases.some((alias) =>
      new RegExp(`\\b${alias}\\b`, "i").test(text)
    );
  });

  if (!product) {
    return null;
  }

  return {
    productId: product.id,
    productName: product.name,
    oldPrice: Number(product.pricePerKg),
    newPrice,
  };
}