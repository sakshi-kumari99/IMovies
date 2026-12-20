import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import CityModal from '../common/CityModal';

const Layout = ({ children, hideFooter = false }) => (
  <div className="flex min-h-screen flex-col">
    <Navbar />
    <main className="flex-1">{children}</main>
    {!hideFooter && <Footer />}
    <CityModal />
  </div>
);

export default Layout;
