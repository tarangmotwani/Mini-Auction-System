import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { auctionAPI } from '../services/api';
import moment from 'moment';

const AuctionList = () => {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAuctions();
  }, []);

  const fetchAuctions = async () => {
    try {
      const response = await auctionAPI.getAll();
      setAuctions(response.data);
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

  // Filter auctions based on status and search term
  const filteredAuctions = auctions.filter(auction => {
    const matchesFilter = filter === 'all' || auction.status === filter;
    const matchesSearch = auction.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         auction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         auction.seller?.username.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getFilterCounts = () => {
    return {
      all: auctions.length,
      active: auctions.filter(a => a.status === 'active').length,
      pending: auctions.filter(a => a.status === 'pending').length,
      ended: auctions.filter(a => a.status === 'ended').length,
      completed: auctions.filter(a => a.status === 'completed').length
    };
  };

  const filterCounts = getFilterCounts();

  if (loading) {
    return (
      <div className="container">
        <div className="text-center">
          <div className="spinner"></div>
          <p>Loading auctions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>All Auctions</h1>
        <div style={{ fontSize: '14px', color: '#666' }}>
          {filteredAuctions.length} of {auctions.length} auctions
        </div>
      </div>

      {/* Search and Filter Controls */}
      <div className="card mb-4">
        <div className="d-flex justify-content-between align-items-center flex-wrap" style={{ gap: '15px' }}>
          {/* Search */}
          <div style={{ flex: '1', minWidth: '250px' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Search auctions by name, description, or seller..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Status Filter */}
          <div className="d-flex" style={{ gap: '10px', flexWrap: 'wrap' }}>
            <button
              className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilter('all')}
              style={{ fontSize: '14px', padding: '5px 12px' }}
            >
              All ({filterCounts.all})
            </button>
            <button
              className={`btn ${filter === 'active' ? 'btn-success' : 'btn-secondary'}`}
              onClick={() => setFilter('active')}
              style={{ fontSize: '14px', padding: '5px 12px' }}
            >
              Active ({filterCounts.active})
            </button>
            <button
              className={`btn ${filter === 'pending' ? 'btn-warning' : 'btn-secondary'}`}
              onClick={() => setFilter('pending')}
              style={{ fontSize: '14px', padding: '5px 12px' }}
            >
              Pending ({filterCounts.pending})
            </button>
            <button
              className={`btn ${filter === 'ended' ? 'btn-info' : 'btn-secondary'}`}
              onClick={() => setFilter('ended')}
              style={{ fontSize: '14px', padding: '5px 12px' }}
            >
              Ended ({filterCounts.ended})
            </button>
            <button
              className={`btn ${filter === 'completed' ? 'btn-secondary' : 'btn-secondary'}`}
              onClick={() => setFilter('completed')}
              style={{ fontSize: '14px', padding: '5px 12px' }}
            >
              Completed ({filterCounts.completed})
            </button>
          </div>
        </div>
      </div>

      {/* Auctions Grid */}
      {filteredAuctions.length > 0 ? (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
          gap: '20px'
        }}>
          {filteredAuctions.map((auction) => (
            <div key={auction.id} className="card" style={{ transition: 'transform 0.2s' }}>
              <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="card-title mb-0">{auction.itemName}</h5>
                <span className={`badge ${getStatusBadge(auction.status)}`}>
                  {auction.status}
                </span>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <p style={{ color: '#666', marginBottom: '15px' }}>
                  {auction.description.length > 120
                    ? `${auction.description.substring(0, 120)}...`
                    : auction.description
                  }
                </p>

                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span style={{ fontWeight: '500' }}>Starting Price:</span>
                  <span style={{ color: '#666' }}>
                    ${parseFloat(auction.startingPrice).toFixed(2)}
                  </span>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span style={{ fontWeight: '500' }}>Current Bid:</span>
                  <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: '#007BFF' }}>
                    ${parseFloat(auction.currentHighestBid || auction.startingPrice).toFixed(2)}
                  </span>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span style={{ fontWeight: '500' }}>Seller:</span>
                  <span>{auction.seller?.username}</span>
                </div>

                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span style={{ fontWeight: '500' }}>
                    {auction.status === 'pending' ? 'Starts:' :
                     auction.status === 'active' ? 'Time Left:' : 'Ended:'}
                  </span>
                  <span style={{
                    color: auction.status === 'active' ? '#DC3545' : '#666',
                    fontWeight: auction.status === 'active' ? '500' : 'normal'
                  }}>
                    {auction.status === 'pending'
                      ? moment(auction.goLiveDate).format('MMM DD, YYYY HH:mm')
                      : auction.status === 'active'
                      ? formatTimeRemaining(auction.endDate, auction.status)
                      : moment(auction.endDate).format('MMM DD, YYYY HH:mm')
                    }
                  </span>
                </div>

                {auction.status === 'ended' && auction.winner && (
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span style={{ fontWeight: '500' }}>Winner:</span>
                    <span style={{ color: '#28A745', fontWeight: '500' }}>
                      {auction.winner.username}
                    </span>
                  </div>
                )}

                {auction.status === 'completed' && (
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span style={{ fontWeight: '500' }}>Final Price:</span>
                    <span style={{ color: '#28A745', fontWeight: 'bold', fontSize: '1.1rem' }}>
                      ${parseFloat(auction.finalPrice).toFixed(2)}
                    </span>
                  </div>
                )}
              </div>

              <Link
                to={`/auctions/${auction.id}`}
                className={`btn w-100 ${
                  auction.status === 'active' ? 'btn-primary' : 'btn-secondary'
                }`}
              >
                {auction.status === 'active' ? 'View & Bid' : 'View Details'}
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center" style={{ padding: '60px 20px' }}>
          <h4 style={{ color: '#666' }}>
            {searchTerm || filter !== 'all'
              ? 'No auctions match your criteria'
              : 'No auctions available'
            }
          </h4>
          <p style={{ color: '#999' }}>
            {searchTerm || filter !== 'all'
              ? 'Try adjusting your search or filter settings'
              : 'Check back later for new auctions!'
            }
          </p>
          {(searchTerm || filter !== 'all') && (
            <button
              className="btn btn-primary"
              onClick={() => {
                setSearchTerm('');
                setFilter('all');
              }}
            >
              Clear Filters
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default AuctionList;