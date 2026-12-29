-- StyleDesk business-record schema draft.
-- Design reference only. This file is not a deployable Supabase migration.
-- Access controls and the account lifecycle are separate outstanding work.

create table tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  country text not null,
  currency text not null check (char_length(currency) = 3),
  time_zone text not null,
  address text not null,
  trial_started_at timestamptz,
  trial_ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table branches (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  name text not null,
  address text not null,
  phone text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, id)
);

create table staff (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  branch_id uuid not null,
  full_name text not null,
  job_title text not null,
  department text,
  phone text,
  email text,
  employment_status text not null default 'active',
  commission_bps integer not null default 0 check (commission_bps between 0 and 10000),
  employed_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, id),
  foreign key (tenant_id, branch_id) references branches(tenant_id, id)
);

create table services (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  name text not null,
  category text,
  price_minor bigint not null check (price_minor >= 0),
  duration_minutes integer check (duration_minutes > 0),
  vat_bps integer not null default 0 check (vat_bps between 0 and 10000),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, id)
);

create table customers (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  full_name text not null,
  phone text,
  email text,
  birthday date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, id)
);

create table products (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  name text not null,
  category text,
  description text,
  cost_minor bigint not null check (cost_minor >= 0),
  price_minor bigint not null check (price_minor >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, id)
);

create table branch_stock (
  tenant_id uuid not null references tenants(id),
  branch_id uuid not null,
  product_id uuid not null,
  quantity integer not null default 0 check (quantity >= 0),
  minimum_quantity integer not null default 0 check (minimum_quantity >= 0),
  updated_at timestamptz not null default now(),
  primary key (tenant_id, branch_id, product_id),
  foreign key (tenant_id, branch_id) references branches(tenant_id, id),
  foreign key (tenant_id, product_id) references products(tenant_id, id)
);

create table sales (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  branch_id uuid not null,
  customer_id uuid,
  transaction_number text not null,
  currency text not null check (char_length(currency) = 3),
  status text not null check (status in ('draft', 'completed', 'refunded', 'cancelled')),
  gross_minor bigint not null check (gross_minor >= 0),
  discount_minor bigint not null default 0 check (discount_minor >= 0),
  tax_minor bigint not null default 0 check (tax_minor >= 0),
  tip_minor bigint not null default 0 check (tip_minor >= 0),
  total_minor bigint not null check (total_minor >= 0),
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (tenant_id, id),
  unique (tenant_id, transaction_number),
  check (discount_minor <= gross_minor),
  check (total_minor = gross_minor - discount_minor + tax_minor + tip_minor),
  foreign key (tenant_id, branch_id) references branches(tenant_id, id),
  foreign key (tenant_id, customer_id) references customers(tenant_id, id)
);

create table sale_items (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  sale_id uuid not null,
  service_id uuid,
  product_id uuid,
  staff_id uuid,
  item_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price_minor bigint not null check (unit_price_minor >= 0),
  net_minor bigint not null check (net_minor >= 0),
  vat_bps integer not null check (vat_bps between 0 and 10000),
  vat_minor bigint not null check (vat_minor >= 0),
  commission_bps integer not null check (commission_bps between 0 and 10000),
  commission_minor bigint not null check (commission_minor >= 0),
  created_at timestamptz not null default now(),
  check ((service_id is null) <> (product_id is null)),
  unique (tenant_id, id),
  foreign key (tenant_id, sale_id) references sales(tenant_id, id),
  foreign key (tenant_id, service_id) references services(tenant_id, id),
  foreign key (tenant_id, product_id) references products(tenant_id, id),
  foreign key (tenant_id, staff_id) references staff(tenant_id, id)
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  sale_id uuid not null,
  method text not null,
  amount_minor bigint not null check (amount_minor > 0),
  reference text,
  created_at timestamptz not null default now(),
  foreign key (tenant_id, sale_id) references sales(tenant_id, id)
);

create table commission_entries (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  sale_item_id uuid not null,
  staff_id uuid not null,
  basis_minor bigint not null check (basis_minor >= 0),
  rate_bps integer not null check (rate_bps between 0 and 10000),
  amount_minor bigint not null,
  entry_type text not null check (entry_type in ('earned', 'reversal', 'adjustment')),
  created_at timestamptz not null default now(),
  foreign key (tenant_id, sale_item_id) references sale_items(tenant_id, id),
  foreign key (tenant_id, staff_id) references staff(tenant_id, id)
);

create table refunds (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  sale_id uuid not null,
  amount_minor bigint not null check (amount_minor > 0),
  reason text,
  created_at timestamptz not null default now(),
  foreign key (tenant_id, sale_id) references sales(tenant_id, id)
);

create table commission_payments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  staff_id uuid not null,
  amount_minor bigint not null check (amount_minor > 0),
  paid_at timestamptz not null,
  reference text,
  created_at timestamptz not null default now(),
  foreign key (tenant_id, staff_id) references staff(tenant_id, id)
);

create table suppliers (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  name text not null,
  phone text,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, id)
);

create table expenses (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  branch_id uuid not null,
  category text not null,
  description text not null,
  amount_minor bigint not null check (amount_minor > 0),
  expense_date date not null,
  payment_method text not null,
  created_at timestamptz not null default now(),
  foreign key (tenant_id, branch_id) references branches(tenant_id, id)
);

create table inventory_movements (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  branch_id uuid not null,
  product_id uuid not null,
  quantity_change integer not null check (quantity_change <> 0),
  movement_type text not null check (movement_type in ('purchase', 'sale', 'return', 'damage', 'adjustment', 'transfer')),
  sale_id uuid,
  supplier_id uuid,
  created_at timestamptz not null default now(),
  foreign key (tenant_id, branch_id) references branches(tenant_id, id),
  foreign key (tenant_id, product_id) references products(tenant_id, id),
  foreign key (tenant_id, supplier_id) references suppliers(tenant_id, id),
  foreign key (tenant_id, sale_id) references sales(tenant_id, id)
);

create table appointments (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references tenants(id),
  branch_id uuid not null,
  customer_id uuid not null,
  service_id uuid not null,
  staff_id uuid not null,
  starts_at timestamptz not null,
  duration_minutes integer not null check (duration_minutes > 0),
  deposit_minor bigint not null default 0 check (deposit_minor >= 0),
  status text not null check (status in ('pending', 'confirmed', 'checked_in', 'in_progress', 'completed', 'cancelled', 'no_show')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (tenant_id, branch_id) references branches(tenant_id, id),
  foreign key (tenant_id, customer_id) references customers(tenant_id, id),
  foreign key (tenant_id, service_id) references services(tenant_id, id),
  foreign key (tenant_id, staff_id) references staff(tenant_id, id)
);

-- Include the UUID as a stable tie-breaker for paginated lists.
create index sales_page_idx on sales(tenant_id, created_at desc, id desc);
create index sales_branch_date_idx on sales(tenant_id, branch_id, created_at desc, id desc);
create index customers_page_idx on customers(tenant_id, full_name, id);
create index staff_page_idx on staff(tenant_id, full_name, id);
create index services_page_idx on services(tenant_id, name, id);
create index products_page_idx on products(tenant_id, name, id);
create index sale_items_sale_idx on sale_items(tenant_id, sale_id);
create index payments_sale_idx on payments(tenant_id, sale_id);
create index refunds_sale_idx on refunds(tenant_id, sale_id);
create index commission_staff_date_idx on commission_entries(tenant_id, staff_id, created_at);
create index commission_payments_staff_date_idx on commission_payments(tenant_id, staff_id, paid_at);
create index expenses_branch_date_idx on expenses(tenant_id, branch_id, expense_date);
create index inventory_product_date_idx on inventory_movements(tenant_id, product_id, created_at);
create index appointments_staff_date_idx on appointments(tenant_id, staff_id, starts_at);
