import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1715000000000 implements MigrationInterface {
  name = 'InitialSchema1715000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Create Roles table
    await queryRunner.query(`
      CREATE TABLE "roles" (
        "id" SERIAL NOT NULL,
        "name" character varying(50) NOT NULL UNIQUE,
        "description" text,
        "priority" integer NOT NULL DEFAULT 0,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_roles" PRIMARY KEY ("id")
      )
    `);

    // 2. Create Permissions table
    await queryRunner.query(`
      CREATE TABLE "permissions" (
        "id" SERIAL NOT NULL,
        "resource" character varying(100) NOT NULL,
        "action" character varying(50) NOT NULL,
        "description" text,
        CONSTRAINT "UQ_permissions_resource_action" UNIQUE ("resource", "action"),
        CONSTRAINT "PK_permissions" PRIMARY KEY ("id")
      )
    `);

    // 3. Create Role Permissions Link table
    await queryRunner.query(`
      CREATE TABLE "role_permissions" (
        "role_id" integer NOT NULL,
        "permission_id" integer NOT NULL,
        CONSTRAINT "PK_role_permissions" PRIMARY KEY ("role_id", "permission_id"),
        CONSTRAINT "FK_role_permissions_role" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_role_permissions_permission" FOREIGN KEY ("permission_id") REFERENCES "permissions"("id") ON DELETE CASCADE
      )
    `);

    // 4. Create Users table
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "name" character varying(255) NOT NULL,
        "email" character varying(255) NOT NULL UNIQUE,
        "password_hash" character varying(255) NOT NULL,
        "status" character varying(20) NOT NULL DEFAULT 'active',
        "last_login_at" TIMESTAMP,
        "failed_login_attempts" integer NOT NULL DEFAULT 0,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_users" PRIMARY KEY ("id")
      )
    `);

    // 5. Create User Roles Link table
    await queryRunner.query(`
      CREATE TABLE "user_roles" (
        "user_id" uuid NOT NULL,
        "role_id" integer NOT NULL,
        CONSTRAINT "PK_user_roles" PRIMARY KEY ("user_id", "role_id"),
        CONSTRAINT "FK_user_roles_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_user_roles_role" FOREIGN KEY ("role_id") REFERENCES "roles"("id") ON DELETE CASCADE
      )
    `);

    // 6. Create Projects table
    await queryRunner.query(`
      CREATE TABLE "projects" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "code" character varying(50) NOT NULL UNIQUE,
        "name" character varying(255) NOT NULL,
        "description" text,
        "status" character varying(20) NOT NULL DEFAULT 'active',
        "created_by" character varying(255),
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_projects" PRIMARY KEY ("id")
      )
    `);

    // 7. Create Project Assignments table
    await queryRunner.query(`
      CREATE TABLE "project_assignments" (
        "user_id" uuid NOT NULL,
        "project_id" uuid NOT NULL,
        "role_in_project" character varying(50) NOT NULL DEFAULT 'analyst',
        "assigned_by" uuid,
        "assigned_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_project_assignments" PRIMARY KEY ("user_id", "project_id"),
        CONSTRAINT "FK_project_assignments_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_project_assignments_project" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE
      )
    `);

    // 8. Create Assets table
    await queryRunner.query(`
      CREATE TABLE "assets" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "name" character varying(255) NOT NULL,
        "type" character varying(100) NOT NULL,
        "value" double precision NOT NULL DEFAULT 0,
        "noi" double precision NOT NULL DEFAULT 0,
        "loan_balance" double precision NOT NULL DEFAULT 0,
        "collateral_value" double precision NOT NULL DEFAULT 0,
        "project_id" character varying(255),
        "ltv" double precision NOT NULL DEFAULT 0,
        "dscr" double precision NOT NULL DEFAULT 0,
        "created_by" character varying(255),
        "updated_by" character varying(255),
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMP,
        CONSTRAINT "PK_assets" PRIMARY KEY ("id")
      )
    `);

    // 9. Create Transactions table
    await queryRunner.query(`
      CREATE TABLE "transactions" (
        "id" uuid NOT NULL DEFAULT gen_random_uuid(),
        "type" character varying(50) NOT NULL,
        "amount" double precision NOT NULL DEFAULT 0,
        "status" character varying(30) NOT NULL DEFAULT 'pending',
        "source_account" character varying(150),
        "destination_account" character varying(150) NOT NULL,
        "reference_code" character varying(100) NOT NULL UNIQUE,
        "project_id" character varying(255),
        "created_by" character varying(255),
        "approved_by" character varying(255),
        "approved_at" TIMESTAMP,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_transactions" PRIMARY KEY ("id")
      )
    `);

    // 10. Create Immutable Audit Logs table
    await queryRunner.query(`
      CREATE TABLE "audit_logs" (
        "id" SERIAL NOT NULL,
        "user_id" character varying(255),
        "user_name" character varying(255),
        "action" character varying(50) NOT NULL,
        "method" character varying(10) NOT NULL,
        "endpoint" text NOT NULL,
        "request_body" jsonb,
        "ip_address" character varying(45),
        "user_agent" text,
        "response_status" integer,
        "latency_ms" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_audit_logs" PRIMARY KEY ("id")
      )
    `);

    // 11. Scale-up Index Structures
    await queryRunner.query(`CREATE INDEX "idx_audit_logs_user_id" ON "audit_logs" ("user_id")`);
    await queryRunner.query(`CREATE INDEX "idx_audit_logs_created_at" ON "audit_logs" ("created_at")`);
    await queryRunner.query(`CREATE INDEX "idx_audit_logs_action" ON "audit_logs" ("action")`);
    await queryRunner.query(`CREATE INDEX "idx_user_roles_user_id" ON "user_roles" ("user_id")`);
    await queryRunner.query(`CREATE INDEX "idx_project_assignments_user_id" ON "project_assignments" ("user_id")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "audit_logs"`);
    await queryRunner.query(`DROP TABLE "transactions"`);
    await queryRunner.query(`DROP TABLE "assets"`);
    await queryRunner.query(`DROP TABLE "project_assignments"`);
    await queryRunner.query(`DROP TABLE "projects"`);
    await queryRunner.query(`DROP TABLE "user_roles"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TABLE "role_permissions"`);
    await queryRunner.query(`DROP TABLE "permissions"`);
    await queryRunner.query(`DROP TABLE "roles"`);
  }
}
