import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export const Footer: React.FC = () => {
  return (
    <footer className="gg-footer">
      <div className="container">
        <div className="gg-footer__grid">
          <div>
            <h2 className="gg-footer__brand">GIRLGLOW</h2>
            <p className="gg-footer__tagline">Wear Your Own Story.</p>
            <p className="gg-footer__desc">
              A contemporary women&apos;s fashion house celebrating modest elegance,
              timeless Indian weaves, tailored western silhouettes, and thoughtfully
              finished accessories.
            </p>
          </div>

          <div>
            <h3 className="gg-footer__col-title">Collections</h3>
            <ul className="gg-footer__links">
              <li>
                <Link to="/new-arrivals" className="gg-footer__link">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link to="/category/ethnic-wear" className="gg-footer__link">
                  Ethnic Wear
                </Link>
              </li>
              <li>
                <Link to="/category/western-wear" className="gg-footer__link">
                  Western Wear
                </Link>
              </li>
              <li>
                <Link to="/category/dresses" className="gg-footer__link">
                  Dresses
                </Link>
              </li>
              <li>
                <Link to="/category/tops" className="gg-footer__link">
                  Tops
                </Link>
              </li>
              <li>
                <Link to="/category/denim" className="gg-footer__link">
                  Denim
                </Link>
              </li>
              <li>
                <Link to="/category/accessories" className="gg-footer__link">
                  Accessories
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="gg-footer__col-title">Shopping Experience</h3>
            <ul className="gg-footer__links">
              <li>
                <Link to="/shop" className="gg-footer__link">
                  Shop All Collections
                </Link>
              </li>
              <li>
                <Link to="/search" className="gg-footer__link">
                  Search Catalogue
                </Link>
              </li>
              <li>
                <Link to="/compare" className="gg-footer__link">
                  Compare Pieces
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="gg-footer__link">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link to="/cart" className="gg-footer__link">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="gg-footer__link">
                  Checkout
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="gg-footer__link">
                  Track Order
                </Link>
              </li>
              <li>
                <Link to="/orders" className="gg-footer__link">
                  Order History
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="gg-footer__col-title">House &amp; Studio</h3>
            <ul className="gg-footer__links">
              <li>
                <Link to="/login" className="gg-footer__link">
                  Sign In / Register
                </Link>
              </li>
              <li>
                <Link to="/account" className="gg-footer__link">
                  My Account
                </Link>
              </li>
              <li>
                <Link to="/admin" className="gg-footer__link">
                  Merchandising Overview
                </Link>
              </li>
              <li>
                <span className="gg-footer__link">Client Concierge: concierge@girlglow.in</span>
              </li>
              <li>
                <span className="gg-footer__link">Welcome Code: GLOW10</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="gg-footer__bottom">
          <p>© 2026 GirlGlow. All Rights Reserved to Kallu Vaishnavi.</p>
          <div className="gg-footer__meta">
            <span>Frontend Women&apos;s Fashion Storefront</span>
            <span>All prices in INR (₹)</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
