-- ============================================================================
-- TorQE Database - Auth Schema DDL
-- ============================================================================
-- Description: Authentication entities - users, roles, permissions
-- Schema: auth
-- Tables: roles, users, permissions, role_permissions
-- Version: 2.1
-- Author: pradeep.peddineni@amida.com
-- ============================================================================

-- ============================================================================
-- TABLE: auth.roles
-- ============================================================================
-- Must be created before users (users references roles)

CREATE TABLE auth.roles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    name varchar(50) NOT NULL UNIQUE,
    description text,

    -- Super user bypasses all permission checks
    is_super_user boolean DEFAULT false NOT NULL,

    -- Display order in UI
    display_order integer DEFAULT 0,

    is_active boolean DEFAULT true NOT NULL,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),
    created_by varchar(255),
    updated_by varchar(255)
);

COMMENT ON TABLE auth.roles IS
    'Application roles (admin, analyst, viewer, etc.). Linked to permissions via role_permissions.';

-- Indexes
CREATE INDEX roles_name_idx ON auth.roles(name);
CREATE INDEX roles_is_active_idx ON auth.roles(is_active) WHERE is_active = true;

-- ============================================================================
-- TABLE: auth.users
-- ============================================================================

CREATE TABLE auth.users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Entra ID fields (from token claims)
    entra_object_id uuid UNIQUE,
    entra_tenant_id uuid,

    -- Profile
    email varchar(255) NOT NULL UNIQUE,
    full_name varchar(255) NOT NULL,
    department varchar(100),
    job_title varchar(100),

    -- Role (FK to auth.roles)
    role_id uuid NOT NULL REFERENCES auth.roles(id),

    -- Status
    is_active boolean DEFAULT true NOT NULL,
    last_login_at timestamptz,

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    updated_at timestamptz DEFAULT now(),
    created_by varchar(255),
    updated_by varchar(255)
);

COMMENT ON TABLE auth.users IS
    'User accounts synced from Entra ID. Stores minimal profile data - auth handled by MSAL/Entra.';

COMMENT ON COLUMN auth.users.entra_object_id IS
    'Azure AD Object ID from Entra token claims. Used to match user on login.';

COMMENT ON COLUMN auth.users.role_id IS
    'References auth.roles - determines user permissions in the application.';

-- Indexes
CREATE INDEX users_email_idx ON auth.users(email);
CREATE INDEX users_entra_object_id_idx ON auth.users(entra_object_id);
CREATE INDEX users_role_id_idx ON auth.users(role_id);
CREATE INDEX users_is_active_idx ON auth.users(is_active) WHERE is_active = true;

-- ============================================================================
-- TABLE: auth.permissions
-- ============================================================================

CREATE TABLE auth.permissions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),

    code varchar(100) NOT NULL UNIQUE,
    name varchar(255) NOT NULL,
    description text,

    -- Grouping
    category varchar(50),

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    created_by varchar(255)
);

COMMENT ON TABLE auth.permissions IS
    'Permission definitions. Assigned to roles via role_permissions.';

COMMENT ON COLUMN auth.permissions.code IS
    'Unique permission code (e.g., submissions:create, incidents:edit, admin:users).';

-- Indexes
CREATE INDEX permissions_code_idx ON auth.permissions(code);
CREATE INDEX permissions_category_idx ON auth.permissions(category);

-- ============================================================================
-- TABLE: auth.role_permissions
-- ============================================================================

CREATE TABLE auth.role_permissions (
    role_id uuid NOT NULL REFERENCES auth.roles(id) ON DELETE CASCADE,
    permission_id uuid NOT NULL REFERENCES auth.permissions(id) ON DELETE CASCADE,

    PRIMARY KEY (role_id, permission_id),

    -- Audit columns
    created_at timestamptz DEFAULT now() NOT NULL,
    created_by varchar(255)
);

COMMENT ON TABLE auth.role_permissions IS
    'Junction table linking roles to permissions.';

-- Indexes
CREATE INDEX role_permissions_role_id_idx ON auth.role_permissions(role_id);
CREATE INDEX role_permissions_permission_id_idx ON auth.role_permissions(permission_id);
