import React, { useEffect } from 'react';
 import { toast } from 'react-toastify';
 import { useAuth } from '../context/AuthContext';
 import socketService from '../services/socket';
 
 const NotificationHandler = () => {
   const { user, isAuthenticated } = useAuth();
 
   useEffect(() => {
     if (!isAuthenticated() || !user) return;
 
     // Connect to socket if not already connected
     if (!socketService.isSocketConnected()) {
       socketService.connect();
       socketService.joinUser(user.id);
     }
 
     // Handle outbid notifications
     const handleOutbid = (data) => {
       toast.warning(
        `You've been outbid on "${data.auctionName}"! New bid: $${data.newBidAmount}`,
         {
           position: "top-right",
           autoClose: 8000,
         }
       );
     };
 
     // Handle new bid notifications (for sellers)
     const handleNewBidOnAuction = (data) => {
       toast.info(
        `New bid of $${data.bidAmount} placed on your auction "${data.auctionName}" by ${data.bidderName}`,
         {
           position: "top-right",
           autoClose: 8000,
         }
       );
     };
 
     // Handle auction ended notifications (for sellers)
     const handleAuctionEndedSeller = (data) => {
       if (data.hasWinner) {
         toast.success(
           `Your auction "${data.auctionName}" has ended! Final price: $${data.finalPrice}. Please review and make a decision.`,
           {
             position: "top-right",
             autoClose: 10000,
           }
         );
       } else {
         toast.info(
           `Your auction "${data.auctionName}" has ended with no bids.`,
           {
             position: "top-right",
             autoClose: 8000,
           }
         );
       }
     };
 
     // Handle auction won notifications
     const handleAuctionWon = (data) => {
       toast.success(
         `🎉 Congratulations! You won the auction for "${data.auctionName}" with a bid of $${data.finalPrice}!`,
         {
           position: "top-right",
           autoClose: 10000,
         }
       );
     };
 
     // Handle seller decision notifications
     const handleSellerDecision = (data) => {
       if (data.decision === 'accepted') {
         toast.success(
           `Great news! The seller accepted your bid. You'll receive a confirmation email shortly.`,
           {
             position: "top-right",
             autoClose: 10000,
           }
         );
       } else if (data.decision === 'rejected') {
         toast.error(
           `Unfortunately, the seller rejected your bid.`,
           {
             position: "top-right",
             autoClose: 8000,
           }
         );
       } else if (data.decision === 'counter_offered') {
         toast.warning(
           `The seller made a counter offer of $${data.counterOfferAmount}. Please review and respond.`,
           {
             position: "top-right",
             autoClose: 10000,
           }
         );
       }
     };
 
     // Handle counter offer response notifications
     const handleCounterOfferResponse = (data) => {
       if (data.response === 'accepted') {
         toast.success(
            `The buyer accepted your counter offer! Final price: $${data.finalPrice}`,
           {
             position: "top-right",
             autoClose: 10000,
           }
         );
       } else {
         toast.info(
           `The buyer rejected your counter offer.`,
           {
             position: "top-right",
             autoClose: 8000,
           }
         );
       }
     };
 
     // Handle auction started notifications
     const handleAuctionStarted = (data) => {
       toast.info(
         `Auction for "${data.itemName}" has started! 🔥`,
         {
           position: "top-right",
           autoClose: 5000,
         }
       );
     };
 
     // Register event listeners
     socketService.onOutbid(handleOutbid);
     socketService.onNewBidOnAuction(handleNewBidOnAuction);
     socketService.onAuctionEndedSeller(handleAuctionEndedSeller);
     socketService.onAuctionWon(handleAuctionWon);
     socketService.onSellerDecision(handleSellerDecision);
     socketService.onCounterOfferResponse(handleCounterOfferResponse);
     socketService.onAuctionStarted(handleAuctionStarted);
 
     // Cleanup function
     return () => {
       socketService.off('outbid');
       socketService.off('newBidOnAuction');
       socketService.off('auctionEndedSeller');
       socketService.off('auctionWon');
       socketService.off('sellerDecision');
       socketService.off('counterOfferResponse');
       socketService.off('auctionStarted');
     };
   }, [user, isAuthenticated]);
 
   return null; // This component doesn't render anything
 };
 
 export default NotificationHandler;