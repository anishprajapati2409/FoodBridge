module.exports = {
  ROLES: ['donor', 'receiver', 'volunteer', 'admin'],
  CATEGORIES: ['Cooked Meal', 'Bakery', 'Fruits & Vegetables', 'Packaged Food', 'Dairy', 'Other'],
  UNITS: ['kg', 'plates', 'packets', 'litres', 'pieces'],
  DONATION_STATUS: ['Available', 'Requested', 'Accepted', 'Completed', 'Expired'],
  REQUEST_STATUS: ['Pending', 'Accepted', 'Rejected', 'Collected', 'Completed', 'Cancelled'],
  // A request in one of these states is "active" (blocks duplicates, blocks deleting the donation)
  ACTIVE_REQUEST_STATUS: ['Pending', 'Accepted', 'Collected'],
};
