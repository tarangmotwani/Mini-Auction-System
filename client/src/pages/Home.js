import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { auctionAPI } from '../services/api';
import moment from 'moment';

const Home = () => {
  const [featuredAuctions, setFeaturedAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    ended: 0
  });

  useEffect(() => {
    fetchFeaturedAuctions();
  }, []);

  const fetchFeaturedAuctions = async () => {
    try {
      const response = await auctionAPI.getAll();
      const auctions = response.data;

      // Get featured auctions (active ones, limited to 6)
      const activeAuctions = auctions
        .filter(auction => auction.status === 'active')
        .slice(0, 6);

      setFeaturedAuctions(activeAuctions);

      // Calculate stats
      setStats({
        total: auctions.length,
        active: auctions.filter(a => a.status === 'active').length,
        ended: auctions.filter(a => a.status === 'ended' || a.status === 'completed').length
      });
    } catch (error) {
      console.error('Error fetching auctions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'badge-warning',
      active: 'badge-success',
      ended: 'badge-info',
      completed: 'badge-secondary',
      cancelled: 'badge-danger'
    };
    return badges[status] || 'badge-secondary';
  };

  const formatTimeRemaining = (endDate) => {
    const now = moment();
    const end = moment(endDate);

    if (end.isBefore(now)) {
      return 'Ended';
    }

    const duration = moment.duration(end.diff(now));
    const days = Math.floor(duration.asDays());
    const hours = duration.hours();
    const minutes = duration.minutes();

    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  };

  return (
    <div className="container">
      {/* Hero Section */}
      <div className="text-center mb-5" style={{ padding: '60px 0' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: 'bold', color: '#333', marginBottom: '20px' }}>
          Welcome to AuctionHub
        </h1>
        <p style={{ fontSize: '1.2rem', color: '#666', marginBottom: '30px', maxWidth: '600px', margin: '0 auto 30px' }}>
          Discover amazing items, place bids in real-time, and win incredible deals.
          Join thousands of users in our thriving auction community.
        </p>
        <div className="d-flex justify-content-center" style={{ gap: '15px' }}>
          <Link to="/auctions" className="btn btn-primary" style={{ padding: '12px 30px', fontSize: '18px' }}>
            Browse Auctions
          </Link>
          <Link to="/register" className="btn btn-secondary" style={{ padding: '12px 30px', fontSize: '18px' }}>
            Join Now
          </Link>
        </div>
      </div>

      {/* Stats Section */}
      <div className="d-flex justify-content-center mb-5">
        <div className="d-flex" style={{ gap: '40px' }}>
          <div className="text-center">
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#007BFF' }}>
              {stats.total}
            </div>
            <div style={{ color: '#666' }}>Total Auctions</div>
          </div>
          <div className="text-center">
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#28A745' }}>
              {stats.active}
            </div>
            <div style={{ color: '#666' }}>Active Now</div>
          </div>
          <div className="text-center">
            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#6C757D' }}>
              {stats.ended}
            </div>
            <div style={{ color: '#666' }}>Completed</div>
          </div>
        </div>
      </div>

      {/* Featured Auctions */}
      <div className="mb-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 style={{ fontSize: '2rem', fontWeight: '600', color: '#333' }}>
            :fire: Active Auctions
          </h2>
          <Link to="/auctions" className="btn btn-primary">
            View All
          </Link>
        </div>

        {loading ? (
          <div className="text-center">
            <div className="spinner"></div>
          </div>
        ) : featuredAuctions.length > 0 ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '20px'
          }}>
            {featuredAuctions.map((auction) => (
              <div key={auction.id} className="card" style={{ transition: 'transform 0.2s' }}>
                <div className="card-header d-flex justify-content-between align-items-center">
                  <h5 className="card-title mb-0">{auction.itemName}</h5>
                  <span className={`badge ${getStatusBadge(auction.status)}`}>
                    {auction.status}
                  </span>
                </div>

                <div style={{ marginBottom: '15px' }}>
                  <p style={{ color: '#666', marginBottom: '10px' }}>
                    {auction.description.length > 100
                      ? `${auction.description.substring(0, 100)}...`
                      : auction.description
                    }
                  </p>

                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span style={{ fontWeight: '500' }}>Current Bid:</span>
                    <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#007BFF' }}>
                      ${parseFloat(auction.currentHighestBid || auction.startingPrice).toFixed(2)}
                    </span>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span style={{ fontWeight: '500' }}>Seller:</span>
                    <span>{auction.seller?.username}</span>
                  </div>

                  {auction.status === 'active' && (
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span style={{ fontWeight: '500' }}>Time Left:</span>
                      <span style={{ color: '#DC3545', fontWeight: '500' }}>
                        {formatTimeRemaining(auction.endDate)}
                      </span>
                    </div>
                  )}
                </div>

                <Link
                  to={`/auctions/${auction.id}`}
                  className="btn btn-primary w-100"
                >
                  View Details & Bid
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center" style={{ padding: '40px' }}>
            <h4 style={{ color: '#666' }}>No active auctions at the moment</h4>
            <p style={{ color: '#999' }}>Check back later for new auctions!</p>
          </div>
        )}
      </div>

      {/* Features Section */}
      <div className="mb-5" style={{ padding: '60px 0', background: '#F8F9FA', margin: '0 -20px', paddingLeft: '20px', paddingRight: '20px' }}>
        <div className="container">
          <h2 className="text-center mb-5" style={{ fontSize: '2.5rem', fontWeight: '600' }}>
            Why Choose AuctionHub?
          </h2>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '30px'
          }}>
            <div className="text-center">
              <div style={{ fontSize: '3rem', marginBottom: '15px' }}>:zap:</div>
              <h4 style={{ marginBottom: '15px' }}>Real-Time Bidding</h4>
              <p style={{ color: '#666' }}>
                Experience live bidding with instant updates. See bids as they happen and never miss an opportunity.
              </p>
            </div>

            <div className="text-center">
              <div style={{ fontSize: '3rem', marginBottom: '15px' }}>:bell:</div>
              <h4 style={{ marginBottom: '15px' }}>Smart Notifications</h4>
              <p style={{ color: '#666' }}>
                Get notified when you're outbid, when auctions end, and when sellers make decisions.
              </p>
            </div>

            <div className="text-center">
              <div style={{ fontSize: '3rem', marginBottom: '15px' }}>:shield:</div>
              <h4 style={{ marginBottom: '15px' }}>Secure Transactions</h4>
              <p style={{ color: '#666' }}>
                Safe and secure platform with automated invoicing and email confirmations.
              </p>
            </div>

            <div className="text-center">
              <div style={{ fontSize: '3rem', marginBottom: '15px' }}>:speech_balloon:</div>
              <h4 style={{ marginBottom: '15px' }}>Counter Offers</h4>
              <p style={{ color: '#666' }}>
                Sellers can make counter offers, giving both parties more flexibility in negotiations.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;