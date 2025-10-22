# Zoho CRM Integration Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                     CRM Intake Form Submission Flow                  │
└─────────────────────────────────────────────────────────────────────┘

     USER                    FRONTEND                 BACKEND                  ZOHO CRM
       │                        │                        │                         │
       │                        │                        │                         │
   ┌───┴───┐                    │                        │                         │
   │ Fills │                    │                        │                         │
   │ Form  │                    │                        │                         │
   └───┬───┘                    │                        │                         │
       │                        │                        │                         │
       │  Submit Form           │                        │                         │
       ├───────────────────────>│                        │                         │
       │                        │                        │                         │
       │                        │  POST /api/crm-intake  │                         │
       │                        ├───────────────────────>│                         │
       │                        │                        │                         │
       │                        │                  ┌─────┴─────┐                   │
       │                        │                  │ Validate  │                   │
       │                        │                  │   Data    │                   │
       │                        │                  └─────┬─────┘                   │
       │                        │                        │                         │
       │                        │                  ┌─────┴─────┐                   │
       │                        │                  │   Save    │                   │
       │                        │                  │    to     │                   │
       │                        │                  │ Database  │                   │
       │                        │                  └─────┬─────┘                   │
       │                        │                        │                         │
       │                        │                  ┌─────┴─────┐                   │
       │                        │                  │   Sync    │                   │
       │                        │                  │    to     │                   │
       │                        │                  │   Zoho    │                   │
       │                        │                  └─────┬─────┘                   │
       │                        │                        │                         │
       │                        │                        │  Get Access Token       │
       │                        │                        ├────────────────────────>│
       │                        │                        │                         │
       │                        │                        │  Token Response         │
       │                        │                        │<────────────────────────┤
       │                        │                        │                         │
       │                        │                        │  Search Contact         │
       │                        │                        │  (by email)             │
       │                        │                        ├────────────────────────>│
       │                        │                        │                         │
       │                        │                        │  Search Result          │
       │                        │                        │<────────────────────────┤
       │                        │                        │                         │
       │                        │                  ┌─────┴─────┐                   │
       │                        │                  │  Exists?  │                   │
       │                        │                  └─────┬─────┘                   │
       │                        │                        │                         │
       │                        │            ┌───────────┴───────────┐             │
       │                        │            │                       │             │
       │                        │           YES                     NO             │
       │                        │            │                       │             │
       │                        │      ┌─────┴─────┐         ┌──────┴──────┐      │
       │                        │      │  UPDATE   │         │   CREATE    │      │
       │                        │      │  Contact  │         │   Contact   │      │
       │                        │      └─────┬─────┘         └──────┬──────┘      │
       │                        │            │                       │             │
       │                        │            │  PUT /Contacts/:id    │             │
       │                        │            ├──────────────────────>│             │
       │                        │            │                       │             │
       │                        │            │                  POST /Contacts     │
       │                        │            │                       ├────────────>│
       │                        │            │                       │             │
       │                        │            │  Response             │             │
       │                        │            │<──────────────────────┤             │
       │                        │            │                       │             │
       │                        │            │       Response        │             │
       │                        │            │<──────────────────────┘             │
       │                        │            │                                     │
       │                        │      ┌─────┴─────┐                               │
       │                        │      │  Return   │                               │
       │                        │      │  Result   │                               │
       │                        │      └─────┬─────┘                               │
       │                        │            │                                     │
       │                        │   Response │                                     │
       │                        │<───────────┤                                     │
       │                        │   + Zoho   │                                     │
       │                        │    Status  │                                     │
       │   Success Message      │            │                                     │
       │<───────────────────────┤            │                                     │
       │   + Redirect           │            │                                     │
       │                        │            │                                     │
   ┌───┴───┐                    │            │                                     │
   │ View  │                    │            │                                     │
   │Success│                    │            │                                     │
   └───────┘                    │            │                                     │


┌─────────────────────────────────────────────────────────────────────┐
│                        Data Flow Architecture                        │
└─────────────────────────────────────────────────────────────────────┘

   ┌─────────────────┐
   │  CRM Intake     │
   │  Form Component │
   └────────┬────────┘
            │
            │ Submit Form Data
            ▼
   ┌─────────────────┐
   │  /api/crm-      │
   │   intake        │
   └────────┬────────┘
            │
            ├──────────────────┐
            │                  │
            ▼                  ▼
   ┌─────────────────┐  ┌─────────────────┐
   │   Database      │  │  Zoho Service   │
   │   (Prisma)      │  │   (lib/zoho)    │
   └─────────────────┘  └────────┬────────┘
                                 │
                                 │
                    ┌────────────┼────────────┐
                    │            │            │
                    ▼            ▼            ▼
            ┌───────────┐ ┌──────────┐ ┌──────────┐
            │  Token    │ │ Search   │ │ Create/  │
            │  Manager  │ │ Contact  │ │ Update   │
            └───────────┘ └──────────┘ └──────────┘
                    │            │            │
                    └────────────┼────────────┘
                                 │
                                 ▼
                        ┌─────────────────┐
                        │   Zoho CRM API  │
                        │  (Contacts)     │
                        └─────────────────┘


┌─────────────────────────────────────────────────────────────────────┐
│                         Token Management Flow                        │
└─────────────────────────────────────────────────────────────────────┘

   ┌─────────────────┐
   │ Need Access     │
   │ Token?          │
   └────────┬────────┘
            │
            ▼
   ┌─────────────────┐
   │ Check Cache     │
   │ Valid?          │
   └────────┬────────┘
            │
     ┌──────┴──────┐
     │             │
    YES           NO
     │             │
     │             ▼
     │    ┌─────────────────┐
     │    │ Refresh Token   │
     │    │ Request         │
     │    └────────┬────────┘
     │             │
     │             ▼
     │    ┌─────────────────┐
     │    │ Get New Access  │
     │    │ Token           │
     │    └────────┬────────┘
     │             │
     │             ▼
     │    ┌─────────────────┐
     │    │ Cache Token     │
     │    │ (expires - 5min)│
     │    └────────┬────────┘
     │             │
     └─────────────┘
            │
            ▼
   ┌─────────────────┐
   │ Use Access      │
   │ Token for API   │
   └─────────────────┘


┌─────────────────────────────────────────────────────────────────────┐
│                      Error Handling Strategy                         │
└─────────────────────────────────────────────────────────────────────┘

   Form Submission
          │
          ▼
   ┌─────────────────┐
   │ Validate Data   │◄─── Validation Error ──> Show Error to User
   └────────┬────────┘
            │ Valid
            ▼
   ┌─────────────────┐
   │ Save to DB      │◄─── DB Error ──────────> Return 500 Error
   └────────┬────────┘
            │ Success
            ▼
   ┌─────────────────┐
   │ Sync to Zoho    │
   └────────┬────────┘
            │
     ┌──────┴──────┐
     │             │
  Success       Error
     │             │
     │             ▼
     │      ┌─────────────────┐
     │      │ Log Error       │
     │      │ (Don't Block)   │
     │      └─────────────────┘
     │
     └─────────────┘
            │
            ▼
   ┌─────────────────┐
   │ Return Success  │
   │ + Zoho Status   │
   └────────┬────────┘
            │
            ▼
   ┌─────────────────┐
   │ Redirect User   │
   └─────────────────┘


┌─────────────────────────────────────────────────────────────────────┐
│                         Field Mapping                                │
└─────────────────────────────────────────────────────────────────────┘

   CRM Intake Form              Zoho CRM Contact
   ───────────────              ────────────────

   Full Name              ──>   First_Name
                          ──>   Last_Name
                          ──>   Full_Name

   Email                  ──>   Email

   Phone                  ──>   Phone

   Organization Name      ──>   Account_Name

   Billing Address        ──>   Mailing_Street

   Shipping Address       ──>   Other_Street

   GST Number             ──>   Tax_Treatment

   User Type              ──>   Contact_Role
   (Transformed)

   Discovery Source       ──>   Lead_Source
   (Transformed)

   Combined Info          ──>   Description
   (User Type +
    Discovery Source)

```

## Integration Components

### Core Files

1. **`src/lib/zoho.ts`**
   - Zoho service singleton
   - Token management
   - API methods (create, update, search)
   - Field mapping logic

2. **`src/app/api/crm-intake/route.ts`**
   - Form submission handler
   - Database operations
   - Triggers Zoho sync

3. **`src/app/api/zoho/test-connection/route.ts`**
   - Connection testing
   - Admin only

4. **`src/app/api/zoho/sync-contact/route.ts`**
   - Manual sync endpoint
   - User-specific

### Testing Tools

1. **`src/app/admin/zoho-test/page.tsx`**
   - Visual testing UI
   - Connection test
   - Manual sync
   - Setup instructions

### Configuration

1. **`.env.local`**
   - Zoho credentials
   - API endpoints
   - Token storage

2. **`env.example.txt`**
   - Configuration template
   - Setup documentation

### Documentation

1. **`ZOHO_SETUP_GUIDE.md`**
   - Quick start guide
   - Step-by-step setup

2. **`ZOHO_CRM_INTEGRATION.md`**
   - Complete technical docs
   - API reference
   - Troubleshooting

3. **`IMPLEMENTATION_SUMMARY.md`**
   - Changes overview
   - Feature summary

4. **`FLOW_DIAGRAM.md`** (this file)
   - Visual flow diagrams
   - Architecture overview
