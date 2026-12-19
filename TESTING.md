# FoodBridge manual test checklist

Run both servers (see README). Use two browser windows (normal + private) for donor and receiver.
Mark each row **Pass / Fail** and write the real result. Fix any bug you find and re-test.

## A. Donations
| # | Test | Expected | Result |
|---|---|---|---|
| A1 | Donor creates a valid donation | Appears in *My donations* as **Available**; saved in MongoDB | |
| A2 | Open the donation | Details page shows all fields | |
| A3 | Edit the quantity and address | Saved; card updates | |
| A4 | Delete a donation without requests | Removed after confirm; empty state if it was the last one | |
| A5 | Delete / edit a donation that has a pending request | Blocked with a clear message (409) | |
| A6 | Dashboard counts | Total / Available / Requested / Completed match what is in MongoDB | |

## B. Search and filters
| # | Test | Expected | Result |
|---|---|---|---|
| B1 | Search by part of a food name | Only matching cards | |
| B2 | Filter by category | Only that category | |
| B3 | Filter by status (Available, Expired, …) | Only that status | |
| B4 | Search for nonsense | Empty state "No donations match your filters" | |

## C. Requests
| # | Test | Expected | Result |
|---|---|---|---|
| C1 | Receiver requests a valid quantity | "Request sent"; donation becomes **Requested**; request is **Pending** | |
| C2 | Request more than the available quantity | Blocked (form error + API 400) | |
| C3 | Request 0, a negative number, or 2.5 | Blocked | |
| C4 | Send a second request on the same donation | Blocked: active request already exists (409) | |
| C5 | Donor requests own donation (switch to a receiver role with the same demo ID) | Blocked (403) | |
| C6 | Donor accepts | Request **Accepted**; available quantity decreases; donation **Accepted** | |
| C7 | Donor rejects another request | Request **Rejected**; donation returns to **Available / Requested** | |
| C8 | Two receivers request 6 each of a 10-unit donation; donor accepts both | First accepted; second fails with "Not enough quantity left" | |
| C9 | Receiver cancels a pending request | **Cancelled**; donation status recalculated | |
| C10 | Accept a request that is no longer Pending (use two tabs) | 409 "already …" | |

## D. Completion
| # | Test | Expected | Result |
|---|---|---|---|
| D1 | Receiver clicks *Confirm collection* | Request **Collected** | |
| D2 | Donor clicks *Confirm handover* | Request **Completed**; donation **Completed** if nothing is left | |
| D3 | Donor confirms first, then receiver | Ends **Completed** | |
| D4 | Confirm on a Pending or Rejected request (call API directly) | 409 | |

## E. Expired food
| # | Test | Expected | Result |
|---|---|---|---|
| E1 | Create a donation with best-before in the past | Blocked (form + API) | |
| E2 | Best-before earlier than prepared time | Blocked | |
| E3 | Create one that expires in 2 minutes, wait, refresh | Status **Expired**; request form hidden; API request returns 400 | |
| E4 | Pending requests on a donation that expires | Become **Cancelled** | |

## F. Invalid input and API errors
| # | Test | Expected | Result |
|---|---|---|---|
| F1 | Submit the donation form empty | Field-level errors | |
| F2 | `GET /api/donations/abc` | 400 Invalid ID format | |
| F3 | `GET /api/donations/<valid but unknown id>` | 404 | |
| F4 | Call API without demo headers | 401 | |
| F5 | Receiver calls `POST /api/donations` | 403 | |
| F6 | Another donor edits / deletes my donation | 403 | |
| F7 | Stop the Express server, use the UI | Friendly "Cannot reach the server" message | |
| F8 | Bad JSON body | 400 Invalid JSON | |

## G. MongoDB connection failure
| # | Test | Expected | Result |
|---|---|---|---|
| G1 | Put a wrong password in `MONGODB_URI`, run `npm start` | Clear error message and the process exits | |
| G2 | Remove `MONGODB_URI` | Clear "MONGODB_URI is missing" message | |
| G3 | Wrong Atlas IP allow-list | Error mentions the Network Access check | |

## H. Responsiveness (Chrome DevTools → device toolbar)
| # | Test | Expected | Result |
|---|---|---|---|
| H1 | 375 px wide | Bottom navigation, no sidebar, no horizontal scroll | |
| H2 | 768 px wide | Layout still readable | |
| H3 | Tables on the admin page | Scroll inside their own box | |
| H4 | Keyboard: Tab through forms | Focus ring visible, labels present | |

## Validation run (2026-12-17)

Passed against the local MongoDB database:
- 71 backend API/database assertions covering donation CRUD, filters, validation, roles, request lifecycle, quantity allocation, expiry, statistics, and error responses.
- Browser flow: donor role selection, valid donation form submission, and persisted donation shown in *My donations*.
- Responsive layouts at 375, 768, and 1280 px with no horizontal page overflow; mobile navigation and admin table scrolling behaved as expected.
- Client production build and client/server dependency audits (no reported vulnerabilities).
- Server startup reports and exits for both an unavailable database and a missing `MONGODB_URI`.

Temporary test records were removed. The following still need environment-specific/manual verification: Atlas IP allow-list and credentials, waiting for a real two-minute expiry, testing the UI while the API is stopped, and a full keyboard-only pass across forms.
