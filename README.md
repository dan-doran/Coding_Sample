## Polyglot Persistence Dashboard
### _Architecture sample extracted from production code_

This polyglot-persistence dashboard is a subsystem that implements an idempotent UI for synchronizing, monitoring, and user-managing the distribution of live data across three different database technologies, and S3 objects.

![hybrid_store.png](hybrid_store.png)

- **PostgreSQL**: The source of truth, and relational workhorse for APIs and reporting
- **DynamoDB**: Partner-facing documents at lightning speed, and the canonical archive
- **Algolia**: Full-text search & faceted browse, and specialized e-commerce

### Overview

The subsystem front end provides users with a `/publish-tables/footage/{domain}/{FRN}` view (where a domain is one of Clips, Collections, Models, or Scenes) that serves as a truth-check and idempotent synchronizer. It compares the data in the source-of-truth PostgreSQL database with the live state in the other stores to ensure that data points match and distribution status matches (where status is one of Created, Approved, Un-approved, or Archived \[soft-deleted\]), and offers expressive controls that users can interact with to update or correct data across stores. The view also highlights a variety of non-valid data and statuses with color, icons, and expressive messages.

The subsystem back end represents each Domain in each data store with a declarative schema, and uses these schemas to consistently both validate and transform data throughout the distribution workflow. If validation does not pass, or transformation/distribution fails, the back end enters a graceful fallback state and relays detailed messages to the front end.

### Key Features

- **Visual Verification**: Users quickly observe all data points from Algolia, DDB, and RDBMS side-by-side.
- **Automated Workflows**: Numerous checks, transformations, and transfers take place quickly while the user is presented with progress indicators and expressive messaging.
- **Hybrid Store Support**: RDBMS for reporting and similar complex tasks, NoSQL for rapid distribution to partners, and full-text search with faceting for ecommerced.
- **Relation Handling**: Relationships between data Domains (sometimes quite complicated) are simply and consistently enforced, whether in RDBMS or NoSQL.

### Technical Notes

- **Zod**: This is the library used for schema-based validation and transformation. We are pushing the boundaries of what is currently supported.
- **Idempotency**: For system simplicity and data-consistency, each function and user action is fully idempotent.
- **Data Fetching**: Custom hooks are implemented to wrap SDKs with support for timeouts, retries, detailed error handling, etc.
- **Performance**: Care is taken not to expend network calls unnecessarily. A pattern similar to long-polling is used to minimize network chatter during back-end work. React 19 / Next App Router SSR and streaming tech is fully exploited.
- **Security**: _No_ SDK keys or other secrets are provided to the front end.

----

> #### Considerations
> + Relations that are _1-n_ do not have their own tables.
> + Relations that archive and publish as simple arrays (e.g. "powerwords") do not have tables.
> + Algolia's representation of relations is unlike other domains and often very complex. Wade in with caution.
> > Models–Clips relation as represented in a Clip in Algolia is worth calling out for its extreme complexity. Models' data is aggregated, transformed (sometimes radically, e.g. `peopleCount`), and even combined with data not from the Models (e.g. `searchWords`).

![ui_example_0.png](ui_example_0.png)
![ui_example_1.png](ui_example_1.png)