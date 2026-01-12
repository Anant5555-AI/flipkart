import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { addToCart } from '../store/slices/cartSlice';
import { addToWishlist, removeFromWishlist } from '../store/slices/wishlistSlice';
import { updateQuantity, removeFromCart } from '../store/slices/cartSlice';
const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { items: wishlistItems } = useSelector(state => state.wishlist);
  const { items: cartItems } = useSelector(state => state.cart);
  const isInWishlist = wishlistItems.some(item => item.id === product.id);
  const cartItem = cartItems.find(item => item.id === product.id);
  const [quantity, setQuantity] = useState(cartItem?.quantity || 0);

  useEffect(() => {
    setQuantity(cartItem?.quantity || 0);
  }, [cartItem]);

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (quantity === 0) {
      dispatch(addToCart({
        id: product.id,
        name: product.title,
        price: product.price,
        image: product.image,
        quantity: 1,
      }));
      setQuantity(1);
    }
  };
  const handleIncrement = (e) => {
    e.preventDefault();
    const newQuantity = quantity + 1;
    setQuantity(newQuantity);
    dispatch(updateQuantity({
      id: product.id,
      quantity: newQuantity,
      price: product.price
    }));
  };

  const handleDecrement = (e) => {
    e.preventDefault();
    if (quantity > 1) {
      const newQuantity = quantity - 1;
      setQuantity(newQuantity);
      dispatch(updateQuantity({
        id: product.id,
        quantity: newQuantity,
        price: product.price
      }));
    } else {
      // Remove if quantity becomes 0
      setQuantity(0);
      dispatch(removeFromCart(product.id));
    }
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    if (isInWishlist) {
      dispatch(removeFromWishlist(product.id));
    } else {
      dispatch(addToWishlist(product));
    }
  };

  const formatPrice = (price) => {
    if (!price || typeof price !== 'number') {
      return '₹0';
    }
    return `₹${price.toLocaleString('en-IN')}`;
  };

  const StarRating = ({ rating }) => {
    return (
      <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
          <span key={i} className={`text-sm ${i < Math.floor(rating) ? 'text-yellow-400' : 'text-gray-300'}`}>
            ★
          </span>
        ))}
        <span className="ml-1 text-sm text-gray-600">{rating}</span>
      </div>
    );
  };



  return (
    <div className="group bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden transform hover:-translate-y-1 h-full flex flex-col">
      <Link to={`/product/${product.id}`} className="block flex-1">
        <div className="relative overflow-hidden h-48 bg-gray-100">
          <img
            src={Array.isArray(product.images) ? product.images[0] : product.thumbnail}
            alt={product.title}
            className="w-full h-full object-contain p-4 transition-transform duration-500 group-hover:scale-110 mix-blend-multiply"
          />
          {product.discount > 0 && (
            <div className="absolute top-2 left-2 bg-gradient-to-r from-red-500 to-pink-500 text-white px-2 py-0.5 rounded-full text-xs font-bold shadow-sm">
              {product.discount}% OFF
            </div>
          )}
          <button
            onClick={handleWishlistToggle}
            className={`absolute top-2 right-2 p-2 rounded-full shadow-md transition-all duration-300 transform active:scale-95 ${isInWishlist
              ? 'bg-red-50 text-red-500 hover:bg-red-100'
              : 'bg-white/80 backdrop-blur-sm text-gray-400 hover:text-red-500 hover:bg-white'
              }`}
          >
            <span className="text-lg leading-none">{isInWishlist ? '❤️' : '🤍'}</span>
          </button>
        </div>

        <div className="p-4 flex flex-col flex-1">
          <div className="mb-2">
            <h4 className="font-semibold text-gray-800 text-sm leading-tight line-clamp-2 min-h-[2.5em]" title={product.title}>
              {product.title}
            </h4>
            <div className="text-xs text-gray-500 mt-1">{product.brand}</div>
          </div>

          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center bg-green-50 px-1.5 py-0.5 rounded text-green-700 text-xs font-bold">
              <span>{typeof product.rating === 'number' ? product.rating : product.rating?.rate || 0}</span>
              <span className="ml-0.5 text-[10px]">★</span>
            </div>
            <span className="text-xs text-gray-400">
              ({typeof product.rating === 'number' ? '100' : (product.rating?.count || 0).toLocaleString()})
            </span>
          </div>

          <div className="mt-auto pt-2 border-t border-gray-50">
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-lg font-bold text-gray-900">{formatPrice(product.price)}</span>
              {product.originalPrice > product.price && (
                <span className="text-xs text-gray-400 line-through">{formatPrice(product.originalPrice)}</span>
              )}

              {/* Stock Status for low stock */}
              {product.stock < 10 && product.stock > 0 && (
                <span className="ml-auto text-[10px] font-medium text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded">
                  Only {product.stock} left
                </span>
              )}
            </div>

            <div onClick={(e) => e.preventDefault()}>
              {quantity > 0 ? (
                <div className="flex items-center justify-between border border-blue-600 rounded-lg overflow-hidden h-9">
                  <button
                    onClick={handleDecrement}
                    className="w-10 h-full flex items-center justify-center bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors font-bold"
                  >
                    -
                  </button>
                  <span className="font-semibold text-gray-700">{quantity}</span>
                  <button
                    onClick={handleIncrement}
                    className="w-10 h-full flex items-center justify-center bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors font-bold"
                  >
                    +
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleAddToCart}
                  disabled={!product.stock}
                  className={`w-full py-2 rounded-lg font-semibold text-sm transition-all duration-300 shadow-sm ${product.stock
                    ? 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-blue-200'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }`}
                >
                  {product.stock ? 'Add to Cart' : 'Out of Stock'}
                </button>
              )}
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
