-- Migration: V5__seed_default_admin.sql
-- Description: Seed default platform administrator account and profile

INSERT INTO users (id, email, password_hash, role, created_at, updated_at)
VALUES (
    'a0000000-0000-0000-0000-000000000001',
    'admin@resumematcher.com',
    '$2a$10$9ODsDK/WQQ5d/7BgpOVQ1.pbqQKwG7wc.07YO0gZVHxR6ZbsX5TH2',
    'ROLE_ADMIN',
    NOW(),
    NOW()
)
ON CONFLICT (email) DO NOTHING;

INSERT INTO user_profiles (id, user_id, full_name, headline, created_at, updated_at)
VALUES (
    'b0000000-0000-0000-0000-000000000001',
    'a0000000-0000-0000-0000-000000000001',
    'System Administrator',
    'Platform Administrator',
    NOW(),
    NOW()
)
ON CONFLICT (user_id) DO NOTHING;
