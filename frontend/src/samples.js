export const SAMPLES = {
  bracelet: {
    name: "📿 Bracelet Pricing App (Room SQLite)",
    filename: "bracelet_pricing_erd",
    code: `erDiagram
    BRACELETS ||--o{ BEAD_ITEMS : "has (calculationId)"
    BRACELETS ||--o{ CHARM_ITEMS : "has (calculationId)"
    STOCK_ITEMS ||--o{ BRACELETS : "supplies cord (stringStockItemId)"
    STOCK_ITEMS ||--o{ BEAD_ITEMS : "supplies bead stock (stockItemId)"
    STOCK_ITEMS ||--o{ CHARM_ITEMS : "supplies charm stock (stockItemId)"

    BRACELETS {
        Long id PK
        String title
        String notes
        Long createdAt
        Long updatedAt
        Long stringStockItemId FK
        Double stringSpoolPrice
        Double stringSpoolLengthMeters
        Double stringLengthUsedCm
        Boolean includePackaging
        Double packagingCost
        Double markupPercent
        String roundingMode
        Int customRoundValue
    }

    BEAD_ITEMS {
        Long id PK
        Long calculationId FK
        Long stockItemId FK
        String name
        String color
        String materialType
        String shape
        Double sizeMm
        Double packPrice
        Int packQuantity
        Int quantityUsed
    }

    CHARM_ITEMS {
        Long id PK
        Long calculationId FK
        Long stockItemId FK
        String name
        String finish
        Double unitPrice
        Int quantityUsed
    }

    STOCK_ITEMS {
        Long id PK
        String category
        String name
        String color
        String finish
        String materialType
        String shape
        Double sizeMm
        Int quantityInStock
        Double packPrice
        Int packQuantity
        Double unitCost
        String notes
        Double spoolLengthMeters
        Double remainingMetersOnCurrentSpool
        Long createdAt
        Long updatedAt
    }`
  },
  ecommerce: {
    name: "🛒 E-Commerce & Inventory",
    filename: "ecommerce_erd",
    code: `erDiagram
    CUSTOMERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : "ordered in"
    CATEGORIES ||--o{ PRODUCTS : categorizes
    ORDERS ||--|| PAYMENTS : "paid via"

    CUSTOMERS {
        int id PK
        string full_name
        string email
        string phone
        string address
        datetime created_at
    }

    ORDERS {
        int id PK
        int customer_id FK
        datetime order_date
        string status
        decimal total_amount
    }

    ORDER_ITEMS {
        int id PK
        int order_id FK
        int product_id FK
        int quantity
        decimal unit_price
    }

    PRODUCTS {
        int id PK
        int category_id FK
        string sku
        string title
        decimal price
        int stock_quantity
    }

    CATEGORIES {
        int id PK
        string name
        string slug
    }

    PAYMENTS {
        int id PK
        int order_id FK
        decimal amount
        string provider
        string status
        datetime transaction_time
    }`
  },
  auth: {
    name: "🛡️ User Auth & RBAC",
    filename: "user_rbac_erd",
    code: `erDiagram
    USERS ||--o{ USER_ROLES : assigned
    ROLES ||--o{ USER_ROLES : has
    ROLES ||--o{ ROLE_PERMISSIONS : includes
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : granted
    USERS ||--o{ SESSIONS : establishes

    USERS {
        uuid id PK
        string username
        string email
        string password_hash
        boolean is_active
        datetime last_login
    }

    ROLES {
        int id PK
        string role_name
        string description
    }

    USER_ROLES {
        uuid user_id FK
        int role_id FK
        datetime assigned_at
    }

    PERMISSIONS {
        int id PK
        string code
        string module
    }

    ROLE_PERMISSIONS {
        int role_id FK
        int permission_id FK
    }

    SESSIONS {
        uuid id PK
        uuid user_id FK
        string refresh_token
        string ip_address
        string user_agent
        datetime expires_at
    }`
  },
  blank: {
    name: "✨ Blank ERD Template",
    filename: "blank_erd",
    code: `erDiagram
    ENTITY_A ||--o{ ENTITY_B : relates_to

    ENTITY_A {
        int id PK
        string name
        datetime created_at
    }

    ENTITY_B {
        int id PK
        int entity_a_id FK
        string detail
    }`
  }
};
