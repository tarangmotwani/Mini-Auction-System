import React from 'react';
 import { Link, useNavigate } from 'react-router-dom';
 import { useAuth } from '../context/AuthContext';
 
 const Navbar = () => {
   const { user, isAuthenticated, isSeller, logout } = useAuth();
   const navigate = useNavigate();
 
   const handleLogout = () => {
     logout();
     navigate('/');
   };
 
   return (
     <nav style={{
       background: '#fff',
       boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
       padding: '0',
       position: 'sticky',
       top: 0,
       zIndex: 1000
     }}>
       <div className="container">
         <div className="d-flex justify-content-between align-items-center" style={{ height: '60px' }}>
           {/* Logo */}
           <Link 
             to="/" 
             style={{ 
               textDecoration: 'none', 
               fontSize: '24px', 
               fontWeight: 'bold', 
               color: '#007bff' 
             }}
           >
             🔨 AuctionHub
           </Link>
 
           {/* Navigation Links */}
           <div className="d-flex align-items-center" style={{ gap: '20px' }}>
             <Link to="/" style={{ textDecoration: 'none', color: '#333' }}>
               Home
             </Link>
             <Link to="/auctions" style={{ textDecoration: 'none', color: '#333' }}>
               Auctions
             </Link>
 
             {isAuthenticated() ? (
               <>
                 <Link to="/dashboard" style={{ textDecoration: 'none', color: '#333' }}>
                   Dashboard
                 </Link>
                 
                 {isSeller() && (
                   <Link to="/create-auction" style={{ textDecoration: 'none', color: '#333' }}>
                     Create Auction
                   </Link>
                 )}
 
                 <div className="d-flex align-items-center" style={{ gap: '10px' }}>
                   <span style={{ color: '#666', fontSize: '14px' }}>
                     Welcome, {user?.username}
                   </span>
                   <span 
                     className={`badge ${
                       user?.role === 'admin' ? 'badge-danger' : 
                       user?.role === 'seller' ? 'badge-warning' : 'badge-info'
                     }`}
                   >
                     {user?.role}
                   </span>
                   <button 
                     onClick={handleLogout}
                     className="btn btn-secondary"
                     style={{ padding: '5px 15px', fontSize: '14px' }}
                   >
                     Logout
                   </button>
                 </div>
               </>
             ) : (
               <div className="d-flex align-items-center" style={{ gap: '10px' }}>
                 <Link to="/login" className="btn btn-primary">
                   Login
                 </Link>
                 <Link to="/register" className="btn btn-secondary">
                   Register
                 </Link>
               </div>
             )}
           </div>
         </div>
       </div>
     </nav>
   );
 };
 
 export default Navbar;