import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { auctionAPI, bidAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import moment from 'moment';

const Dashboard = () => {
  const { user, isSeller } = useAuth();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [data, setData] = useState({
    sellingAuctions: [],
    wonAuctions: [],
    userBids: [],
    stats: {
      totalAuctions: 0,
      activeAuctions: 0,
      completedAuctions: 0,
      totalBids: 0,
      wonAuctions: 0
    }
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const promises = [];

      // Fetch user's selling auctions if seller
      if (isSeller()) {
        promises.push(auctionAPI.getUserSelling());
      }

      // Fetch user's won auctions
      promises.push(auctionAPI.getUserWon());

      // Fetch user's bids
      promises.push(bidAPI.getUserBids());

      const results = await Promise.all(promises);

      let sellingAuctions = [];
      let wonAuctions = [];
      let userBids = [];

      if (isSeller()) {
        sellingAuctions = results[0].data;
        wonAuctions = results[1].data;
        userBids = results[2].data;
      } else {
        wonAuctions = results[0].data;
        userBids = results[1].data;
      }

      // Calculate stats
      const stats = {
        totalAuctions: sellingAuctions.length,
        activeAuctions: sellingAuctions.filter(a => a.status === 'active').length,
        completedAuctions: sellingAuctions.filter(a => a.status === 'completed').length,
        totalBids: userBids.length,
        wonAuctions: wonAuctions.length
      };

      setData({
        sellingAuctions,
        wonAuctions,
        userBids,
        stats
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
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

  const formatTimeRemaining = (endDate, status) => {
    if (status !== 'active') {
      return status === 'pending' ? 'Not Started' : 'Ended';
    }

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

  if (loading) {
    return (
      <div className="container">
        <div className="text-center">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1>Dashboard</h1>
          <p style={{ color: '#666', marginBottom: 0 }}>
            Welcome back, {user?.username}!
          </p>
        </div>

        {isSeller() && (
          <Link to="/create-auction" className="btn btn-primary">
            Create New Auction
          </Link>
        )}
      </div>

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '20px',
        marginBottom: '30px'
      }}>
        {isSeller() && (
          <>
            <div className="card text-center">
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#007BFF' }}>
                {data.stats.totalAuctions}
              </div>
              <div style={{ color: '#666' }}>Total Auctions</div>
            </div>

            <div className="card text-center">
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#28A745' }}>
                {data.stats.activeAuctions}
              </div>
              <div style={{ color: '#666' }}>Active Auctions</div>
            </div>

            <div className="card text-center">
              <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#6C757D' }}>
                {data.stats.completedAuctions}
              </div>
              <div style={{ color: '#666' }}>Completed Sales</div>
            </div>
          </>
        )}

        <div className="card text-center">
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#17A2B8' }}>
            {data.stats.totalBids}
          </div>
          <div style={{ color: '#666' }}>Total Bids Placed</div>
        </div>

        <div className="card text-center">
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#FFC107' }}>
            {data.stats.wonAuctions}
          </div>
          <div style={{ color: '#666' }}>Auctions Won</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="card-header">
          <div className="d-flex" style={{ gap: '20px' }}>
            <button
              className={`btn ${activeTab === 'overview' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('overview')}
              style={{ fontSize: '14px', padding: '8px 16px' }}
            >
              Overview
            </button>

            {isSeller() && (
              <button
                className={`btn ${activeTab === 'selling' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveTab('selling')}
                style={{ fontSize: '14px', padding: '8px 16px' }}
              >
                My Auctions ({data.sellingAuctions.length})
              </button>
            )}

            <button
              className={`btn ${activeTab === 'bidding' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('bidding')}
              style={{ fontSize: '14px', padding: '8px 16px' }}
            >
              My Bids ({data.userBids.length})
            </button>

            <button
              className={`btn ${activeTab === 'won' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setActiveTab('won')}
              style={{ fontSize: '14px', padding: '8px 16px' }}
            >
              Won Auctions ({data.wonAuctions.length})
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div>
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div>
              <h4 className="mb-4">Recent Activity</h4>

              {/* Recent Selling Auctions */}
              {isSeller() && data.sellingAuctions.length > 0 && (
                <div className="mb-4">
                  <h6>Recent Auctions You're Selling</h6>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '15px' }}>
                    {data.sellingAuctions.slice(0, 3).map((auction) => (
                      <div key={auction.id} className="card" style={{ padding: '15px' }}>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <h6 style={{ marginBottom: 0 }}>{auction.itemName}</h6>
                          <span className={`badge ${getStatusBadge(auction.status)}`}>
                            {auction.status}
                          </span>
                        </div>
                        <div style={{ fontSize: '14px', color: '#666' }}>
                          Current Bid: <strong>${parseFloat(auction.currentHighestBid || auction.startingPrice).toFixed(2)}</strong>
                        </div>
                        {auction.status === 'active' && (
                          <div style={{ fontSize: '14px', color: '#DC3545' }}>
                            {formatTimeRemaining(auction.endDate, auction.status)} remaining
                          </div>
                        )}
                        <Link to={`/auctions/${auction.id}`} className="btn btn-sm btn-primary mt-2">
                          View Details
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Bids */}
              {data.userBids.length > 0 && (
                <div className="mb-4">
                  <h6>Recent Bids You've Placed</h6>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '15px' }}>
                    {data.userBids.slice(0, 3).map((bid) => (
                      <div key={bid.id} className="card" style={{ padding: '15px' }}>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <h6 style={{ marginBottom: 0 }}>{bid.auction?.itemName}</h6>
                          <span className={`badge ${getStatusBadge(bid.auction?.status)}`}>
                            {bid.auction?.status}
                          </span>
                        </div>
                        <div style={{ fontSize: '14px', color: '#666' }}>
                          Your Bid: <strong>${parseFloat(bid.amount).toFixed(2)}</strong>
                        </div>
                        <div style={{ fontSize: '14px', color: '#666' }}>
                          {moment(bid.timestamp).format('MMM DD, YYYY HH:mm')}
                        </div>
                        <Link to={`/auctions/${bid.auction?.id}`} className="btn btn-sm btn-primary mt-2">
                          View Auction
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {/* Won Auctions */}
              {data.wonAuctions.length > 0 && (
                <div>
                  <h6>Recent Auctions You've Won</h6>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '15px' }}>
                    {data.wonAuctions.slice(0, 3).map((auction) => (
                      <div key={auction.id} className="card" style={{ padding: '15px' }}>
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <h6 style={{ marginBottom: 0 }}>{auction.itemName}</h6>
                          <span className="badge badge-success">Won</span>
                        </div>
                        <div style={{ fontSize: '14px', color: '#666' }}>
                          Winning Bid: <strong>${parseFloat(auction.finalPrice).toFixed(2)}</strong>
                        </div>
                        <div style={{ fontSize: '14px', color: '#666' }}>
                          Seller: {auction.seller?.username}
                        </div>
                        <Link to={`/auctions/${auction.id}`} className="btn btn-sm btn-primary mt-2">
                          View Details
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Empty State */}
              {(!isSeller() || data.sellingAuctions.length === 0) &&
               data.userBids.length === 0 &&
               data.wonAuctions.length === 0 && (
                <div className="text-center" style={{ padding: '40px' }}>
                  <h5 style={{ color: '#666' }}>Welcome to AuctionHub!</h5>
                  <p style={{ color: '#999' }}>
                    Start by browsing auctions and placing your first bid.
                  </p>
                  <Link to="/auctions" className="btn btn-primary">
                    Browse Auctions
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Selling Tab */}
          {activeTab === 'selling' && isSeller() && (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4>My Auctions</h4>
                <Link to="/create-auction" className="btn btn-primary">
                  Create New Auction
                </Link>
              </div>

              {data.sellingAuctions.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' }}>
                  {data.sellingAuctions.map((auction) => (
                    <div key={auction.id} className="card">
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
                          <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#007BFF' }}>
                            ${parseFloat(auction.currentHighestBid || auction.startingPrice).toFixed(2)}
                          </span>
                        </div>

                        {auction.status === 'active' && (
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <span style={{ fontWeight: '500' }}>Time Left:</span>
                            <span style={{ color: '#DC3545', fontWeight: '500' }}>
                              {formatTimeRemaining(auction.endDate, auction.status)}
                            </span>
                          </div>
                        )}

                        {auction.status === 'completed' && (
                          <div className="d-flex justify-content-between align-items-center mb-2">
                            <span style={{ fontWeight: '500' }}>Final Price:</span>
                            <span style={{ color: '#28A745', fontWeight: 'bold' }}>
                              ${parseFloat(auction.finalPrice).toFixed(2)}
                            </span>
                          </div>
                        )}
                      </div>

                      <Link to={`/auctions/${auction.id}`} className="btn btn-primary w-100">
                        View Details
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center" style={{ padding: '40px' }}>
                  <h5 style={{ color: '#666' }}>No auctions yet</h5>
                  <p style={{ color: '#999' }}>
                    Create your first auction to start selling items.
                  </p>
                  <Link to="/create-auction" className="btn btn-primary">
                    Create Auction
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Bidding Tab */}
          {activeTab === 'bidding' && (
            <div>
              <h4 className="mb-4">My Bids</h4>

              {data.userBids.length > 0 ? (
                <div className="table-responsive">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Auction</th>
                        <th>My Bid</th>
                        <th>Status</th>
                        <th>Date</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.userBids.map((bid) => (
                        <tr key={bid.id}>
                          <td>
                            <div>
                              <strong>{bid.auction?.itemName}</strong>
                              <div style={{ fontSize: '12px', color: '#666' }}>
                                by {bid.auction?.seller?.username}
                              </div>
                            </div>
                          </td>
                          <td>
                            <strong>${parseFloat(bid.amount).toFixed(2)}</strong>
                            {bid.isHighest && (
                              <span className="badge badge-success ml-2">Highest</span>
                            )}
                          </td>
                          <td>
                            <span className={`badge ${getStatusBadge(bid.auction?.status)}`}>
                              {bid.auction?.status}
                            </span>
                          </td>
                          <td>{moment(bid.timestamp).format('MMM DD, YYYY')}</td>
                          <td>
                            <Link
                              to={`/auctions/${bid.auction?.id}`}
                              className="btn btn-sm btn-primary"
                            >
                              View
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center" style={{ padding: '40px' }}>
                  <h5 style={{ color: '#666' }}>No bids placed yet</h5>
                  <p style={{ color: '#999' }}>
                    Browse auctions and place your first bid.
                  </p>
                  <Link to="/auctions" className="btn btn-primary">
                    Browse Auctions
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Won Tab */}
          {activeTab === 'won' && (
            <div>
              <h4 className="mb-4">Won Auctions</h4>

              {data.wonAuctions.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' }}>
                  {data.wonAuctions.map((auction) => (
                    <div key={auction.id} className="card">
                      <div className="card-header d-flex justify-content-between align-items-center">
                        <h5 className="card-title mb-0">{auction.itemName}</h5>
                        <span className="badge badge-success">Won</span>
                      </div>

                      <div style={{ marginBottom: '15px' }}>
                        <p style={{ color: '#666', marginBottom: '10px' }}>
                          {auction.description.length > 100
                            ? `${auction.description.substring(0, 100)}...`
                            : auction.description
                          }
                        </p>

                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span style={{ fontWeight: '500' }}>Winning Bid:</span>
                          <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#28A745' }}>
                            ${parseFloat(auction.finalPrice).toFixed(2)}
                          </span>
                        </div>

                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span style={{ fontWeight: '500' }}>Seller:</span>
                          <span>{auction.seller?.username}</span>
                        </div>

                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span style={{ fontWeight: '500' }}>Won Date:</span>
                          <span>{moment(auction.endDate).format('MMM DD, YYYY')}</span>
                        </div>
                      </div>

                      <Link to={`/auctions/${auction.id}`} className="btn btn-success w-100">
                        View Details
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center" style={{ padding: '40px' }}>
                  <h5 style={{ color: '#666' }}>No won auctions yet</h5>
                  <p style={{ color: '#999' }}>
                    Keep bidding to win your first auction!
                  </p>
                  <Link to="/auctions" className="btn btn-primary">
                    Browse Auctions
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;