const mongoose = require('mongoose');

const STORE_CATEGORIES = {
  amazon:   ['Electronics','Mobiles','Laptops','Kitchen','Furniture','Home Decor',
             'Appliances','Beauty','Fashion','Fitness','Books','Toys','Pet Supplies'],
  myntra:   ['Women Dresses','Women Tops','Women Kurtas','Women Sarees','Women Ethnic Wear',
             'Women Nightwear','Women Activewear','Women Footwear','Women Handbags',
             'Men T-Shirts','Men Shirts','Men Jeans','Men Trousers','Men Ethnic Wear',
             'Men Activewear','Men Nightwear','Men Footwear','Men Watches','Men Accessories',
             'Kids Clothing','Kids Footwear','Kids Accessories','Beauty'],
  flipkart: ['Mobiles','Electronics','Fashion','Home & Furniture','Appliances',
             'Beauty','Grocery','Sports','Toys','Books','Automotive'],
  igp: [
  'Personalised Gifts',
  'Photo Gifts',
  'Personalised Mugs',
  'Personalised Cushions',
  'Photo Frames',
  'Personalised Lamps',
  'Personalised Jewellery',
  'Name Gifts',
  'Personalised Accessories',
  'Birthday Gifts',
  'Anniversary Gifts',
  'Wedding Gifts',
  'Engagement Gifts',
  'Gifts for Couples',
  'Gifts for Him',
  'Gifts for Her',
  'Gifts for Kids',
  'Corporate Gifts',
  'Flowers & Bouquets',
  'Cakes & Chocolates',
  'Gift Hampers',
  'Soft Toys',
  'Home Decor Gifts',
  'Festive Gifts'
],
  ajio:     ['Women Dresses','Women Kurtas','Women Sarees','Women Ethnic Wear',
             'Women Nightwear','Women Footwear','Women Handbags',
             'Men T-Shirts','Men Shirts','Men Jeans','Men Ethnic Wear',
             'Men Footwear','Men Watches','Men Accessories',
             'Kids Clothing','Kids Footwear','Kids Accessories'],
  meesho: ['Women Ethnic Wear','Women Western Wear','Sarees','Kurtis','Jewellery',
         'Men Clothing','Kids Clothing','Home & Kitchen','Beauty & Personal Care',
         'Bags & Footwear','Electronics Accessories'],
firstcry: ['Baby Clothing','Baby Care','Diapers & Wipes','Feeding & Nursing',
           'Toys','Kids Clothing','Kids Footwear','Maternity Wear','Nursery & Furniture'],
}

const ALL_CATEGORIES = [...new Set([
  'Beauty','Headphones','Electronics','Fashion','Kitchen','Fitness',
  'Books','Home Decor','Clothing','Jewellery','Footwear','Bags',
  'Skincare','Watches','Sports','Toys','Other',
  ...Object.values(STORE_CATEGORIES).flat()
])]

const productSchema = new mongoose.Schema({
  // ── Core ─────────────────────────────────────────────
  name:          { type: String, required: true, trim: true },

  // Main description — shown as "why buy" blurb on card.
  // Amazon wants this to be meaningful (2–4 sentences minimum).
  description:   { type: String, required: true },

  // Key highlights — up to 5 bullet points shown on card.
  // If empty, ProductCard auto-generates them from name+category+description.
  // Providing real highlights = much better for Amazon compliance.
  highlights:    { type: [String], default: [] },

  image:              { type: String, default: '' },
  cloudinaryPublicId: { type: String, default: '' },
  category:      { type: String, required: true },
  affiliateLink: { type: String, required: true },
  rating:        { type: Number, min: 0, max: 5, default: 0 },
  reviews:       { type: Number, default: 0 },
  featured:      { type: Boolean, default: false },
  store: {
  type: String,
  enum: ['all','amazon','myntra','flipkart','igp','ajio','meesho','firstcry','nykaa'],
  default: 'all', index: true,
},

  audience: {
    type: String, enum: ['all','men','women','kids','unisex'],
    default: 'all', index: true,
  },
  region: {
    type: String, enum: ['all','india','global'],
    default: 'all', index: true,
  },
  tags:  { type: [String], default: [], index: true },
  slug:  { type: String, index: true, sparse: true },

  // ── AI-generated review copy ────────────────────────
  // Populated by services/aiCopyGenerator.js (run via
  // backfill-ai-copy.js). This is the primary source for the
  // "description" shown on ProductCard, plus bestFor/pros/cons/
  // buyingTip/verdict which have no other home in this schema.
  // description here is deliberately separate from the required
  // `description` field above — that field is often listing-style
  // text; aiCopy.description is original review-style writing meant
  // to replace it for display purposes.
  aiCopy: {
    description: { type: String, default: '' },
    bestFor:     { type: String, default: '' },
    pros:        { type: [String], default: [] },
    cons:        { type: [String], default: [] },
    buyingTip:   { type: String, default: '' },
    verdict:     { type: String, default: '' },
    generatedAt: { type: Date },
  },

}, { timestamps: true })

productSchema.pre('save', function(next) {
  if (this.isModified('name') || !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 80)
  }
  next()
})

productSchema.index({ store: 1, category: 1 })
productSchema.index({ store: 1, audience: 1 })
productSchema.index({ store: 1, featured: 1 })
productSchema.index({ audience: 1, category: 1 })
productSchema.index({ region: 1, category: 1 })
productSchema.index({ featured: 1, store: 1 })
productSchema.index({ name: 'text', description: 'text' })

const Product = mongoose.model('Product', productSchema)
Product.STORE_CATEGORIES = STORE_CATEGORIES
module.exports = Product