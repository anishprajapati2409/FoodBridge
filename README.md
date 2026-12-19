# FoodBridge
FoodBridge is a MERN weFoodBridge is a food donation and redistribution platform built with MongoDB Atlas, Express.js, React (Vite) and Node.js. Donors such as restaurants, hotels, hostels and individuals list surplus food with quantity, best-before time and pickup details. NGOs and volunteers browse, search and filter the listings, then request the quantity they can collect. The donor accepts or rejects each request, and both sides confirm the pickup so the donation is marked Completed.

The app blocks invalid input, requests above the available quantity, duplicate active requests and expired food. Accepting a request uses atomic database updates, so two requests cannot take the same quantity. Dashboard numbers are calculated from the database. Roles are chosen through a labelled demo selector, not real login, and NGOs are not verified. Real authentication is listed as future scope.

Tech stack (one line):
React, Vite, React Router, Axios, plain CSS · Node.js, Express, Mongoose · MongoDB Atlas · REST APIsb app that connects food donors with NGOs and volunteers to reduce food waste.
