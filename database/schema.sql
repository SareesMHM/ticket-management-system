-- ============================================================
-- Customer Support Ticket Management System
-- MySQL Schema
-- ============================================================

DROP DATABASE IF EXISTS ticket_system;
CREATE DATABASE ticket_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ticket_system;

-- ------------------------------------------------------------
-- users (support agents / staff)
-- ------------------------------------------------------------
CREATE TABLE users (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(150) NOT NULL,
    role        ENUM('AGENT', 'ADMIN') NOT NULL DEFAULT 'AGENT',
    created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- customers
-- ------------------------------------------------------------
CREATE TABLE customers (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(150) NOT NULL,
    phone       VARCHAR(30)  NULL,
    created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_customers_email (email)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- categories
-- ------------------------------------------------------------
CREATE TABLE categories (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(50) NOT NULL,
    UNIQUE KEY uq_categories_name (name)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- tickets
-- ------------------------------------------------------------
CREATE TABLE tickets (
    id              INT AUTO_INCREMENT PRIMARY KEY,
    subject         VARCHAR(200) NOT NULL,
    description     TEXT NOT NULL,
    customer_id     INT NOT NULL,
    agent_id        INT NULL,
    category_id     INT NOT NULL,
    priority        ENUM('LOW','MEDIUM','HIGH','URGENT') NOT NULL DEFAULT 'MEDIUM',
    status          ENUM('OPEN','IN_PROGRESS','WAITING_FOR_CUSTOMER','RESOLVED','CLOSED')
                        NOT NULL DEFAULT 'OPEN',
    due_date        DATETIME NOT NULL,
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_tickets_customer FOREIGN KEY (customer_id) REFERENCES customers(id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_tickets_agent FOREIGN KEY (agent_id) REFERENCES users(id)
        ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_tickets_category FOREIGN KEY (category_id) REFERENCES categories(id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- Indexes to support filtering / sorting / search at scale
CREATE INDEX idx_tickets_status    ON tickets(status);
CREATE INDEX idx_tickets_priority  ON tickets(priority);
CREATE INDEX idx_tickets_category  ON tickets(category_id);
CREATE INDEX idx_tickets_agent     ON tickets(agent_id);
CREATE INDEX idx_tickets_created   ON tickets(created_at);
CREATE INDEX idx_tickets_due       ON tickets(due_date);
CREATE INDEX idx_tickets_subject   ON tickets(subject);
-- Composite index: common combo of status+priority filter, sorted by created_at
CREATE INDEX idx_tickets_status_priority_created ON tickets(status, priority, created_at);

-- ------------------------------------------------------------
-- ticket_comments
-- ------------------------------------------------------------
CREATE TABLE ticket_comments (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    ticket_id   INT NOT NULL,
    user_id     INT NULL,
    comment     TEXT NOT NULL,
    created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_comments_ticket FOREIGN KEY (ticket_id) REFERENCES tickets(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_comments_user FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_comments_ticket ON ticket_comments(ticket_id, created_at);

-- ------------------------------------------------------------
-- ticket_status_history
-- ------------------------------------------------------------
CREATE TABLE ticket_status_history (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    ticket_id   INT NOT NULL,
    old_status  ENUM('OPEN','IN_PROGRESS','WAITING_FOR_CUSTOMER','RESOLVED','CLOSED') NULL,
    new_status  ENUM('OPEN','IN_PROGRESS','WAITING_FOR_CUSTOMER','RESOLVED','CLOSED') NOT NULL,
    changed_by  INT NULL,
    changed_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_history_ticket FOREIGN KEY (ticket_id) REFERENCES tickets(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_history_user FOREIGN KEY (changed_by) REFERENCES users(id)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_history_ticket ON ticket_status_history(ticket_id, changed_at);
