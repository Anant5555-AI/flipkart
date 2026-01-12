const Product = require('../models/Product');
const Order = require('../models/Order');

exports.getAllProducts = async (req, res, next) => {
  try {
    const {
      limit = 100,
      page = 1,
      category,
      search,
      sortBy = "createdAt",
      sortOrder = "desc",
      minPrice,
      maxPrice,
      minRating
    } = req.query;

    let query = {};

    // Filter by category
    if (category && category !== "All") {
      query.category = { $regex: category, $options: "i" };
    }

    // ⭐ Advanced Search: Token-based matching
    // "iphone red" -> matches products containing "iphone" AND "red"
    if (search) {
      const searchTerms = search.trim().split(/\s+/); // Split by space

      const searchConditions = searchTerms.map(term => ({
        $or: [
          { title: { $regex: term, $options: "i" } },
          { description: { $regex: term, $options: "i" } },
          { category: { $regex: term, $options: "i" } },
          { brand: { $regex: term, $options: "i" } },
        ]
      }));

      query.$and = searchConditions;
    }

    // ⭐ Filter by Price Range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // ⭐ Filter by Rating
    if (minRating) {
      // Handle both numeric rating in DB or object structure if strictly following schema
      // Since we map it later, we try to match the likely DB field.
      // Assuming 'rating' or 'rating.rate' exists.
      query.$or = [
        { rating: { $gte: Number(minRating) } },
        { "rating.rate": { $gte: Number(minRating) } }
      ];
    }

    const total = await Product.countDocuments(query); // Count BEFORE pagination

    const sort = {};
    sort[sortBy] = sortOrder === "desc" ? -1 : 1;

    const skip = (page - 1) * limit;

    const products = await Product.find(query)
      .sort(sort)
      .limit(parseInt(limit))
      .skip(skip);

    // ⭐ Transform DummyJSON-style DB data → Your frontend format
    const transformedProducts = products.map((p) => {
      return {
        _id: p._id,
        id: p._id, // Add id field for frontend compatibility
        title: p.title,
        description: p.description,
        category: p.category,
        price: p.price,

        // ⭐ discountPercentage → discount
        discount: p.discountPercentage || p.discount || 0,

        // ⭐ originalPrice missing? set equal to price
        originalPrice: p.originalPrice || p.price,

        // ⭐ thumbnail → image
        image:
          p.thumbnail ||
          p.image ||
          (p.images?.length ? p.images[0] : null),

        // full images list
        images: p.images || [],

        brand: p.brand || "Unknown",

        stock: p.stock ?? p.quantity ?? 0,
        inStock: (p.stock || 0) > 0,

        // ⭐ rating: number → { rate, count }
        rating: {
          rate:
            typeof p.rating === "number"
              ? p.rating
              : p.rating?.rate || 0,
          count: p.reviews?.length || p.rating?.count || 100,
        },

        // retain other fields from database
        ...p._doc,
      };
    });

    res.status(200).json({
      success: true,
      count: transformedProducts.length,
      total,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit),
      },
      data: transformedProducts,
    });
  } catch (error) {
    next(error);
  }
};


exports.getProductById = async (req, res, next) => {
  try {
    // Try to find by ObjectId first, if that fails try by numeric id field
    let product;

    // Check if the ID looks like a MongoDB ObjectId
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(req.params.id);
    } else {
      // Try to find by numeric id (convert to number) or other id field
      const numericId = parseInt(req.params.id);
      product = await Product.findOne({ id: numericId }) ||
        await Product.findOne({ id: req.params.id }) ||
        await Product.findOne({ _id: req.params.id });
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // ⭐ Apply the same transformation as getAllProducts
    const transformedProduct = {
      _id: product._id,
      id: product.id, // Add id field for frontend compatibility
      title: product.title,
      description: product.description,
      category: product.category,
      price: product.price,

      // ⭐ discountPercentage → discount
      discount: product.discountPercentage || product.discount || 0,

      // ⭐ originalPrice missing? set equal to price
      originalPrice: product.originalPrice || product.price,

      // ⭐ thumbnail → image
      image:
        product.thumbnail ||
        product.image ||
        (product.images?.length ? product.images[0] : null),

      // full images list
      images: product.images || [],

      brand: product.brand || "Unknown",

      stock: product.stock ?? product.quantity ?? 0,
      inStock: (product.stock || 0) > 0,

      // ⭐ rating: number → { rate, count }
      rating: {
        rate:
          typeof product.rating === "number"
            ? product.rating
            : product.rating?.rate || 0,
        count: product.reviews?.length || product.rating?.count || 100,
      },

      // retain other fields from database
      ...product._doc,
    };

    res.status(200).json({
      success: true,
      data: transformedProduct,
    });
  } catch (error) {
    next(error);
  }
};


exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Product.distinct("category");

    const formattedCategories = ["All", ...categories];

    res.status(200).json({
      success: true,
      data: formattedCategories,
    });
  } catch (error) {
    next(error);
  }
};


exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);

    res.status(201).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};


exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};


exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};


exports.getProductsByCategory = async (req, res, next) => {
  try {
    const { category } = req.params;
    const { limit = 50, page = 1 } = req.query;

    const query = {
      category: { $regex: category, $options: "i" },
    };
    const skip = (page - 1) * limit;

    const products = await Product.find(query)
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Product.countDocuments(query);

    res.status(200).json({
      success: true,
      count: products.length,
      total,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit),
      },
      data: products,
    });
  } catch (error) {
    next(error);
  }
};


exports.getSuggestedProducts = async (req, res, next) => {
  try {
    let suggestedProducts = [];
    let categoriesOfInterest = [];

    // 1. If user is logged in, analyze past orders
    if (req.user) {
      const lastOrders = await Order.find({ user: req.user._id })
        .sort({ createdAt: -1 })
        .limit(5);

      if (lastOrders && lastOrders.length > 0) {
        // Collect product IDs from orders
        const productIds = [];
        lastOrders.forEach(order => {
          order.items.forEach(item => {
            // order schema says Mixed
            if (item.product && item.product._id) productIds.push(item.product._id);
            else if (item.product) productIds.push(item.product);
          });
        });

        // Fetch products to get categories
        if (productIds.length > 0) {
          const purchasedProducts = await Product.find({ _id: { $in: productIds } });
          categoriesOfInterest = [...new Set(purchasedProducts.map(p => p.category))];
        }
      }
    }

    // 2. Fetch suggestions based on categories
    if (categoriesOfInterest.length > 0) {
      suggestedProducts = await Product.find({
        category: { $in: categoriesOfInterest }
      })
        .sort({ rating: -1 })
        .limit(8);
    }

    // 3. Fallback: specific high rated products if not enough suggestions
    if (suggestedProducts.length < 4) {
      const existingIds = suggestedProducts.map(p => p._id);
      const moreProducts = await Product.find({
        _id: { $nin: existingIds },
        rating: { $gte: 4.0 }
      })
        .sort({ rating: -1 })
        .limit(8 - suggestedProducts.length);

      suggestedProducts = [...suggestedProducts, ...moreProducts];
    }

    // If still not enough (e.g., empty DB), just get any products
    if (suggestedProducts.length < 4) {
      const existingIds = suggestedProducts.map(p => p._id);
      const randomProducts = await Product.find({ _id: { $nin: existingIds } }).limit(4);
      suggestedProducts = [...suggestedProducts, ...randomProducts];
    }

    // Limit to 4 final suggestions and shuffle
    suggestedProducts.sort(() => Math.random() - 0.5);
    const finalSuggestions = suggestedProducts.slice(0, 4);

    // 4. Transform format
    const transformedProducts = finalSuggestions.map((p) => {
      return {
        _id: p._id,
        id: p._id,
        title: p.title,
        description: p.description,
        category: p.category,
        price: p.price,
        discount: p.discountPercentage || p.discount || 0,
        originalPrice: p.originalPrice || p.price,
        image: p.thumbnail || p.image || (p.images?.length ? p.images[0] : null),
        images: p.images || [],
        brand: p.brand || "Unknown",
        stock: p.stock ?? p.quantity ?? 0,
        inStock: (p.stock || 0) > 0,
        rating: {
          rate: typeof p.rating === "number" ? p.rating : p.rating?.rate || 0,
          count: p.reviews?.length || p.rating?.count || 100,
        },
        ...p._doc,
      };
    });

    res.status(200).json({
      success: true,
      count: transformedProducts.length,
      data: transformedProducts
    });

  } catch (error) {
    next(error);
  }
};
