# FoodLoop: pitch brief

## One-line pitch

FoodLoop lets food businesses post surplus food with a pickup window, and lets nearby residents reserve it before it's thrown away.

## The problem

Food businesses such as bakeries, cafés, and grocers often end the day with usable food that has no buyer. Common options are discounting, donating through a formal charity, or throwing it away. Discounting and charity donation take effort that small businesses often don't have. Discarded food also costs the business money and adds to waste. Meanwhile, people nearby who would eat that food have no simple way to find it.

Nothing in this problem needs a new kind of food. It needs a quick way to match a known amount of food with the people who can collect it in a short window.

## The solution

1. **A business posts a listing:** what the food is, how many portions, and the pickup window (for example, 17:00 to 19:00).
2. **Residents reserve portions** in the app. The system refuses any reservation that would exceed the number of portions left.
3. **Residents collect** during the window. Cancelling is allowed until the window closes, which gives the business a reliable count before pickup.
4. **The system tracks impact:** portions collected and an estimated weight of food rescued.

## Who it's for

- **Donors:** independent food businesses with surplus at the end of the day.
- **Residents:** people nearby who want affordable or free food and are willing to collect it on time.
- **Community organizers (later):** people who want to see how much food is being rescued in their area.

## Scope

**In scope for version 1:**
- Listing creation with validation
- Reservations with a no-overselling guarantee
- Cancellations before the pickup window closes
- Impact estimate per listing and in total
- Unit tests for the rules that carry the most risk

**Out of scope for version 1:**
- Payments, pricing, and food safety certification
- Verifying that donors are legitimate businesses
- Live tracking of food quality or temperature
- Mobile apps (the web app comes first)
- Recommendation or notification systems

Keeping payments and verification out of scope is deliberate. Those need legal and operational work that would take longer than the core product.

## How it works technically

The business rules live in a small domain layer (`src/domain/`) that takes the current time as a parameter and never modifies its inputs. This keeps the most important logic simple to test: whether a reservation can be made, whether a cancellation is allowed, and how portions are counted.

The planned production version wraps reservations in database transactions. That prevents two people from claiming the last portion at the same moment.

## Measuring impact honestly

The impact figure is `portions collected × kg per portion`. The 0.4 kg default is an assumption and should be replaced with measured weights from real pickups before any impact claim is made publicly. The app should report estimates as estimates.

## Current status

The reservation engine is built and tested (13 unit tests). The database, API, and interface are not built yet.

## Roadmap

1. **Database and API:** persist listings and reservations, with transactional reservation logic. Add donor and resident accounts.
2. **Web interface:** a donor page to post listings and a resident page to browse and reserve.
3. **Pickup confirmation:** donors mark portions collected, which updates the impact figure from real data.
4. **Reminders:** notify residents shortly before a pickup window closes.
5. **Community view:** a simple map or list of active listings in an area.

## Risks and how to handle them

- **Food safety:** version 1 doesn't check food safety. Listings should state that donors are responsible for food handling, and the terms should say so.
- **No-shows:** residents may reserve and not collect. A later version could limit repeat no-shows or release unclaimed portions shortly before the window closes.
- **Estimated impact:** the kg figure can be misread as measured. Label it as an estimate everywhere it appears.

## Questions people will ask

**Why not just donate to a food bank?** Food banks are a good option for some food, but they often can't take small, same-day surplus from many small businesses. FoodLoop is designed for that gap.

**How do you stop people from taking more than their share?** Reservations are checked against the portions left and recorded immediately. Once the pickup window closes, the listing can't change.

**Does this replace food banks?** No. It handles short-notice surplus that is hard to route elsewhere.

**How is this sustainable?** Version 1 can run without fees. Later options include a small fee per listing or a partnership with local councils or food programs, which would be decided after pilot data is available.
