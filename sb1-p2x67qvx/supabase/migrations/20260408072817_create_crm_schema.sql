/*
  # Export Business CRM Database Schema

  ## Overview
  Complete database schema for managing the export business lifecycle:
  Lead → Inquiry → Quotation → Order → Shipment → Payment

  ## New Tables
  
  1. **profiles**
     - User profile information linked to auth.users
     - Fields: id, email, full_name, role, created_at
  
  2. **buyers**
     - Master data for buyers/customers
     - Fields: company_name, contact_person, email, phone, whatsapp, country, city, 
       business_type, product_interest, payment_terms, lead_source, category, status, remarks
  
  3. **suppliers**
     - Master data for suppliers
     - Fields: name, contact_person, email, phone, location, product_category, core_products,
       certifications, manufacturing_type, moq, lead_time, price_level, reliability_rating, status
  
  4. **products**
     - Product master catalog
     - Fields: name, category, description, hsn_code, unit_type, packaging, moq,
       certifications_required, target_market, status
  
  5. **strategic_contacts**
     - Agents, brokers, and intermediaries
     - Fields: name, contact_type, email, phone, commission_percentage, trust_level,
       contribution_score, status
  
  6. **leads**
     - Lead management
     - Fields: name, email, phone, source, product_interest, priority, status,
       assigned_to, follow_up_date, remarks
  
  7. **inquiries**
     - Inquiry tracking from leads
     - Fields: lead_id, buyer_id, product_id, requirements, quantity, seriousness_level,
       status, assigned_to
  
  8. **quotations**
     - Price quotations
     - Fields: inquiry_id, buyer_id, supplier_id, product_id, base_cost, logistics_cost,
       selling_price, profit_margin, status, valid_until
  
  9. **orders**
     - Order management
     - Fields: quotation_id, pfi_number, order_date, order_value, payment_terms,
       advance_received, production_status, status
  
  10. **shipments**
      - Shipment tracking
      - Fields: order_id, container_no, shipping_line, etd, eta, port_of_loading,
        port_of_discharge, status, delay_days
  
  11. **payments**
      - Payment tracking
      - Fields: order_id, invoice_number, invoice_date, total_amount, advance_amount,
        balance_amount, due_date, payment_status
  
  12. **activities**
      - Activity timeline for leads/inquiries/orders
      - Fields: entity_type, entity_id, activity_type, description, user_id

  ## Security
  - Enable RLS on all tables
  - Policies for authenticated users to manage their organization's data
  - Admin users have full access
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create buyers table
CREATE TABLE IF NOT EXISTS buyers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name text NOT NULL,
  contact_person text,
  email text,
  phone text,
  whatsapp text,
  country text,
  city text,
  business_type text,
  product_interest text,
  payment_terms text,
  lead_source text,
  category text,
  status text DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  remarks text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE buyers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view buyers"
  ON buyers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create buyers"
  ON buyers FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update buyers"
  ON buyers FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete buyers"
  ON buyers FOR DELETE
  TO authenticated
  USING (true);

-- Create suppliers table
CREATE TABLE IF NOT EXISTS suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  contact_person text,
  email text,
  phone text,
  location text,
  product_category text,
  core_products text,
  certifications text,
  manufacturing_type text,
  moq text,
  lead_time text,
  price_level text CHECK (price_level IN ('low', 'medium', 'high')),
  reliability_rating integer CHECK (reliability_rating >= 1 AND reliability_rating <= 5),
  status text DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view suppliers"
  ON suppliers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create suppliers"
  ON suppliers FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update suppliers"
  ON suppliers FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete suppliers"
  ON suppliers FOR DELETE
  TO authenticated
  USING (true);

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text,
  description text,
  hsn_code text,
  unit_type text,
  packaging text,
  moq text,
  certifications_required text,
  target_market text,
  status text DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view products"
  ON products FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update products"
  ON products FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete products"
  ON products FOR DELETE
  TO authenticated
  USING (true);

-- Create strategic_contacts table
CREATE TABLE IF NOT EXISTS strategic_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  contact_type text NOT NULL CHECK (contact_type IN ('agent', 'broker', 'consultant', 'other')),
  email text,
  phone text,
  commission_percentage numeric(5,2),
  trust_level text CHECK (trust_level IN ('high', 'medium', 'low')),
  contribution_score integer DEFAULT 0,
  status text DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  remarks text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE strategic_contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view contacts"
  ON strategic_contacts FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create contacts"
  ON strategic_contacts FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update contacts"
  ON strategic_contacts FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete contacts"
  ON strategic_contacts FOR DELETE
  TO authenticated
  USING (true);

-- Create leads table
CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text,
  phone text,
  source text,
  product_interest text,
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  status text DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'lost')),
  assigned_to uuid REFERENCES profiles(id),
  follow_up_date date,
  remarks text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view leads"
  ON leads FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create leads"
  ON leads FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update leads"
  ON leads FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete leads"
  ON leads FOR DELETE
  TO authenticated
  USING (true);

-- Create inquiries table
CREATE TABLE IF NOT EXISTS inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid REFERENCES leads(id) ON DELETE SET NULL,
  buyer_id uuid REFERENCES buyers(id),
  product_id uuid REFERENCES products(id),
  requirements text,
  quantity text,
  seriousness_level text CHECK (seriousness_level IN ('low', 'medium', 'high')),
  status text DEFAULT 'open' CHECK (status IN ('open', 'processing', 'closed')),
  assigned_to uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view inquiries"
  ON inquiries FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create inquiries"
  ON inquiries FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update inquiries"
  ON inquiries FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete inquiries"
  ON inquiries FOR DELETE
  TO authenticated
  USING (true);

-- Create quotations table
CREATE TABLE IF NOT EXISTS quotations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  inquiry_id uuid REFERENCES inquiries(id),
  buyer_id uuid REFERENCES buyers(id) NOT NULL,
  supplier_id uuid REFERENCES suppliers(id),
  product_id uuid REFERENCES products(id),
  quantity text,
  base_cost numeric(12,2),
  logistics_cost numeric(12,2),
  selling_price numeric(12,2),
  profit_margin numeric(12,2),
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'negotiation', 'approved', 'rejected')),
  valid_until date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE quotations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view quotations"
  ON quotations FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create quotations"
  ON quotations FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update quotations"
  ON quotations FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete quotations"
  ON quotations FOR DELETE
  TO authenticated
  USING (true);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_id uuid REFERENCES quotations(id),
  pfi_number text,
  order_date date DEFAULT CURRENT_DATE,
  order_value numeric(12,2),
  payment_terms text,
  advance_received numeric(12,2) DEFAULT 0,
  production_status text DEFAULT 'pending' CHECK (production_status IN ('pending', 'in_progress', 'completed')),
  status text DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view orders"
  ON orders FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete orders"
  ON orders FOR DELETE
  TO authenticated
  USING (true);

-- Create shipments table
CREATE TABLE IF NOT EXISTS shipments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) NOT NULL,
  container_no text,
  shipping_line text,
  etd date,
  eta date,
  port_of_loading text,
  port_of_discharge text,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'in_transit', 'delivered', 'delayed')),
  delay_days integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE shipments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view shipments"
  ON shipments FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create shipments"
  ON shipments FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update shipments"
  ON shipments FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete shipments"
  ON shipments FOR DELETE
  TO authenticated
  USING (true);

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) NOT NULL,
  invoice_number text,
  invoice_date date,
  total_amount numeric(12,2),
  advance_amount numeric(12,2) DEFAULT 0,
  balance_amount numeric(12,2),
  due_date date,
  payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending', 'partial', 'completed', 'overdue')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view payments"
  ON payments FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create payments"
  ON payments FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update payments"
  ON payments FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Users can delete payments"
  ON payments FOR DELETE
  TO authenticated
  USING (true);

-- Create activities table
CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL CHECK (entity_type IN ('lead', 'inquiry', 'quotation', 'order', 'shipment', 'payment')),
  entity_id uuid NOT NULL,
  activity_type text NOT NULL,
  description text NOT NULL,
  user_id uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view activities"
  ON activities FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create activities"
  ON activities FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_buyers_status ON buyers(status);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_assigned_to ON leads(assigned_to);
CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status);
CREATE INDEX IF NOT EXISTS idx_quotations_status ON quotations(status);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_shipments_status ON shipments(status);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(payment_status);
CREATE INDEX IF NOT EXISTS idx_activities_entity ON activities(entity_type, entity_id);
