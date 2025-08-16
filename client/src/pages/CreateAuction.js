import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auctionAPI } from '../services/api';
import { toast } from 'react-toastify';
import moment from 'moment';

const CreateAuction = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    itemName: '',
    description: '',
    startingPrice: '',
    bidIncrement: '',
    goLiveDate: '',
    duration: '60' // Default 1 hour
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form data
    if (parseFloat(formData.startingPrice) <= 0) {
      toast.error('Starting price must be greater than 0');
      return;
    }

    if (parseFloat(formData.bidIncrement) <= 0) {
      toast.error('Bid increment must be greater than 0');
      return;
    }

    const goLiveDate = moment(formData.goLiveDate);
    const now = moment();

    if (goLiveDate.isBefore(now)) {
      toast.error('Go-live date must be in the future');
      return;
    }

    if (parseInt(formData.duration) < 5) {
      toast.error('Auction duration must be at least 5 minutes');
      return;
    }

    setLoading(true);
    try {
      const auctionData = {
        ...formData,
        startingPrice: parseFloat(formData.startingPrice),
        bidIncrement: parseFloat(formData.bidIncrement),
        duration: parseInt(formData.duration)
      };

      const response = await auctionAPI.create(auctionData);
      toast.success('Auction created successfully!');
      navigate(`/auctions/${response.data.id}`);
    } catch (error) {
      const message = error.response?.data?.error || 'Failed to create auction';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  // Get minimum date/time (current time + 5 minutes)
  const getMinDateTime = () => {
    return moment().add(5, 'minutes').format('YYYY-MM-DDTHH:mm');
  };

  return (
    <div className="container">
      <div className="d-flex justify-content-center">
        <div className="card" style={{ maxWidth: '600px', width: '100%' }}>
          <div className="card-header text-center">
            <h2 className="card-title">Create New Auction</h2>
            <p style={{ color: '#666', marginBottom: 0 }}>
              List your item and start receiving bids from buyers
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="itemName" className="form-label">Item Name *</label>
              <input
                type="text"
                id="itemName"
                name="itemName"
                className="form-control"
                value={formData.itemName}
                onChange={handleChange}
                required
                placeholder="Enter the name of your item"
                maxLength="100"
              />
            </div>

            <div className="form-group">
              <label htmlFor="description" className="form-label">Description *</label>
              <textarea
                id="description"
                name="description"
                className="form-control"
                value={formData.description}
                onChange={handleChange}
                required
                placeholder="Provide a detailed description of your item"
                rows="4"
                maxLength="1000"
              />
              <small style={{ color: '#666', fontSize: '12px' }}>
                {formData.description.length}/1000 characters
              </small>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className="form-group">
                <label htmlFor="startingPrice" className="form-label">Starting Price ($) *</label>
                <input
                  type="number"
                  id="startingPrice"
                  name="startingPrice"
                  className="form-control"
                  value={formData.startingPrice}
                  onChange={handleChange}
                  required
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                />
                <small style={{ color: '#666', fontSize: '12px' }}>
                  Minimum starting price for your auction
                </small>
              </div>

              <div className="form-group">
                <label htmlFor="bidIncrement" className="form-label">Bid Increment ($) *</label>
                <input
                  type="number"
                  id="bidIncrement"
                  name="bidIncrement"
                  className="form-control"
                  value={formData.bidIncrement}
                  onChange={handleChange}
                  required
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                />
                <small style={{ color: '#666', fontSize: '12px' }}>
                  Minimum amount each bid must increase
                </small>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="goLiveDate" className="form-label">Go-Live Date & Time *</label>
              <input
                type="datetime-local"
                id="goLiveDate"
                name="goLiveDate"
                className="form-control"
                value={formData.goLiveDate}
                onChange={handleChange}
                required
                min={getMinDateTime()}
              />
              <small style={{ color: '#666', fontSize: '12px' }}>
                When should the auction start? (Must be at least 5 minutes from now)
              </small>
            </div>

            <div className="form-group">
              <label htmlFor="duration" className="form-label">Auction Duration (minutes) *</label>
              <select
                id="duration"
                name="duration"
                className="form-control"
                value={formData.duration}
                onChange={handleChange}
                required
              >
                <option value="5">5 minutes (Demo/Test)</option>
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="60">1 hour</option>
                <option value="120">2 hours</option>
                <option value="240">4 hours</option>
                <option value="480">8 hours</option>
                <option value="720">12 hours</option>
                <option value="1440">1 day</option>
                <option value="2880">2 days</option>
                <option value="4320">3 days</option>
                <option value="10080">1 week</option>
              </select>
              <small style={{ color: '#666', fontSize: '12px' }}>
                How long should the auction run once it starts?
              </small>
            </div>

            {/* Preview Section */}
            {formData.goLiveDate && formData.duration && (
              <div className="alert alert-info">
                <h6>Auction Preview:</h6>
                <p style={{ marginBottom: '5px' }}>
                  <strong>Starts:</strong> {moment(formData.goLiveDate).format('MMM DD, YYYY [at] HH:mm')}
                </p>
                <p style={{ marginBottom: '5px' }}>
                  <strong>Ends:</strong> {moment(formData.goLiveDate).add(parseInt(formData.duration), 'minutes').format('MMM DD, YYYY [at] HH:mm')}
                </p>
                <p style={{ marginBottom: 0 }}>
                  <strong>Duration:</strong> {formData.duration} minutes
                  {parseInt(formData.duration) >= 60 && ` (${Math.floor(parseInt(formData.duration) / 60)}h ${parseInt(formData.duration) % 60}m)`}
                </p>
              </div>
            )}

            <div className="d-flex" style={{ gap: '15px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate('/dashboard')}
                disabled={loading}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ flex: 1 }}
              >
                {loading ? (
                  <>
                    <div className="spinner" style={{ width: '16px', height: '16px', marginRight: '8px' }}></div>
                    Creating Auction...
                  </>
                ) : (
                  'Create Auction'
                )}
              </button>
            </div>
          </form>

          {/* Guidelines */}
          <div style={{ borderTop: '1px solid #eee', paddingTop: '20px', marginTop: '20px' }}>
            <h6 style={{ color: '#666', marginBottom: '10px' }}>Auction Guidelines:</h6>
            <ul style={{ fontSize: '12px', color: '#666', paddingLeft: '20px', marginBottom: 0 }}>
              <li>Provide accurate and detailed descriptions</li>
              <li>Set reasonable starting prices and bid increments</li>
              <li>Once the auction starts, you cannot modify the details</li>
              <li>You'll be notified when bids are placed and when the auction ends</li>
              <li>You can accept, reject, or make counter offers after the auction ends</li>
              <li>Successful transactions will generate automatic invoices</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateAuction;