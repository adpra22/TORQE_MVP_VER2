# Docker Licensing System for TorQE MVP

> **Status**: Plan saved for future implementation
> **Expiry behavior**: Hard block (app unusable after grace period)
> **License key generation**: Manual/separate tool (not part of this plan)

## Overview
Implement a license key system for Docker-distributed TorQE application to:
1. Validate license keys (cryptographically signed)
2. Enforce time-based expiration (hard block after grace period)
3. Gate features/components by license tier
4. Support offline (air-gapped) state deployments

---

## License Key Format

**Structure**: `TORQE-V1-{PAYLOAD_B64}.{SIGNATURE_B64}`

**Payload** (JWT-like, signed with RSA):
```typescript
interface LicensePayload {
  lid: string;           // License ID (UUID)
  org: string;           // Organization name (e.g., "NC DHHS")
  sid: string;           // State code (e.g., "NC")
  tier: 'free' | 'standard' | 'professional' | 'enterprise';
  maxUsers: number;      // Max concurrent users
  iat: number;           // Issued at (Unix timestamp)
  exp: number;           // Expiration (Unix timestamp)
  graceExp: number;      // Grace period expiration
  features: string[];    // Enabled feature codes
}
```

---

## Tier Definitions

| Tier | Max Users | Features | Grace Period |
|------|-----------|----------|--------------|
| Free | 3 | Dashboard, Basic Submissions | 0 days |
| Standard | 10 | + Analytics, Export | 14 days |
| Professional | 50 | + Rules Management, API Access | 30 days |
| Enterprise | Unlimited | All features | 60 days |

---

## Implementation Plan

### Phase 1: Database Schema
**File**: `db/init/08_licensing_tables.sql`

```sql
-- License storage
CREATE TABLE core.licenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  license_key_hash VARCHAR(64) NOT NULL UNIQUE,
  organization_name VARCHAR(255) NOT NULL,
  state_code VARCHAR(10),
  tier VARCHAR(50) NOT NULL DEFAULT 'free',
  max_users INTEGER NOT NULL DEFAULT 3,
  expires_at TIMESTAMPTZ NOT NULL,
  grace_expires_at TIMESTAMPTZ NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'active',
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  activated_at TIMESTAMPTZ,
  last_validated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Validation history (audit)
CREATE TABLE core.license_validations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  license_id UUID REFERENCES core.licenses(id),
  validation_type VARCHAR(50) NOT NULL,
  validation_result VARCHAR(50) NOT NULL,
  server_time TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Time anchors (anti-clock-manipulation)
CREATE TABLE core.license_time_anchors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  anchor_time TIMESTAMPTZ NOT NULL,
  sequence_number BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Phase 2: Backend Licensing Module
**New files**:
- `server/src/licensing/types.ts` - License interfaces
- `server/src/licensing/constants.ts` - Feature codes, tier limits
- `server/src/licensing/LicenseValidator.ts` - Cryptographic validation
- `server/src/licensing/LicenseService.ts` - Core license logic
- `server/src/licensing/TimeAnchorService.ts` - Clock manipulation protection

**Key service methods**:
```typescript
class LicenseService {
  activateLicense(key: string): Promise<ActivationResult>;
  validateLicense(): Promise<ValidationResult>;
  canAccessFeature(code: string): Promise<boolean>;
  getLicenseStatus(): Promise<LicenseStatus>;
  checkUserLimit(): Promise<UserLimitResult>;
}
```

### Phase 3: License Middleware
**File**: `server/src/middleware/license.ts`

```typescript
// Main validation - runs on every authenticated request
export async function validateLicense(req, res, next) {
  const result = await licenseService.validateLicense();

  if (!result.valid && result.status !== 'grace_period') {
    return res.status(403).json({ error: 'License expired', code: 'LICENSE_INVALID' });
  }

  req.license = result.license;
  next();
}

// Feature gating middleware
export function requireFeature(featureCode: string) {
  return async (req, res, next) => {
    if (!await licenseService.canAccessFeature(featureCode)) {
      return res.status(403).json({ error: 'Feature not licensed', code: 'FEATURE_NOT_LICENSED' });
    }
    next();
  };
}
```

### Phase 4: License Routes
**File**: `server/src/routes/license.ts`

| Endpoint | Method | Auth | Purpose |
|----------|--------|------|---------|
| `/api/license/status` | GET | No | Basic status (for activation flow) |
| `/api/license/activate` | POST | No | Activate license key |
| `/api/license/details` | GET | Yes | Full license info |
| `/api/license/features` | GET | Yes | Feature availability |

### Phase 5: Frontend License Context
**File**: `client/src/context/LicenseContext.tsx`

```typescript
interface LicenseContextType {
  license: LicenseInfo | null;
  isValid: boolean;
  isInGracePeriod: boolean;
  hasFeature: (code: string) => boolean;
  canAddUser: () => boolean;
  activateLicense: (key: string) => Promise<Result>;
}
```

### Phase 6: Feature Gate Component
**File**: `client/src/components/license/FeatureGate.tsx`

```tsx
<FeatureGate feature="analytics.advanced">
  <AdvancedAnalyticsPanel />
</FeatureGate>
```

### Phase 7: Docker Integration
**Updates to `docker-compose.yml`**:
```yaml
environment:
  - LICENSE_KEY=${LICENSE_KEY}
  - LICENSE_PUBLIC_KEY_PATH=/app/config/license-public.pem
  - LICENSE_OFFLINE_MODE=true
volumes:
  - ./config/license.key:/app/config/license.key:ro
```

---

## Files to Create/Modify

| File | Action |
|------|--------|
| `db/init/08_licensing_tables.sql` | Create |
| `server/src/licensing/types.ts` | Create |
| `server/src/licensing/constants.ts` | Create |
| `server/src/licensing/LicenseValidator.ts` | Create |
| `server/src/licensing/LicenseService.ts` | Create |
| `server/src/licensing/TimeAnchorService.ts` | Create |
| `server/src/middleware/license.ts` | Create |
| `server/src/routes/license.ts` | Create |
| `server/src/index.ts` | Modify - add license routes & middleware |
| `client/src/context/LicenseContext.tsx` | Create |
| `client/src/components/license/FeatureGate.tsx` | Create |
| `client/src/components/license/LicenseWarningBanner.tsx` | Create |
| `client/src/components/license/LicenseActivation.tsx` | Create |
| `client/src/App.tsx` | Modify - add LicenseProvider |
| `docker-compose.yml` | Modify - add license env vars |

---

## Anti-Tampering Measures

1. **Cryptographic signing**: RSA-2048 signed license keys
2. **Time anchors**: Monotonic sequence prevents clock rollback
3. **Hash storage**: License key hash in DB prevents file tampering
4. **Audit logging**: All validation attempts logged
5. **Grace periods**: Soft expiration before hard cutoff

---

## Separate Tool Needed
A **license generation tool** (CLI or web app) will be needed to:
- Generate signed license keys with private key
- Manage issued licenses
- Revoke licenses if needed

This should be a separate secure tool, NOT included in the Docker image.
