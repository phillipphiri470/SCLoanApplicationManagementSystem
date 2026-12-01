CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'staff',
    created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE loan_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_ref VARCHAR(30) UNIQUE NOT NULL,
    client_name VARCHAR(150) NOT NULL,
    nrc_number VARCHAR(30) NOT NULL,
    loan_product VARCHAR(20) NOT NULL CHECK (loan_product IN ('Civil Servant','SME','Nkwazi')),
    loan_amount NUMERIC(12,2) NOT NULL CHECK (loan_amount > 0),
    branch VARCHAR(100) NOT NULL,
    application_date DATE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','Approved','Rejected')),
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT now(),
    updated_at TIMESTAMP DEFAULT now()
);

CREATE INDEX idx_applications_status ON loan_applications(status);
CREATE INDEX idx_applications_client_name ON loan_applications(client_name);
